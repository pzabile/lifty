import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const workouts = await db.workout.findMany({
    where: { userId: session.user.id, isTemplate: false },
    include: {
      sets: {
        include: { exercise: true },
        orderBy: [{ exerciseId: "asc" }, { setNumber: "asc" }],
      },
    },
    orderBy: { startedAt: "desc" },
    take: 50,
  });

  return NextResponse.json(workouts);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const workout = await db.workout.create({
    data: {
      userId: session.user.id,
      name: body.name || "Workout",
      startedAt: new Date(body.startedAt || Date.now()),
      routineId: body.routineId,
    },
    include: { sets: { include: { exercise: true } } },
  });

  return NextResponse.json(workout, { status: 201 });
}
