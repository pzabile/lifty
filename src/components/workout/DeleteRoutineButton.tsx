"use client";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";

export function DeleteRoutineButton({ routineId }: { routineId: string }) {
  const router = useRouter();
  async function handleDelete() {
    if (!confirm("Delete this routine?")) return;
    await fetch(`/api/routines/${routineId}`, { method: "DELETE" });
    router.refresh();
  }
  return (
    <button
      onClick={handleDelete}
      className="text-muted-foreground hover:text-destructive transition-colors p-1 rounded"
    >
      <Trash2 className="w-4 h-4" />
    </button>
  );
}
