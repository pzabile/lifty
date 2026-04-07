"use client";
import { useMemo } from "react";
import { format, eachDayOfInterval, subDays, startOfDay } from "date-fns";

export function WorkoutHeatmap({ workoutDays }: { workoutDays: Date[] }) {
  const days = useMemo(() => {
    const today = startOfDay(new Date());
    const start = subDays(today, 83);
    const allDays = eachDayOfInterval({ start, end: today });

    const workoutSet = new Set(
      workoutDays.map((d) => format(startOfDay(new Date(d)), "yyyy-MM-dd"))
    );

    return allDays.map((day) => ({
      date: day,
      label: format(day, "yyyy-MM-dd"),
      worked: workoutSet.has(format(day, "yyyy-MM-dd")),
    }));
  }, [workoutDays]);

  // Split into weeks
  const weeks: typeof days[] = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }

  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const dayLabels = ["", "Mon", "", "Wed", "", "Fri", ""];

  return (
    <div className="overflow-x-auto">
      <div className="flex gap-1 min-w-fit">
        {/* Day labels */}
        <div className="flex flex-col gap-1 pr-1 pt-5">
          {dayLabels.map((d, i) => (
            <div key={i} className="h-3 text-xs text-muted-foreground flex items-center" style={{ minWidth: 24 }}>
              {d}
            </div>
          ))}
        </div>
        {/* Grid */}
        <div className="flex gap-1">
          {weeks.map((week, wi) => (
            <div key={wi} className="flex flex-col gap-1">
              {/* Month label */}
              <div className="h-4 text-xs text-muted-foreground">
                {week[0] && format(week[0].date, "d") === "1"
                  ? months[week[0].date.getMonth()]
                  : ""}
              </div>
              {week.map((day) => (
                <div
                  key={day.label}
                  title={`${day.label}${day.worked ? " — Workout" : ""}`}
                  className={`w-3 h-3 rounded-sm transition-colors ${
                    day.worked
                      ? "bg-primary"
                      : "bg-secondary"
                  }`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground justify-end">
        <span>Less</span>
        <div className="w-3 h-3 rounded-sm bg-secondary" />
        <div className="w-3 h-3 rounded-sm bg-primary/40" />
        <div className="w-3 h-3 rounded-sm bg-primary" />
        <span>More</span>
      </div>
    </div>
  );
}
