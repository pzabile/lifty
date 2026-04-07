import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { calcOneRepMax } from "@/lib/utils";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const workout = await db.workout.findFirst({
    where: { id, userId: session.user.id },
    include: {
      sets: {
        include: { exercise: true },
        orderBy: [{ exerciseId: "asc" }, { setNumber: "asc" }],
      },
    },
  });

  if (!workout) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(workout);
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json();

  // Calculate volume when finishing
  let volume = body.volume;
  if (body.finishedAt && !volume) {
    const sets = await db.workoutSet.findMany({ where: { workoutId: id } });
    volume = sets.reduce((sum, s) => sum + (s.weight ?? 0) * (s.reps ?? 0), 0);
  }

  const workout = await db.workout.updateMany({
    where: { id, userId: session.user.id },
    data: {
      name: body.name,
      notes: body.notes,
      finishedAt: body.finishedAt ? new Date(body.finishedAt) : undefined,
      duration: body.duration,
      volume,
    },
  });

  // Update personal records when finishing
  if (body.finishedAt) {
    const sets = await db.workoutSet.findMany({
      where: { workoutId: id, isWarmup: false },
      include: { exercise: true },
    });

    const byExercise = new Map<string, typeof sets>();
    for (const s of sets) {
      if (!byExercise.has(s.exerciseId)) byExercise.set(s.exerciseId, []);
      byExercise.get(s.exerciseId)!.push(s);
    }

    for (const [exerciseId, exSets] of byExercise) {
      const best = exSets
        .filter((s) => s.weight && s.reps)
        .reduce(
          (best, s) => {
            const orm = calcOneRepMax(s.weight!, s.reps!);
            return orm > best.orm ? { orm, weight: s.weight!, reps: s.reps! } : best;
          },
          { orm: 0, weight: 0, reps: 0 }
        );

      if (best.orm > 0) {
        const existing = await db.personalRecord.findUnique({
          where: { userId_exerciseId: { userId: session.user.id, exerciseId } },
        });
        if (!existing || best.orm > existing.oneRepMax) {
          await db.personalRecord.upsert({
            where: { userId_exerciseId: { userId: session.user.id, exerciseId } },
            create: {
              userId: session.user.id,
              exerciseId,
              weight: best.weight,
              reps: best.reps,
              oneRepMax: best.orm,
              achievedAt: new Date(body.finishedAt),
              workoutId: id,
            },
            update: {
              weight: best.weight,
              reps: best.reps,
              oneRepMax: best.orm,
              achievedAt: new Date(body.finishedAt),
              workoutId: id,
            },
          });
        }
      }
    }
  }

  return NextResponse.json(workout);
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  await db.workout.deleteMany({ where: { id, userId: session.user.id } });
  return NextResponse.json({ ok: true });
}
