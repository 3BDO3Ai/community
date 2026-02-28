"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { AnalyticsTimeFilter, AssignmentChartItem } from "@/types/student/dashboard.types";

interface PerformanceChartProps {
  data: AssignmentChartItem[];
  timeFilter: AnalyticsTimeFilter;
  onTimeFilterChange: (filter: AnalyticsTimeFilter) => void;
  isLoading?: boolean;
}

export default function PerformanceChart({
  data,
  timeFilter,
  onTimeFilterChange,
  isLoading = false,
}: PerformanceChartProps) {
  const chartData = (data ?? []).map((item) => ({
    period: item.period,
    tasksCompleted: Math.max(0, item.tasks_completed ?? 0),
    tasksPending: Math.max(0, item.tasks_pending ?? 0),
  }));

  const current = chartData[chartData.length - 1];
  const latestRaw = data?.[data.length - 1];

  const averageCompletionHours = Math.max(0, latestRaw?.avg_completion_time_hours ?? 0);
  const onTimeRate = Math.max(0, Math.min(100, latestRaw?.on_time_rate ?? 0));

  const filters: { label: string; value: AnalyticsTimeFilter }[] = [
    { label: "Week", value: "week" },
    { label: "Month", value: "month" },
    { label: "Year", value: "year" },
  ];

  return (
    <div className="bg-white rounded-xl border border-[#e6e6e6] p-6 h-full flex flex-col">
      <div className="flex items-center justify-between w-full mb-5">
        <h3 className="font-montserrat font-bold text-base text-[#0d0d0d]">
          Task Completion Velocity
        </h3>
        <div className="flex items-center gap-1 rounded-lg bg-[#f5f7fa] p-1">
          {filters.map((filter) => {
            const active = filter.value === timeFilter;
            return (
              <button
                key={filter.value}
                type="button"
                onClick={() => onTimeFilterChange(filter.value)}
                className={`px-2.5 py-1 text-[11px] font-montserrat rounded-md transition-colors ${
                  active ? "bg-white text-[#0d0d0d]" : "text-[#666] hover:text-[#0d0d0d]"
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 flex-1 min-h-[260px]">
        <div className="grid grid-cols-2 gap-3 lg:w-[42%] xl:w-[38%]">
          <div className="rounded-lg bg-[#f9fafb] p-3">
            <p className="text-[11px] text-[#666] font-montserrat">Tasks Completed</p>
            <p className="text-lg font-semibold text-[#0d0d0d] font-montserrat">{current?.tasksCompleted ?? 0}</p>
          </div>
          <div className="rounded-lg bg-[#f9fafb] p-3">
            <p className="text-[11px] text-[#666] font-montserrat">Tasks Pending</p>
            <p className="text-lg font-semibold text-[#0d0d0d] font-montserrat">{current?.tasksPending ?? 0}</p>
          </div>
          <div className="rounded-lg bg-[#f9fafb] p-3">
            <p className="text-[11px] text-[#666] font-montserrat">Average Completion Time</p>
            <p className="text-lg font-semibold text-[#0d0d0d] font-montserrat">{averageCompletionHours.toFixed(1)}h</p>
          </div>
          <div className="rounded-lg bg-[#f9fafb] p-3">
            <p className="text-[11px] text-[#666] font-montserrat">On-Time Rate</p>
            <p className="text-lg font-semibold text-[#0d0d0d] font-montserrat">{onTimeRate.toFixed(1)}%</p>
          </div>
        </div>

        <div className="flex-1 min-h-[220px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} barGap={6}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f2f2f2" />
              <XAxis dataKey="period" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "#999" }} />
              <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "#999" }} />
              <Tooltip
                contentStyle={{
                  borderRadius: 8,
                  border: "1px solid #e6e6e6",
                  fontSize: 12,
                }}
              />
              <Bar dataKey="tasksCompleted" name="Tasks Completed" fill="#11a75c" radius={[4, 4, 0, 0]} />
              <Bar dataKey="tasksPending" name="Tasks Pending" fill="#ff7f24" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {!isLoading && chartData.length === 0 ? (
        <p className="font-montserrat text-sm text-[#999] text-center py-2">No task metrics available</p>
      ) : null}
    </div>
  );
}
