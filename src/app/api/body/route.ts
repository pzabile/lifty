import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const measurements = await db.bodyMeasurement.findMany({
    where: { userId: session.user.id },
    orderBy: { date: "desc" },
    take: 100,
  });

  return NextResponse.json(measurements);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const measurement = await db.bodyMeasurement.create({
    data: {
      userId: session.user.id,
      date: new Date(body.date || Date.now()),
      weight: body.weight,
      bodyFat: body.bodyFat,
      chest: body.chest,
      waist: body.waist,
      hips: body.hips,
      bicepLeft: body.bicepLeft,
      bicepRight: body.bicepRight,
      thighLeft: body.thighLeft,
      thighRight: body.thighRight,
      notes: body.notes,
    },
  });

  return NextResponse.json(measurement, { status: 201 });
}
