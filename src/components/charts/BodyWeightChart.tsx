"use client";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";

interface Props {
  data: { date: string; weight: number }[];
}

export function BodyWeightChart({ data }: Props) {
  const min = Math.floor(Math.min(...data.map((d) => d.weight)) - 2);
  const max = Math.ceil(Math.max(...data.map((d) => d.weight)) + 2);

  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
        <defs>
          <linearGradient id="weightGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="hsl(262 83% 65%)" stopOpacity={0.3} />
            <stop offset="95%" stopColor="hsl(262 83% 65%)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(217 32% 17%)" vertical={false} />
        <XAxis
          dataKey="date"
          tick={{ fill: "hsl(215 20% 65%)", fontSize: 11 }}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          domain={[min, max]}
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
          formatter={(v) => [`${v} kg`, "Weight"]}
        />
        <Area
          type="monotone"
          dataKey="weight"
          stroke="hsl(262 83% 65%)"
          strokeWidth={2}
          fill="url(#weightGrad)"
          dot={{ fill: "hsl(262 83% 65%)", r: 3 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
