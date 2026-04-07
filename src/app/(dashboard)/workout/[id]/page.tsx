import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import Link from "next/link";
import { formatDate, formatDuration, calcOneRepMax } from "@/lib/utils";
import { ChevronLeft, Clock, Dumbbell, Flame, Trophy, BarChart2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function WorkoutDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  const { id } = await params;

  const workout = await db.workout.findFirst({
    where: { id, userId: session!.user!.id! },
    include: {
      sets: {
        include: { exercise: true },
        orderBy: [{ exerciseId: "asc" }, { setNumber: "asc" }],
      },
    },
  });

  if (!workout) notFound();

  // Group sets by exercise
  const byExercise = new Map<string, typeof workout.sets>();
  for (const set of workout.sets) {
    if (!byExercise.has(set.exerciseId)) byExercise.set(set.exerciseId, []);
    byExercise.get(set.exerciseId)!.push(set);
  }

  const bestSets = Array.from(byExercise.entries()).map(([_, sets]) => {
    const best = sets
      .filter((s) => s.weight && s.reps)
      .reduce(
        (b, s) => {
          const orm = calcOneRepMax(s.weight!, s.reps!);
          return orm > b.orm ? { orm, set: s } : b;
        },
        { orm: 0, set: sets[0] }
      );
    return { exercise: sets[0].exercise, best: best.set, orm: best.orm };
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <Link href="/workout" className="flex items-center gap-1 text-muted-foreground hover:text-foreground text-sm mb-4">
          <ChevronLeft className="w-4 h-4" />
          Back to Workouts
        </Link>
        <h1 className="text-2xl font-bold">{workout.name}</h1>
        <p className="text-muted-foreground">{formatDate(workout.startedAt)}</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Duration", value: workout.duration ? formatDuration(workout.duration) : "—", icon: Clock },
          { label: "Total Volume", value: workout.volume ? `${Math.round(workout.volume)} kg` : "—", icon: Flame },
          { label: "Total Sets", value: workout.sets.length, icon: BarChart2 },
        ].map((s) => (
          <Card key={s.label}>
            <CardContent className="p-4 text-center">
              <s.icon className="w-4 h-4 text-muted-foreground mx-auto mb-1" />
              <p className="text-xl font-bold">{s.value}</p>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Exercises */}
      {Array.from(byExercise.entries()).map(([exerciseId, sets]) => {
        const exercise = sets[0].exercise;
        const exerciseVolume = sets.reduce(
          (sum, s) => sum + (s.weight ?? 0) * (s.reps ?? 0),
          0
        );

        return (
          <Card key={exerciseId}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-primary/20 flex items-center justify-center text-primary font-bold text-sm">
                    {exercise.name.charAt(0)}
                  </div>
                  <div>
                    <Link href={`/exercises/${exercise.slug}`} className="font-semibold hover:text-primary">
                      {exercise.name}
                    </Link>
                    <p className="text-xs text-muted-foreground capitalize">{exercise.muscleGroup}</p>
                  </div>
                </div>
                <Badge variant="secondary" className="text-xs">
                  {Math.round(exerciseVolume)} kg
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-1">
                <div className="grid grid-cols-4 text-xs text-muted-foreground font-medium mb-2">
                  <span>Set</span>
                  <span className="text-center">Weight</span>
                  <span className="text-center">Reps</span>
                  <span className="text-center">1RM</span>
                </div>
                {sets.map((set) => (
                  <div key={set.id} className={`grid grid-cols-4 text-sm py-1.5 rounded-lg px-1 ${set.isWarmup ? "text-muted-foreground" : ""}`}>
                    <span className="flex items-center gap-1">
                      {set.isWarmup ? (
                        <Badge variant="outline" className="text-xs py-0 px-1">W</Badge>
                      ) : set.setNumber}
                    </span>
                    <span className="text-center font-medium">{set.weight ? `${set.weight} kg` : "—"}</span>
                    <span className="text-center">{set.reps ?? "—"}</span>
                    <span className="text-center text-primary">
                      {set.weight && set.reps ? calcOneRepMax(set.weight, set.reps) : "—"}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        );
      })}

      {workout.notes && (
        <Card>
          <CardHeader><CardTitle className="text-base">Notes</CardTitle></CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">{workout.notes}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
