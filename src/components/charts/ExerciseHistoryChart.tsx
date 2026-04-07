"use client";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";

interface Props {
  data: { date: string; weight: number; orm: number }[];
}

export function ExerciseHistoryChart({ data }: Props) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(217 32% 17%)" />
        <XAxis
          dataKey="date"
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
          }}
          labelStyle={{ color: "hsl(210 40% 98%)" }}
        />
        <Legend
          wrapperStyle={{ fontSize: 12, color: "hsl(215 20% 65%)" }}
        />
        <Line
          type="monotone"
          dataKey="weight"
          stroke="hsl(262 83% 65%)"
          strokeWidth={2}
          dot={{ fill: "hsl(262 83% 65%)", r: 3 }}
          name="Weight (kg)"
        />
        <Line
          type="monotone"
          dataKey="orm"
          stroke="#10b981"
          strokeWidth={2}
          dot={{ fill: "#10b981", r: 3 }}
          strokeDasharray="4 2"
          name="Est. 1RM"
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
