import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json();

  const set = await db.workoutSet.findFirst({
    where: { id },
    include: { workout: true },
  });

  if (!set || set.workout.userId !== session.user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const updated = await db.workoutSet.update({
    where: { id },
    data: {
      reps: body.reps,
      weight: body.weight,
      rpe: body.rpe,
      isWarmup: body.isWarmup,
      isDropset: body.isDropset,
      isFailure: body.isFailure,
      notes: body.notes,
    },
    include: { exercise: true },
  });

  return NextResponse.json(updated);
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const set = await db.workoutSet.findFirst({
    where: { id },
    include: { workout: true },
  });

  if (!set || set.workout.userId !== session.user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await db.workoutSet.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
