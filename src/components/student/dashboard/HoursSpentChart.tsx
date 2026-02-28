"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import type { HoursSpentChartItem } from "@/types/student/dashboard.types";

interface HoursSpentChartProps {
  data: HoursSpentChartItem[];
}

export default function HoursSpentChart({ data }: HoursSpentChartProps) {
  const chartData = data.map((item) => ({
    month: item.month,
    Study: item.study_hours ?? 0,
    "Online Test": item.online_test_hours ?? 0,
  }));

  // Ensure we have valid data
  const validData = chartData.length > 0 ? chartData : [];

  return (
    <div className="bg-white rounded-xl border border-[#e6e6e6] p-6 h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-montserrat font-bold text-base text-[#0d0d0d]">
          Hours Spent
        </h3>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="size-3 rounded-sm bg-[#ff7f24]" />
            <span className="font-montserrat text-xs text-[#666]">Study</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="size-3 rounded-sm bg-[#0027b2]" />
            <span className="font-montserrat text-xs text-[#666]">Online Test</span>
          </div>
        </div>
      </div>
      <ResponsiveContainer width="100%" height="100%" className="flex-1">
        <BarChart data={validData} barGap={4} barSize={20}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f2f2f2" />
          <XAxis
            dataKey="month"
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 12, fill: "#999" }}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 12, fill: "#999" }}
            tickFormatter={(v) => `${v} Hr`}
          />
          <Tooltip
            contentStyle={{
              borderRadius: 8,
              border: "1px solid #e6e6e6",
              fontSize: 12,
            }}
          />
          <Bar dataKey="Study" fill="#ff7f24" radius={[4, 4, 0, 0]} />
          <Bar dataKey="Online Test" fill="#0027b2" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
