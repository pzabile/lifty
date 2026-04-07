import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { startOfWeek, subWeeks, eachWeekOfInterval, format } from "date-fns";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = session.user.id;
  const now = new Date();
  const twelveWeeksAgo = subWeeks(now, 12);

  // Workouts in last 12 weeks
  const workouts = await db.workout.findMany({
    where: {
      userId,
      finishedAt: { not: null },
      startedAt: { gte: twelveWeeksAgo },
    },
    include: {
      sets: { include: { exercise: true } },
    },
    orderBy: { startedAt: "asc" },
  });

  // Weekly volume
  const weeks = eachWeekOfInterval({ start: twelveWeeksAgo, end: now });
  const weeklyVolume = weeks.map((weekStart) => {
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 7);
    const weekWorkouts = workouts.filter(
      (w) => w.startedAt >= weekStart && w.startedAt < weekEnd
    );
    const volume = weekWorkouts.reduce((sum, w) => sum + (w.volume ?? 0), 0);
    return {
      week: format(weekStart, "MMM d"),
      volume: Math.round(volume),
      workouts: weekWorkouts.length,
    };
  });

  // Muscle group distribution
  const muscleMap = new Map<string, number>();
  for (const w of workouts) {
    for (const s of w.sets) {
      if (!s.isWarmup && s.weight && s.reps) {
        const muscle = s.exercise.muscleGroup;
        muscleMap.set(muscle, (muscleMap.get(muscle) ?? 0) + s.weight * s.reps);
      }
    }
  }
  const muscleDistribution = Array.from(muscleMap.entries())
    .map(([muscle, volume]) => ({ muscle, volume: Math.round(volume) }))
    .sort((a, b) => b.volume - a.volume);

  // Total stats
  const allWorkouts = await db.workout.count({ where: { userId, finishedAt: { not: null } } });
  const allSets = await db.workoutSet.count({ where: { workout: { userId } } });
  const allRecords = await db.personalRecord.count({ where: { userId } });

  // This week
  const thisWeekStart = startOfWeek(now);
  const thisWeekWorkouts = workouts.filter((w) => w.startedAt >= thisWeekStart);
  const thisWeekVolume = thisWeekWorkouts.reduce((sum, w) => sum + (w.volume ?? 0), 0);

  return NextResponse.json({
    weeklyVolume,
    muscleDistribution,
    stats: {
      totalWorkouts: allWorkouts,
      totalSets: allSets,
      totalRecords: allRecords,
      thisWeekWorkouts: thisWeekWorkouts.length,
      thisWeekVolume: Math.round(thisWeekVolume),
    },
    recentWorkouts: workouts.slice(-5).reverse(),
  });
}
