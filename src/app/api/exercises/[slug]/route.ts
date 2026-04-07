import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { slug } = await params;
  const exercise = await db.exercise.findUnique({ where: { slug } });
  if (!exercise) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Get history for this exercise
  const sets = await db.workoutSet.findMany({
    where: {
      exerciseId: exercise.id,
      workout: { userId: session.user.id, finishedAt: { not: null } },
    },
    include: { workout: { select: { startedAt: true, name: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  const pr = await db.personalRecord.findUnique({
    where: { userId_exerciseId: { userId: session.user.id, exerciseId: exercise.id } },
  });

  return NextResponse.json({ exercise, sets, pr });
}
