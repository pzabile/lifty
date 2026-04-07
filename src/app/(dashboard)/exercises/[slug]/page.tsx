import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import Link from "next/link";
import { formatDate, calcOneRepMax, getMuscleColor } from "@/lib/utils";
import { ChevronLeft, Trophy, TrendingUp, Dumbbell } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ExerciseHistoryChart } from "@/components/charts/ExerciseHistoryChart";

export default async function ExerciseDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const session = await auth();
  const { slug } = await params;

  const exercise = await db.exercise.findUnique({ where: { slug } });
  if (!exercise) notFound();

  const [sets, pr] = await Promise.all([
    db.workoutSet.findMany({
      where: {
        exerciseId: exercise.id,
        workout: { userId: session!.user!.id!, finishedAt: { not: null } },
      },
      include: { workout: { select: { startedAt: true, name: true, id: true } } },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    db.personalRecord.findUnique({
      where: { userId_exerciseId: { userId: session!.user!.id!, exerciseId: exercise.id } },
    }),
  ]);

  const muscles: string[] = JSON.parse(exercise.muscles || "[]");
  const instructions: string[] = exercise.instructions.split("\n").filter(Boolean);

  // Build chart data - max weight per workout
  const workoutMap = new Map<string, { date: Date; maxWeight: number; maxOrm: number }>();
  for (const set of sets) {
    if (!set.weight || !set.reps) continue;
    const key = set.workout.id;
    const orm = calcOneRepMax(set.weight, set.reps);
    const existing = workoutMap.get(key);
    if (!existing || orm > existing.maxOrm) {
      workoutMap.set(key, { date: set.workout.startedAt, maxWeight: set.weight, maxOrm: orm });
    }
  }
  const chartData = Array.from(workoutMap.values())
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .map((d) => ({ date: formatDate(d.date), weight: d.maxWeight, orm: d.maxOrm }));

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <Link href="/exercises" className="flex items-center gap-1 text-muted-foreground hover:text-foreground text-sm mb-4">
          <ChevronLeft className="w-4 h-4" />
          Back to Exercises
        </Link>
        <div className="flex items-start gap-4">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl font-bold flex-shrink-0"
            style={{ backgroundColor: getMuscleColor(exercise.muscleGroup) + "30" }}
          >
            <span style={{ color: getMuscleColor(exercise.muscleGroup) }}>
              {exercise.name.charAt(0)}
            </span>
          </div>
          <div>
            <h1 className="text-2xl font-bold">{exercise.name}</h1>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <Badge variant="outline">{exercise.category}</Badge>
              {muscles.map((m) => (
                <Badge
                  key={m}
                  className="capitalize"
                  style={{ backgroundColor: getMuscleColor(m) + "30", color: getMuscleColor(m), border: "none" }}
                >
                  {m}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* PR */}
      {pr && (
        <Card className="border-yellow-500/30 bg-yellow-500/5">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Trophy className="w-6 h-6 text-yellow-500" />
              <div>
                <p className="text-sm text-muted-foreground">Personal Record</p>
                <p className="font-bold text-lg">
                  {pr.weight} kg × {pr.reps} reps
                  <span className="text-muted-foreground text-sm font-normal ml-2">
                    (~{pr.oneRepMax} kg 1RM)
                  </span>
                </p>
                <p className="text-xs text-muted-foreground">{formatDate(pr.achievedAt)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Progress chart */}
      {chartData.length > 1 && (
        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2">
            <TrendingUp className="w-4 h-4" /> Strength Progress
          </CardTitle></CardHeader>
          <CardContent>
            <ExerciseHistoryChart data={chartData} />
          </CardContent>
        </Card>
      )}

      {/* Instructions */}
      {instructions.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-base">How to perform</CardTitle></CardHeader>
          <CardContent>
            <ol className="space-y-3">
              {instructions.map((step, i) => (
                <li key={i} className="flex gap-3 text-sm">
                  <span className="w-6 h-6 rounded-full bg-primary/20 text-primary text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <span className="text-muted-foreground">{step}</span>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      )}

      {/* Tips */}
      {exercise.tips && (
        <Card>
          <CardHeader><CardTitle className="text-base">Pro Tips</CardTitle></CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">{exercise.tips}</p>
          </CardContent>
        </Card>
      )}

      {/* History */}
      {sets.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-base">Recent Sets</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-2">
              {sets.slice(0, 20).map((set) => (
                <div key={set.id} className="flex items-center justify-between text-sm py-1.5 border-b last:border-0">
                  <div>
                    <span className="font-medium">{set.weight} kg × {set.reps} reps</span>
                    {set.isWarmup && <Badge variant="outline" className="ml-2 text-xs">Warmup</Badge>}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-primary text-xs">
                      {set.weight && set.reps ? `${calcOneRepMax(set.weight, set.reps)} kg 1RM` : ""}
                    </span>
                    <span className="text-muted-foreground text-xs">{formatDate(set.workout.startedAt)}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
