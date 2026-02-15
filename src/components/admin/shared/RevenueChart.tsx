"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "lucide-react";

interface RevenueDataPoint {
  date: string;
  revenue: number;
  label: string;
}

interface RevenueChartProps {
  data: RevenueDataPoint[];
  title?: string;
  className?: string;
  period?: string;
  onPeriodChange?: (period: string) => void;
}

export function RevenueChart({
  data,
  title = "Revenue",
  className,
  period: externalPeriod,
  onPeriodChange,
}: RevenueChartProps) {
  const [internalPeriod, setInternalPeriod] = useState("week");
  const period = externalPeriod || internalPeriod;

  // Bidirectional mapping between display and API values
  const apiToDisplay: Record<string, string> = {
    daily: 'day',
    weekly: 'week',
    monthly: 'month',
    yearly: 'year'
  };

  const displayToApi: Record<string, string> = {
    day: 'daily',
    week: 'weekly',
    month: 'monthly',
    year: 'yearly'
  };

  const handlePeriodChange = (value: string) => {
    setInternalPeriod(value);
    onPeriodChange?.(displayToApi[value] || value);
  };

  // Convert API period to display value for the select component
  const displayPeriod = apiToDisplay[period] || period;

  return (
    <div className={cn("bg-white rounded-lg md:rounded-2xl shadow-sm p-3 sm:p-4 md:p-5 border border-[#f5f5f5]", className)}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-3 md:gap-4 mb-3 sm:mb-4 md:mb-5">
        <h3 className="text-sm sm:text-base md:text-lg font-semibold leading-tight text-[#0d0d0d]" style={{ fontFamily: 'Montserrat, sans-serif' }}>
          {title}
        </h3>
        
        {/* Modern Select Dropdown */}
        <Select value={displayPeriod} onValueChange={handlePeriodChange}>
          <SelectTrigger className="w-full sm:w-32 md:w-40 h-8 sm:h-9 md:h-10 border-[#dfe1e7] hover:border-[#FF7F24] transition-colors rounded-lg bg-white shadow-sm text-xs sm:text-sm">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <Calendar className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#666d80]" />
              <SelectValue />
            </div>
          </SelectTrigger>
          <SelectContent 
            className="rounded-lg border-[#dfe1e7] shadow-lg bg-white p-1"
            align="end"
          >
            <SelectItem 
              value="day" 
              className="rounded-lg cursor-pointer font-medium text-[#0d0d12] hover:bg-[#f6f8fa] focus:bg-[#f6f8fa] data-[state=checked]:bg-[#fff4ea] data-[state=checked]:text-[#FF7F24] py-2 px-2.5 text-sm"
            >
              Day
            </SelectItem>
            <SelectItem 
              value="week" 
              className="rounded-lg cursor-pointer font-medium text-[#0d0d12] hover:bg-[#f6f8fa] focus:bg-[#f6f8fa] data-[state=checked]:bg-[#fff4ea] data-[state=checked]:text-[#FF7F24] py-2 px-2.5 text-sm"
            >
              Week
            </SelectItem>
            <SelectItem 
              value="month" 
              className="rounded-lg cursor-pointer font-medium text-[#0d0d12] hover:bg-[#f6f8fa] focus:bg-[#f6f8fa] data-[state=checked]:bg-[#fff4ea] data-[state=checked]:text-[#FF7F24] py-2 px-2.5 text-sm"
            >
              Month
            </SelectItem>
            <SelectItem 
              value="year" 
              className="rounded-lg cursor-pointer font-medium text-[#0d0d12] hover:bg-[#f6f8fa] focus:bg-[#f6f8fa] data-[state=checked]:bg-[#fff4ea] data-[state=checked]:text-[#FF7F24] py-2 px-2.5 text-sm"
            >
              Year
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Chart */}
      <div className="bg-white rounded-md">
        {data.length === 0 ? (
          <div className="h-40 sm:h-56 md:h-80 flex items-center justify-center text-gray-500">
            <p className="text-xs sm:text-sm">No revenue data available</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={327} className="!h-40 sm:!h-56 md:!h-80">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="colorRevenueChart" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ff7f24" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#ff7f24" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: "#6B7280" }}
                axisLine={false}
                angle={-45}
                textAnchor="end"
                height={60}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#6B7280" }}
                axisLine={false}
                width={40}
                tickFormatter={(value) => {
                  if (value >= 1000) return `$${value / 1000}k`;
                  return `$${value}`;
                }}
              />
              <Tooltip
                formatter={(value: any) => [
                  `$${Number(value).toLocaleString()}`,
                  "Revenue",
                ]}
                contentStyle={{ fontSize: '12px' }}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#ff7f24"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorRevenueChart)"
                name="Revenue"
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
