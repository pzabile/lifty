import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();

  // Verify workout belongs to user
  const workout = await db.workout.findFirst({
    where: { id: body.workoutId, userId: session.user.id },
  });
  if (!workout) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Get next set number
  const lastSet = await db.workoutSet.findFirst({
    where: { workoutId: body.workoutId, exerciseId: body.exerciseId },
    orderBy: { setNumber: "desc" },
  });

  const set = await db.workoutSet.create({
    data: {
      workoutId: body.workoutId,
      exerciseId: body.exerciseId,
      setNumber: (lastSet?.setNumber ?? 0) + 1,
      reps: body.reps,
      weight: body.weight,
      rpe: body.rpe,
      isWarmup: body.isWarmup ?? false,
      isDropset: body.isDropset ?? false,
      isFailure: body.isFailure ?? false,
      notes: body.notes,
    },
    include: { exercise: true },
  });

  return NextResponse.json(set, { status: 201 });
}
