"use client";
import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3, TrendingUp, Dumbbell, Trophy } from "lucide-react";
import { VolumeChart } from "@/components/charts/VolumeChart";
import { MuscleChart } from "@/components/charts/MuscleChart";

interface Analytics {
  weeklyVolume: { week: string; volume: number; workouts: number }[];
  muscleDistribution: { muscle: string; volume: number }[];
  stats: {
    totalWorkouts: number;
    totalSets: number;
    totalRecords: number;
    thisWeekWorkouts: number;
    thisWeekVolume: number;
  };
}

export default function AnalyticsPage() {
  const [data, setData] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/analytics")
      .then((r) => r.json())
      .then((d) => { setData(d); setLoading(false); });
  }, []);

  if (loading) {
    return <div className="flex items-center justify-center h-64 text-muted-foreground">Loading analytics...</div>;
  }

  if (!data) return null;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">Analytics</h1>
        <p className="text-muted-foreground">Your training insights</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Workouts", value: data.stats.totalWorkouts, icon: Dumbbell, color: "text-primary" },
          { label: "Total Sets", value: data.stats.totalSets, icon: BarChart3, color: "text-blue-400" },
          { label: "This Week", value: `${data.stats.thisWeekWorkouts} sessions`, icon: TrendingUp, color: "text-green-400" },
          { label: "Records", value: data.stats.totalRecords, icon: Trophy, color: "text-yellow-400" },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-muted-foreground font-medium">{stat.label}</p>
                  <p className="text-xl font-bold mt-1">{stat.value}</p>
                </div>
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Weekly volume chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            Weekly Volume (last 12 weeks)
          </CardTitle>
        </CardHeader>
        <CardContent>
          {data.weeklyVolume.some((w) => w.volume > 0) ? (
            <VolumeChart data={data.weeklyVolume} />
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <p>No workout data yet. Start logging to see your progress!</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Muscle distribution */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Dumbbell className="w-4 h-4" />
            Muscle Group Distribution
          </CardTitle>
        </CardHeader>
        <CardContent>
          {data.muscleDistribution.length > 0 ? (
            <MuscleChart data={data.muscleDistribution} />
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <p>Complete workouts to see muscle distribution</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* This week summary */}
      <Card>
        <CardHeader><CardTitle className="text-base">This Week</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-4 bg-secondary/30 rounded-xl">
              <p className="text-3xl font-bold text-primary">{data.stats.thisWeekWorkouts}</p>
              <p className="text-sm text-muted-foreground mt-1">Workouts</p>
            </div>
            <div className="text-center p-4 bg-secondary/30 rounded-xl">
              <p className="text-3xl font-bold text-green-400">
                {data.stats.thisWeekVolume.toLocaleString()}
              </p>
              <p className="text-sm text-muted-foreground mt-1">kg Volume</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
