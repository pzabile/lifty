import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import Link from "next/link";
import { formatDuration, formatDate } from "@/lib/utils";
import { Zap, TrendingUp, Flame, Trophy, Dumbbell, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { WorkoutHeatmap } from "@/components/charts/WorkoutHeatmap";

export default async function DashboardPage() {
  const session = await auth();
  const userId = session!.user!.id!;

  const [recentWorkouts, prCount, totalWorkouts, thisWeekWorkouts] = await Promise.all([
    db.workout.findMany({
      where: { userId, finishedAt: { not: null } },
      include: {
        sets: { include: { exercise: true } },
      },
      orderBy: { startedAt: "desc" },
      take: 5,
    }),
    db.personalRecord.count({ where: { userId } }),
    db.workout.count({ where: { userId, finishedAt: { not: null } } }),
    db.workout.findMany({
      where: {
        userId,
        finishedAt: { not: null },
        startedAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      },
    }),
  ]);

  // Workout days for heatmap (last 12 weeks)
  const workoutDays = await db.workout.findMany({
    where: {
      userId,
      finishedAt: { not: null },
      startedAt: { gte: new Date(Date.now() - 84 * 24 * 60 * 60 * 1000) },
    },
    select: { startedAt: true },
  });

  const thisWeekVolume = thisWeekWorkouts.reduce((sum, w) => sum + (w.volume ?? 0), 0);
  const totalSets = recentWorkouts.reduce((sum, w) => sum + w.sets.length, 0);

  const firstName = session!.user!.name?.split(" ")[0] ?? "Athlete";

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Hey, {firstName} 👋</h1>
          <p className="text-muted-foreground">Ready to crush it today?</p>
        </div>
        <Link href="/workout/live">
          <Button size="lg" className="gap-2">
            <Zap className="w-4 h-4" />
            Start Workout
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Workouts", value: totalWorkouts, icon: Dumbbell, color: "text-primary" },
          { label: "This Week", value: thisWeekWorkouts.length, icon: Flame, color: "text-orange-400" },
          { label: "Week Volume", value: `${Math.round(thisWeekVolume)} kg`, icon: TrendingUp, color: "text-green-400" },
          { label: "Personal Records", value: prCount, icon: Trophy, color: "text-yellow-400" },
        ].map((stat) => (
          <Card key={stat.label} className="group hover:border-primary/30 transition-colors">
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-muted-foreground font-medium">{stat.label}</p>
                  <p className="text-2xl font-bold mt-1">{stat.value}</p>
                </div>
                <div className={`${stat.color} p-2 rounded-lg bg-current/10`}>
                  <stat.icon className={`w-4 h-4 ${stat.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Heatmap */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Workout Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <WorkoutHeatmap workoutDays={workoutDays.map((w) => w.startedAt)} />
        </CardContent>
      </Card>

      {/* Recent Workouts */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-base">Recent Workouts</CardTitle>
          <Link href="/workout" className="text-sm text-primary hover:underline">
            View all
          </Link>
        </CardHeader>
        <CardContent className="space-y-3">
          {recentWorkouts.length === 0 ? (
            <div className="text-center py-8">
              <Dumbbell className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No workouts yet. Start your first one!</p>
              <Link href="/workout/live">
                <Button className="mt-4" variant="outline">
                  Start Workout
                </Button>
              </Link>
            </div>
          ) : (
            recentWorkouts.map((workout) => {
              const uniqueExercises = new Set(workout.sets.map((s) => s.exerciseId)).size;
              return (
                <Link key={workout.id} href={`/workout/${workout.id}`}>
                  <div className="flex items-center justify-between p-4 rounded-xl bg-secondary/30 hover:bg-secondary/50 transition-colors cursor-pointer">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                        <Dumbbell className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">{workout.name}</p>
                        <p className="text-xs text-muted-foreground">{formatDate(workout.startedAt)}</p>
                      </div>
                    </div>
                    <div className="text-right flex items-center gap-4">
                      <div className="hidden md:block text-right">
                        <p className="text-sm font-medium">{uniqueExercises} exercises</p>
                        <p className="text-xs text-muted-foreground">{workout.sets.length} sets</p>
                      </div>
                      {workout.duration && (
                        <Badge variant="outline" className="gap-1 text-xs">
                          <Clock className="w-3 h-3" />
                          {formatDuration(workout.duration)}
                        </Badge>
                      )}
                      {workout.volume && (
                        <Badge variant="secondary" className="text-xs">
                          {Math.round(workout.volume)} kg
                        </Badge>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
}
