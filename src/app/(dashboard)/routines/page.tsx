import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import Link from "next/link";
import { Plus, Activity, Dumbbell, ChevronRight, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DeleteRoutineButton } from "@/components/workout/DeleteRoutineButton";

export default async function RoutinesPage() {
  const session = await auth();
  const routines = await db.routine.findMany({
    where: { userId: session!.user!.id! },
    include: {
      items: {
        include: { exercise: true },
        orderBy: { order: "asc" },
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Routines</h1>
          <p className="text-muted-foreground">{routines.length} workout plans</p>
        </div>
        <Link href="/routines/new">
          <Button className="gap-2">
            <Plus className="w-4 h-4" />
            New Routine
          </Button>
        </Link>
      </div>

      {routines.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Activity className="w-16 h-16 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No routines yet</h3>
            <p className="text-muted-foreground mb-6">Create a workout plan to stay consistent</p>
            <Link href="/routines/new">
              <Button className="gap-2">
                <Plus className="w-4 h-4" />
                Create Routine
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {routines.map((routine) => (
            <Card key={routine.id} className="hover:border-primary/30 transition-colors">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-base">{routine.name}</CardTitle>
                    {routine.description && (
                      <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{routine.description}</p>
                    )}
                  </div>
                  <DeleteRoutineButton routineId={routine.id} />
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {/* Exercises list */}
                <div className="space-y-1.5">
                  {routine.items.slice(0, 4).map((item) => (
                    <div key={item.id} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-primary/60" />
                        <span>{item.exercise.name}</span>
                      </div>
                      <span className="text-muted-foreground text-xs">
                        {item.sets} × {item.reps}
                      </span>
                    </div>
                  ))}
                  {routine.items.length > 4 && (
                    <p className="text-xs text-muted-foreground pl-4">
                      +{routine.items.length - 4} more exercises
                    </p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-2 border-t">
                  <Link href={`/workout/live?routine=${routine.id}`} className="flex-1">
                    <Button className="w-full gap-2" size="sm">
                      <Dumbbell className="w-3.5 h-3.5" />
                      Start Workout
                    </Button>
                  </Link>
                  <Badge variant="outline" className="text-xs flex items-center">
                    {routine.items.length} exercises
                  </Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
