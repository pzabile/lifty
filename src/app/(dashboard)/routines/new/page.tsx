"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ExercisePicker } from "@/components/workout/ExercisePicker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ChevronLeft, Plus, Trash2, GripVertical } from "lucide-react";
import Link from "next/link";

interface RoutineExercise {
  exerciseId: string;
  exerciseName: string;
  sets: number;
  reps: string;
  restSeconds: number;
}

export default function NewRoutinePage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [exercises, setExercises] = useState<RoutineExercise[]>([]);
  const [showPicker, setShowPicker] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) { alert("Please enter a name"); return; }
    setSaving(true);
    await fetch("/api/routines", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description, items: exercises }),
    });
    router.push("/routines");
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <Link href="/routines" className="flex items-center gap-1 text-muted-foreground hover:text-foreground text-sm mb-4">
          <ChevronLeft className="w-4 h-4" />
          Back to Routines
        </Link>
        <h1 className="text-2xl font-bold">New Routine</h1>
      </div>

      {/* Details */}
      <div className="space-y-4">
        <div>
          <label className="text-sm font-medium text-muted-foreground block mb-1.5">Routine Name *</label>
          <Input
            placeholder="e.g. Push Day, Upper Body, Full Body"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div>
          <label className="text-sm font-medium text-muted-foreground block mb-1.5">Description (optional)</label>
          <Input
            placeholder="What's this routine about?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
      </div>

      {/* Exercises */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold">Exercises</h2>
          <span className="text-sm text-muted-foreground">{exercises.length} added</span>
        </div>

        <div className="space-y-3">
          {exercises.map((ex, i) => (
            <div key={i} className="bg-card border rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <GripVertical className="w-4 h-4 text-muted-foreground" />
                  <span className="font-medium text-sm">{ex.exerciseName}</span>
                </div>
                <button
                  onClick={() => setExercises(exercises.filter((_, idx) => idx !== i))}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Sets</label>
                  <Input
                    type="number"
                    value={ex.sets}
                    onChange={(e) => {
                      const updated = [...exercises];
                      updated[i].sets = Number(e.target.value);
                      setExercises(updated);
                    }}
                    min="1"
                    className="text-center"
                  />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Reps</label>
                  <Input
                    value={ex.reps}
                    onChange={(e) => {
                      const updated = [...exercises];
                      updated[i].reps = e.target.value;
                      setExercises(updated);
                    }}
                    placeholder="8-12"
                    className="text-center"
                  />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Rest (s)</label>
                  <Input
                    type="number"
                    value={ex.restSeconds}
                    onChange={(e) => {
                      const updated = [...exercises];
                      updated[i].restSeconds = Number(e.target.value);
                      setExercises(updated);
                    }}
                    className="text-center"
                  />
                </div>
              </div>
            </div>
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
      </div>

      <Button onClick={handleSave} disabled={saving} className="w-full" size="lg">
        {saving ? "Saving..." : "Save Routine"}
      </Button>

      {showPicker && (
        <ExercisePicker
          onSelect={(ex) => {
            setExercises([...exercises, {
              exerciseId: ex.id,
              exerciseName: ex.name,
              sets: 3,
              reps: "8-12",
              restSeconds: 90,
            }]);
            setShowPicker(false);
          }}
          onClose={() => setShowPicker(false)}
        />
      )}
    </div>
  );
}
