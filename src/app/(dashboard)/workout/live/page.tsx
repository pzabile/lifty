"use client";
import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useWorkoutStore } from "@/store/workoutStore";
import { ExercisePicker } from "@/components/workout/ExercisePicker";
import { ExerciseCard } from "@/components/workout/ExerciseCard";
import { RestTimer } from "@/components/workout/RestTimer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatDuration } from "@/lib/utils";
import {
  Plus, Square, ChevronLeft, Clock, Dumbbell, Flame, BarChart2
} from "lucide-react";

export default function LiveWorkoutPage() {
  const router = useRouter();
  const store = useWorkoutStore();
  const [elapsed, setElapsed] = useState(0);
  const [showPicker, setShowPicker] = useState(false);
  const [finishing, setFinishing] = useState(false);

  // Timer
  useEffect(() => {
    if (!store.startedAt) {
      // Auto-create workout
      fetch("/api/workouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: store.workoutName }),
      })
        .then((r) => r.json())
        .then((w) => store.startWorkout(w.id, w.name));
    }

    const interval = setInterval(() => {
      if (store.startedAt) setElapsed(Math.floor((Date.now() - store.startedAt) / 1000));
    }, 1000);

    return () => clearInterval(interval);
  }, [store.startedAt]);

  const totalSets = store.exercises.reduce((sum, e) => sum + e.sets.length, 0);
  const doneSets = store.exercises.reduce((sum, e) => sum + e.sets.filter((s) => s.done).length, 0);
  const totalVolume = store.exercises.reduce(
    (sum, e) =>
      sum +
      e.sets
        .filter((s) => s.done && !s.isWarmup)
        .reduce((ss, s) => ss + (Number(s.weight) || 0) * (Number(s.reps) || 0), 0),
    0
  );

  const handleFinish = useCallback(async () => {
    if (!store.workoutId || finishing) return;
    setFinishing(true);

    // Save all sets
    for (const exercise of store.exercises) {
      for (const set of exercise.sets.filter((s) => s.done)) {
        await fetch("/api/sets", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            workoutId: store.workoutId,
            exerciseId: exercise.exerciseId,
            reps: Number(set.reps) || 0,
            weight: Number(set.weight) || 0,
            rpe: Number(set.rpe) || undefined,
            isWarmup: set.isWarmup,
          }),
        });
      }
    }

    // Finish workout
    const finishedAt = new Date().toISOString();
    await fetch(`/api/workouts/${store.workoutId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: store.workoutName,
        notes: store.notes,
        finishedAt,
        duration: elapsed,
        volume: totalVolume,
      }),
    });

    store.clearWorkout();
    router.push("/workout");
  }, [store, elapsed, totalVolume, finishing, router]);

  const handleDiscard = () => {
    if (store.workoutId) {
      fetch(`/api/workouts/${store.workoutId}`, { method: "DELETE" });
    }
    store.clearWorkout();
    router.push("/workout");
  };

  return (
    <div className="space-y-4 animate-fade-in pb-20">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b -mx-4 md:-mx-8 px-4 md:px-8 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={handleDiscard}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div>
              <input
                value={store.workoutName}
                onChange={(e) => store.setWorkoutName(e.target.value)}
                className="font-bold text-lg bg-transparent border-none outline-none focus:underline"
              />
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {formatDuration(elapsed)}
                </span>
                <span className="flex items-center gap-1">
                  <Dumbbell className="w-3 h-3" />
                  {doneSets}/{totalSets} sets
                </span>
                <span className="flex items-center gap-1">
                  <Flame className="w-3 h-3" />
                  {Math.round(totalVolume)} kg
                </span>
              </div>
            </div>
          </div>
          <Button
            onClick={handleFinish}
            disabled={finishing || doneSets === 0}
            className="gap-2 bg-green-600 hover:bg-green-700 text-white"
          >
            <Square className="w-4 h-4" />
            Finish
          </Button>
        </div>
      </div>

      {/* Rest Timer */}
      {store.restTimer && <RestTimer />}

      {/* Exercises */}
      {store.exercises.length === 0 ? (
        <div className="text-center py-16">
          <Dumbbell className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Add your first exercise</h3>
          <p className="text-muted-foreground mb-6">Choose from 100+ exercises or create your own</p>
          <Button onClick={() => setShowPicker(true)} className="gap-2">
            <Plus className="w-4 h-4" />
            Add Exercise
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {store.exercises.map((exercise) => (
            <ExerciseCard
              key={exercise.exerciseId}
              exercise={exercise}
              workoutId={store.workoutId}
            />
          ))}
          <Button
            variant="outline"
            className="w-full gap-2 border-dashed"
            onClick={() => setShowPicker(true)}
          >
            <Plus className="w-4 h-4" />
            Add Exercise
          </Button>
        </div>
      )}

      {/* Notes */}
      {store.exercises.length > 0 && (
        <div>
          <label className="text-sm font-medium text-muted-foreground block mb-2">Workout Notes</label>
          <textarea
            value={store.notes}
            onChange={(e) => store.setNotes(e.target.value)}
            placeholder="How did it go? Any PRs?"
            className="w-full rounded-xl border bg-card p-3 text-sm resize-none outline-none focus:ring-2 focus:ring-ring h-20 text-foreground placeholder:text-muted-foreground"
          />
        </div>
      )}

      {showPicker && (
        <ExercisePicker
          onSelect={(exercise) => {
            store.addExercise(exercise);
            setShowPicker(false);
          }}
          onClose={() => setShowPicker(false)}
        />
      )}
    </div>
  );
}
