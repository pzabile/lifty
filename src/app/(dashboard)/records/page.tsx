import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import Link from "next/link";
import { formatDate, getMuscleColor } from "@/lib/utils";
import { Trophy, Medal } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function RecordsPage() {
  const session = await auth();
  const records = await db.personalRecord.findMany({
    where: { userId: session!.user!.id! },
    include: { exercise: true },
    orderBy: { oneRepMax: "desc" },
  });

  // Group by muscle
  const grouped: Record<string, typeof records> = {};
  for (const r of records) {
    const muscle = r.exercise.muscleGroup;
    if (!grouped[muscle]) grouped[muscle] = [];
    grouped[muscle].push(r);
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">Personal Records</h1>
        <p className="text-muted-foreground">{records.length} records across all exercises</p>
      </div>

      {records.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Trophy className="w-16 h-16 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No records yet</h3>
            <p className="text-muted-foreground mb-6">Complete workouts to set personal records</p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Top 3 PRs */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {records.slice(0, 3).map((record, i) => (
              <Card
                key={record.id}
                className="relative overflow-hidden"
                style={{ borderColor: getMuscleColor(record.exercise.muscleGroup) + "40" }}
              >
                <div
                  className="absolute top-0 right-0 w-20 h-20 rounded-bl-full opacity-10"
                  style={{ backgroundColor: getMuscleColor(record.exercise.muscleGroup) }}
                />
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="text-2xl">{i === 0 ? "🥇" : i === 1 ? "🥈" : "🥉"}</div>
                    <div>
                      <Link
                        href={`/exercises/${record.exercise.slug}`}
                        className="font-semibold hover:text-primary transition-colors"
                      >
                        {record.exercise.name}
                      </Link>
                      <p className="text-2xl font-bold mt-1">{record.weight} kg</p>
                      <p className="text-sm text-muted-foreground">× {record.reps} reps</p>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge
                          className="text-xs capitalize"
                          style={{
                            backgroundColor: getMuscleColor(record.exercise.muscleGroup) + "30",
                            color: getMuscleColor(record.exercise.muscleGroup),
                            border: "none",
                          }}
                        >
                          {record.exercise.muscleGroup}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {record.oneRepMax} kg 1RM
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">{formatDate(record.achievedAt)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* All records by muscle group */}
          {Object.entries(grouped).map(([muscle, recs]) => (
            <Card key={muscle}>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: getMuscleColor(muscle) }}
                  />
                  <span className="capitalize">{muscle}</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-1">
                  <div className="grid grid-cols-[1fr_80px_80px_80px_100px] gap-2 text-xs text-muted-foreground font-medium mb-2">
                    <span>Exercise</span>
                    <span className="text-center">Weight</span>
                    <span className="text-center">Reps</span>
                    <span className="text-center">1RM</span>
                    <span className="text-right">Date</span>
                  </div>
                  {recs.map((record) => (
                    <div
                      key={record.id}
                      className="grid grid-cols-[1fr_80px_80px_80px_100px] gap-2 items-center py-2 text-sm border-b last:border-0"
                    >
                      <Link
                        href={`/exercises/${record.exercise.slug}`}
                        className="font-medium hover:text-primary transition-colors truncate"
                      >
                        {record.exercise.name}
                      </Link>
                      <span className="text-center font-bold">{record.weight} kg</span>
                      <span className="text-center text-muted-foreground">× {record.reps}</span>
                      <span className="text-center text-primary font-medium">{record.oneRepMax}</span>
                      <span className="text-right text-muted-foreground text-xs">{formatDate(record.achievedAt)}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </>
      )}
    </div>
  );
}
