import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatWeight(weight: number, unit: "kg" | "lbs" = "kg"): string {
  if (unit === "lbs") {
    return `${(weight * 2.20462).toFixed(1)} lbs`;
  }
  return `${weight} kg`;
}

export function calcOneRepMax(weight: number, reps: number): number {
  // Epley formula
  if (reps === 1) return weight;
  return Math.round(weight * (1 + reps / 30));
}

export function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

export function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function getMuscleColor(muscle: string): string {
  const colors: Record<string, string> = {
    chest: "#ef4444",
    back: "#3b82f6",
    shoulders: "#8b5cf6",
    biceps: "#f59e0b",
    triceps: "#10b981",
    legs: "#f97316",
    quads: "#f97316",
    hamstrings: "#ec4899",
    glutes: "#14b8a6",
    core: "#6366f1",
    calves: "#84cc16",
    forearms: "#a78bfa",
  };
  return colors[muscle.toLowerCase()] ?? "#6b7280";
}
