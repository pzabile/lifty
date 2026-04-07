import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const routines = await db.routine.findMany({
    where: { userId: session.user.id },
    include: {
      items: {
        include: { exercise: true },
        orderBy: { order: "asc" },
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json(routines);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const routine = await db.routine.create({
    data: {
      userId: session.user.id,
      name: body.name,
      description: body.description,
      items: {
        create: (body.items ?? []).map((item: { exerciseId: string; sets: number; reps: string; restSeconds: number; notes?: string }, i: number) => ({
          exerciseId: item.exerciseId,
          order: i,
          sets: item.sets ?? 3,
          reps: item.reps ?? "8-12",
          restSeconds: item.restSeconds ?? 90,
          notes: item.notes,
        })),
      },
    },
    include: {
      items: { include: { exercise: true }, orderBy: { order: "asc" } },
    },
  });

  return NextResponse.json(routine, { status: 201 });
}
