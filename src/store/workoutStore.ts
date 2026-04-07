import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface SetEntry {
  id?: string;
  exerciseId: string;
  setNumber: number;
  reps: number | "";
  weight: number | "";
  rpe: number | "";
  isWarmup: boolean;
  done: boolean;
}

export interface ExerciseEntry {
  exerciseId: string;
  exerciseName: string;
  exerciseCategory: string;
  sets: SetEntry[];
  restSeconds: number;
}

interface WorkoutStore {
  workoutId: string | null;
  workoutName: string;
  startedAt: number | null;
  exercises: ExerciseEntry[];
  restTimer: { active: boolean; remaining: number; total: number } | null;
  notes: string;

  startWorkout: (id: string, name: string) => void;
  setWorkoutName: (name: string) => void;
  addExercise: (exercise: { id: string; name: string; category: string }) => void;
  removeExercise: (exerciseId: string) => void;
  addSet: (exerciseId: string) => void;
  removeSet: (exerciseId: string, setIndex: number) => void;
  updateSet: (exerciseId: string, setIndex: number, data: Partial<SetEntry>) => void;
  toggleSetDone: (exerciseId: string, setIndex: number) => void;
  startRestTimer: (seconds: number) => void;
  tickRestTimer: () => void;
  clearRestTimer: () => void;
  setNotes: (notes: string) => void;
  clearWorkout: () => void;
}

export const useWorkoutStore = create<WorkoutStore>()(
  persist(
    (set, get) => ({
      workoutId: null,
      workoutName: "My Workout",
      startedAt: null,
      exercises: [],
      restTimer: null,
      notes: "",

      startWorkout: (id, name) =>
        set({ workoutId: id, workoutName: name, startedAt: Date.now(), exercises: [] }),

      setWorkoutName: (name) => set({ workoutName: name }),

      addExercise: (exercise) =>
        set((state) => ({
          exercises: [
            ...state.exercises,
            {
              exerciseId: exercise.id,
              exerciseName: exercise.name,
              exerciseCategory: exercise.category,
              restSeconds: 90,
              sets: [
                {
                  exerciseId: exercise.id,
                  setNumber: 1,
                  reps: "",
                  weight: "",
                  rpe: "",
                  isWarmup: false,
                  done: false,
                },
              ],
            },
          ],
        })),

      removeExercise: (exerciseId) =>
        set((state) => ({
          exercises: state.exercises.filter((e) => e.exerciseId !== exerciseId),
        })),

      addSet: (exerciseId) =>
        set((state) => ({
          exercises: state.exercises.map((e) => {
            if (e.exerciseId !== exerciseId) return e;
            const lastSet = e.sets[e.sets.length - 1];
            return {
              ...e,
              sets: [
                ...e.sets,
                {
                  exerciseId,
                  setNumber: e.sets.length + 1,
                  reps: lastSet?.reps ?? "",
                  weight: lastSet?.weight ?? "",
                  rpe: "",
                  isWarmup: false,
                  done: false,
                },
              ],
            };
          }),
        })),

      removeSet: (exerciseId, setIndex) =>
        set((state) => ({
          exercises: state.exercises.map((e) => {
            if (e.exerciseId !== exerciseId) return e;
            const sets = e.sets.filter((_, i) => i !== setIndex).map((s, i) => ({
              ...s,
              setNumber: i + 1,
            }));
            return { ...e, sets };
          }),
        })),

      updateSet: (exerciseId, setIndex, data) =>
        set((state) => ({
          exercises: state.exercises.map((e) => {
            if (e.exerciseId !== exerciseId) return e;
            return {
              ...e,
              sets: e.sets.map((s, i) => (i === setIndex ? { ...s, ...data } : s)),
            };
          }),
        })),

      toggleSetDone: (exerciseId, setIndex) => {
        const state = get();
        const exercise = state.exercises.find((e) => e.exerciseId === exerciseId);
        const setEntry = exercise?.sets[setIndex];
        if (!setEntry) return;

        const wasDone = setEntry.done;
        set((state) => ({
          exercises: state.exercises.map((e) => {
            if (e.exerciseId !== exerciseId) return e;
            return {
              ...e,
              sets: e.sets.map((s, i) => (i === setIndex ? { ...s, done: !s.done } : s)),
            };
          }),
        }));

        // Start rest timer when marking done
        if (!wasDone && !setEntry.isWarmup) {
          get().startRestTimer(exercise?.restSeconds ?? 90);
        }
      },

      startRestTimer: (seconds) =>
        set({ restTimer: { active: true, remaining: seconds, total: seconds } }),

      tickRestTimer: () =>
        set((state) => {
          if (!state.restTimer || state.restTimer.remaining <= 0)
            return { restTimer: state.restTimer ? { ...state.restTimer, active: false } : null };
          return {
            restTimer: { ...state.restTimer, remaining: state.restTimer.remaining - 1 },
          };
        }),

      clearRestTimer: () => set({ restTimer: null }),

      setNotes: (notes) => set({ notes }),

      clearWorkout: () =>
        set({
          workoutId: null,
          workoutName: "My Workout",
          startedAt: null,
          exercises: [],
          restTimer: null,
          notes: "",
        }),
    }),
    { name: "lifty-workout" }
  )
);
