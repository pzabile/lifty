"use client";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";

interface Props {
  data: { week: string; volume: number; workouts: number }[];
}

export function VolumeChart({ data }: Props) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(217 32% 17%)" vertical={false} />
        <XAxis
          dataKey="week"
          tick={{ fill: "hsl(215 20% 65%)", fontSize: 11 }}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          tick={{ fill: "hsl(215 20% 65%)", fontSize: 11 }}
          tickLine={false}
          axisLine={false}
          unit=" kg"
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "hsl(222 50% 8%)",
            border: "1px solid hsl(217 32% 17%)",
            borderRadius: "12px",
            fontSize: 12,
          }}
          formatter={(value, name) => [
            name === "volume" ? `${value} kg` : value,
            name === "volume" ? "Volume" : "Workouts",
          ]}
        />
        <Bar dataKey="volume" fill="hsl(262 83% 65%)" radius={[6, 6, 0, 0]} maxBarSize={40} />
      </BarChart>
    </ResponsiveContainer>
  );
}
