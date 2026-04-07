import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { slugify } from "@/lib/utils";

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") ?? "";
  const category = searchParams.get("category");
  const muscleGroup = searchParams.get("muscle");

  const exercises = await db.exercise.findMany({
    where: {
      AND: [
        {
          OR: [
            { userId: null },
            { userId: session.user.id },
          ],
        },
        q ? { name: { contains: q } } : {},
        category ? { category } : {},
        muscleGroup ? { muscleGroup } : {},
      ],
    },
    orderBy: [{ isCustom: "asc" }, { name: "asc" }],
  });

  return NextResponse.json(exercises);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const slug = slugify(body.name) + "-" + Date.now();

  const exercise = await db.exercise.create({
    data: {
      name: body.name,
      slug,
      category: body.category,
      muscleGroup: body.muscleGroup,
      muscles: JSON.stringify(body.muscles ?? [body.muscleGroup]),
      instructions: body.instructions ?? "",
      tips: body.tips,
      isCustom: true,
      userId: session.user.id,
    },
  });

  return NextResponse.json(exercise, { status: 201 });
}
