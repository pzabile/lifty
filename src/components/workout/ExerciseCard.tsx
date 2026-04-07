"use client";
import { useState } from "react";
import { useWorkoutStore, ExerciseEntry } from "@/store/workoutStore";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn, calcOneRepMax } from "@/lib/utils";
import { Plus, Trash2, ChevronDown, ChevronUp, CheckCircle2, Circle, Flame } from "lucide-react";

interface ExerciseCardProps {
  exercise: ExerciseEntry;
  workoutId: string | null;
}

export function ExerciseCard({ exercise }: ExerciseCardProps) {
  const store = useWorkoutStore();
  const [collapsed, setCollapsed] = useState(false);

  const doneCount = exercise.sets.filter((s) => s.done).length;
  const totalVolume = exercise.sets
    .filter((s) => s.done && !s.isWarmup)
    .reduce((sum, s) => sum + (Number(s.weight) || 0) * (Number(s.reps) || 0), 0);

  return (
    <div className="bg-card border rounded-2xl overflow-hidden">
      {/* Exercise header */}
      <div className="flex items-center justify-between px-4 py-3 border-b">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary/20 flex items-center justify-center text-primary font-bold text-sm">
            {exercise.exerciseName.charAt(0)}
          </div>
          <div>
            <h3 className="font-semibold text-sm">{exercise.exerciseName}</h3>
            <p className="text-xs text-muted-foreground">{exercise.exerciseCategory}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {totalVolume > 0 && (
            <Badge variant="secondary" className="text-xs gap-1">
              <Flame className="w-3 h-3" />
              {Math.round(totalVolume)} kg
            </Badge>
          )}
          <span className="text-xs text-muted-foreground">
            {doneCount}/{exercise.sets.length}
          </span>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="text-muted-foreground hover:text-foreground"
          >
            {collapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>
          <button
            onClick={() => store.removeExercise(exercise.exerciseId)}
            className="text-muted-foreground hover:text-destructive transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {!collapsed && (
        <div className="p-4 space-y-2">
          {/* Column headers */}
          <div className="grid grid-cols-[32px_1fr_1fr_1fr_40px] gap-2 text-xs text-muted-foreground font-medium px-1">
            <span>Set</span>
            <span className="text-center">Weight (kg)</span>
            <span className="text-center">Reps</span>
            <span className="text-center">1RM est.</span>
            <span />
          </div>

          {exercise.sets.map((set, idx) => {
            const orm =
              Number(set.weight) && Number(set.reps)
                ? calcOneRepMax(Number(set.weight), Number(set.reps))
                : null;

            return (
              <div
                key={idx}
                className={cn(
                  "grid grid-cols-[32px_1fr_1fr_1fr_40px] gap-2 items-center rounded-xl px-1 py-1 transition-colors",
                  set.done ? "bg-green-500/10" : set.isWarmup ? "bg-yellow-500/5" : ""
                )}
              >
                {/* Set label */}
                <div className="text-center">
                  {set.isWarmup ? (
                    <Badge variant="warning" className="text-xs px-1 py-0">W</Badge>
                  ) : (
                    <span className="text-sm font-medium">{set.setNumber}</span>
                  )}
                </div>

                {/* Weight */}
                <input
                  type="number"
                  value={set.weight}
                  onChange={(e) =>
                    store.updateSet(exercise.exerciseId, idx, {
                      weight: e.target.value === "" ? "" : Number(e.target.value),
                    })
                  }
                  placeholder="0"
                  className="w-full text-center rounded-lg border border-input bg-background px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />

                {/* Reps */}
                <input
                  type="number"
                  value={set.reps}
                  onChange={(e) =>
                    store.updateSet(exercise.exerciseId, idx, {
                      reps: e.target.value === "" ? "" : Number(e.target.value),
                    })
                  }
                  placeholder="0"
                  className="w-full text-center rounded-lg border border-input bg-background px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />

                {/* 1RM */}
                <div className="text-center text-sm text-muted-foreground">
                  {orm ? <span className="text-primary font-medium">{orm}</span> : "—"}
                </div>

                {/* Done toggle */}
                <button
                  onClick={() => store.toggleSetDone(exercise.exerciseId, idx)}
                  className="flex items-center justify-center transition-colors"
                >
                  {set.done ? (
                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                  ) : (
                    <Circle className="w-5 h-5 text-muted-foreground hover:text-primary" />
                  )}
                </button>
              </div>
            );
          })}

          {/* Actions */}
          <div className="flex gap-2 pt-1">
            <Button
              variant="ghost"
              size="sm"
              className="flex-1 gap-1 text-xs"
              onClick={() => store.addSet(exercise.exerciseId)}
            >
              <Plus className="w-3 h-3" />
              Add Set
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-xs text-muted-foreground"
              onClick={() => {
                const idx = exercise.sets.length;
                store.addSet(exercise.exerciseId);
                setTimeout(() =>
                  store.updateSet(exercise.exerciseId, idx, { isWarmup: true }), 0
                );
              }}
            >
              + Warmup
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-xs text-muted-foreground"
              onClick={() => {
                if (exercise.sets.length > 0) {
                  store.removeSet(exercise.exerciseId, exercise.sets.length - 1);
                }
              }}
            >
              <Trash2 className="w-3 h-3" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
