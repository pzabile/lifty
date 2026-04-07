"use client";
import { useEffect } from "react";
import { useWorkoutStore } from "@/store/workoutStore";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { X, Plus, Minus } from "lucide-react";

export function RestTimer() {
  const { restTimer, tickRestTimer, clearRestTimer, startRestTimer } = useWorkoutStore();

  useEffect(() => {
    if (!restTimer?.active) return;
    const interval = setInterval(tickRestTimer, 1000);
    return () => clearInterval(interval);
  }, [restTimer?.active, tickRestTimer]);

  if (!restTimer) return null;

  const pct = restTimer.total > 0 ? (restTimer.remaining / restTimer.total) * 100 : 0;
  const min = Math.floor(restTimer.remaining / 60);
  const sec = restTimer.remaining % 60;
  const done = restTimer.remaining <= 0;

  return (
    <div className={`border rounded-2xl p-4 ${done ? "bg-green-500/10 border-green-500/30" : "bg-card"}`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-muted-foreground">
          {done ? "Rest Complete!" : "Rest Timer"}
        </span>
        <button onClick={clearRestTimer} className="text-muted-foreground hover:text-foreground">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="text-center mb-3">
        <span className={`text-4xl font-mono font-bold ${done ? "text-green-500" : "text-foreground"}`}>
          {min}:{sec.toString().padStart(2, "0")}
        </span>
      </div>

      <Progress value={pct} className="mb-3 h-2" />

      <div className="flex items-center justify-center gap-3">
        <Button
          variant="outline"
          size="sm"
          onClick={() => startRestTimer(Math.max(0, restTimer.remaining - 15))}
        >
          <Minus className="w-3 h-3" />
          15s
        </Button>
        {done ? (
          <Button size="sm" onClick={clearRestTimer} className="bg-green-600 hover:bg-green-700 text-white">
            Start Next Set
          </Button>
        ) : (
          <Button variant="outline" size="sm" onClick={clearRestTimer}>
            Skip
          </Button>
        )}
        <Button
          variant="outline"
          size="sm"
          onClick={() => startRestTimer(restTimer.remaining + 15)}
        >
          <Plus className="w-3 h-3" />
          15s
        </Button>
      </div>
    </div>
  );
}
