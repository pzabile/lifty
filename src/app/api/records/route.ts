import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const records = await db.personalRecord.findMany({
    where: { userId: session.user.id },
    include: { exercise: true },
    orderBy: { oneRepMax: "desc" },
  });

  return NextResponse.json(records);
}
