"use client";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { getMuscleColor } from "@/lib/utils";

interface Props {
  data: { muscle: string; volume: number }[];
}

export function MuscleChart({ data }: Props) {
  const top = data.slice(0, 8);
  const colors = top.map((d) => getMuscleColor(d.muscle));

  return (
    <div className="flex flex-col md:flex-row items-center gap-6">
      <ResponsiveContainer width={200} height={200}>
        <PieChart>
          <Pie
            data={top}
            dataKey="volume"
            nameKey="muscle"
            cx="50%"
            cy="50%"
            outerRadius={80}
            innerRadius={50}
          >
            {top.map((entry, i) => (
              <Cell key={i} fill={colors[i]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              backgroundColor: "hsl(222 50% 8%)",
              border: "1px solid hsl(217 32% 17%)",
              borderRadius: "12px",
              fontSize: 12,
            }}
            formatter={(v) => [`${Number(v).toLocaleString()} kg`, "Volume"]}
          />
        </PieChart>
      </ResponsiveContainer>

      <div className="flex-1 space-y-2 w-full">
        {top.map((item, i) => {
          const total = top.reduce((s, d) => s + d.volume, 0);
          const pct = total > 0 ? Math.round((item.volume / total) * 100) : 0;
          return (
            <div key={item.muscle} className="flex items-center gap-3">
              <div
                className="w-3 h-3 rounded-full flex-shrink-0"
                style={{ backgroundColor: colors[i] }}
              />
              <div className="flex-1 flex items-center justify-between text-sm">
                <span className="capitalize text-muted-foreground">{item.muscle}</span>
                <span className="font-medium">{pct}%</span>
              </div>
              <div className="w-24 bg-secondary rounded-full h-1.5">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${pct}%`, backgroundColor: colors[i] }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
