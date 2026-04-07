import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import Link from "next/link";
import { formatDate, formatDuration } from "@/lib/utils";
import { Zap, Dumbbell, Clock, Flame, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function WorkoutPage() {
  const session = await auth();
  const userId = session!.user!.id!;

  const workouts = await db.workout.findMany({
    where: { userId, finishedAt: { not: null } },
    include: {
      sets: {
        include: { exercise: true },
        orderBy: { setNumber: "asc" },
      },
    },
    orderBy: { startedAt: "desc" },
    take: 50,
  });

  // Group by month
  const grouped: Record<string, typeof workouts> = {};
  for (const w of workouts) {
    const key = new Date(w.startedAt).toLocaleDateString("en-US", { month: "long", year: "numeric" });
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(w);
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Workouts</h1>
          <p className="text-muted-foreground">{workouts.length} workouts logged</p>
        </div>
        <Link href="/workout/live">
          <Button className="gap-2">
            <Zap className="w-4 h-4" />
            Start Workout
          </Button>
        </Link>
      </div>

      {workouts.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Dumbbell className="w-16 h-16 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No workouts yet</h3>
            <p className="text-muted-foreground mb-6">Log your first workout to start tracking progress</p>
            <Link href="/workout/live">
              <Button className="gap-2">
                <Zap className="w-4 h-4" />
                Start Workout
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        Object.entries(grouped).map(([month, monthWorkouts]) => (
          <div key={month}>
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              {month}
            </h2>
            <div className="space-y-3">
              {monthWorkouts.map((workout) => {
                const exercises = Array.from(new Set(workout.sets.map((s) => s.exercise.name)));
                return (
                  <Link key={workout.id} href={`/workout/${workout.id}`}>
                    <Card className="hover:border-primary/30 transition-colors cursor-pointer">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center mt-0.5">
                              <Dumbbell className="w-5 h-5 text-primary" />
                            </div>
                            <div>
                              <h3 className="font-semibold">{workout.name}</h3>
                              <p className="text-xs text-muted-foreground mb-2">
                                {formatDate(workout.startedAt)}
                              </p>
                              <p className="text-sm text-muted-foreground line-clamp-1">
                                {exercises.slice(0, 3).join(" · ")}
                                {exercises.length > 3 && ` +${exercises.length - 3} more`}
                              </p>
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-2">
                            {workout.duration && (
                              <Badge variant="outline" className="gap-1 text-xs">
                                <Clock className="w-3 h-3" />
                                {formatDuration(workout.duration)}
                              </Badge>
                            )}
                            {workout.volume && (
                              <Badge variant="secondary" className="gap-1 text-xs">
                                <Flame className="w-3 h-3" />
                                {Math.round(workout.volume)} kg
                              </Badge>
                            )}
                            <ChevronRight className="w-4 h-4 text-muted-foreground" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
