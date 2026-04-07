"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Search, Dumbbell, ChevronRight } from "lucide-react";
import { getMuscleColor } from "@/lib/utils";

interface Exercise {
  id: string;
  name: string;
  slug: string;
  category: string;
  muscleGroup: string;
  muscles: string;
  isCustom: boolean;
}

const CATEGORIES = ["All", "Barbell", "Dumbbell", "Machine", "Cable", "Bodyweight", "Kettlebell"];
const MUSCLES = ["All", "chest", "back", "shoulders", "biceps", "triceps", "quads", "hamstrings", "glutes", "core", "calves"];

export default function ExercisesPage() {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("All");
  const [muscle, setMuscle] = useState("All");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (category !== "All") params.set("category", category);
    if (muscle !== "All") params.set("muscle", muscle);

    setLoading(true);
    fetch(`/api/exercises?${params}`)
      .then((r) => r.json())
      .then((data) => { setExercises(data); setLoading(false); });
  }, [q, category, muscle]);

  const grouped = exercises.reduce((acc, ex) => {
    const first = ex.name[0].toUpperCase();
    if (!acc[first]) acc[first] = [];
    acc[first].push(ex);
    return acc;
  }, {} as Record<string, Exercise[]>);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">Exercise Library</h1>
        <p className="text-muted-foreground">{exercises.length} exercises</p>
      </div>

      {/* Filters */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search exercises..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="pl-9"
          />
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                category === c
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-muted-foreground hover:text-foreground"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {MUSCLES.map((m) => (
            <button
              key={m}
              onClick={() => setMuscle(m)}
              style={muscle === m && m !== "All" ? { backgroundColor: getMuscleColor(m) + "30", color: getMuscleColor(m), borderColor: getMuscleColor(m) } : {}}
              className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border transition-colors capitalize ${
                muscle === m
                  ? "border-current"
                  : "border-transparent bg-secondary text-muted-foreground hover:text-foreground"
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Exercise list */}
      {loading ? (
        <div className="flex items-center justify-center h-32 text-muted-foreground">Loading...</div>
      ) : exercises.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Dumbbell className="w-12 h-12 text-muted-foreground mb-3" />
            <p className="text-muted-foreground">No exercises found</p>
          </CardContent>
        </Card>
      ) : (
        Object.entries(grouped)
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([letter, exs]) => (
            <div key={letter}>
              <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 px-1">
                {letter}
              </div>
              <div className="space-y-1">
                {exs.map((exercise) => (
                  <Link key={exercise.id} href={`/exercises/${exercise.slug}`}>
                    <div className="flex items-center justify-between p-3 rounded-xl hover:bg-secondary/40 transition-colors cursor-pointer">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
                          style={{ backgroundColor: getMuscleColor(exercise.muscleGroup) + "40" }}
                        >
                          <span style={{ color: getMuscleColor(exercise.muscleGroup) }}>
                            {exercise.name.charAt(0)}
                          </span>
                        </div>
                        <div>
                          <p className="text-sm font-medium">{exercise.name}</p>
                          <p className="text-xs text-muted-foreground capitalize">{exercise.muscleGroup}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">{exercise.category}</Badge>
                        {exercise.isCustom && <Badge variant="secondary" className="text-xs">Custom</Badge>}
                        <ChevronRight className="w-4 h-4 text-muted-foreground" />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ))
      )}
    </div>
  );
}
