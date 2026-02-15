"use client";

import { Star } from "lucide-react";
import { ReviewsAnalytics } from "@/types/admin/dashboard.types";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface OverallCourseRatingProps {
  data: ReviewsAnalytics;
}

export function OverallCourseRating({ data }: OverallCourseRatingProps) {
  const ratingData = [
    { stars: 5, percentage: data?.rating_distribution?.five_star || 0 },
    { stars: 4, percentage: data?.rating_distribution?.four_star || 0 },
    { stars: 3, percentage: data?.rating_distribution?.three_star || 0 },
    { stars: 2, percentage: data?.rating_distribution?.two_star || 0 },
    { stars: 1, percentage: data?.rating_distribution?.one_star || 0 },
  ];

  // Create chart data for rating trend visualization
  const chartData = [
    { name: "5★", value: data?.rating_distribution?.five_star || 0 },
    { name: "4★", value: data?.rating_distribution?.four_star || 0 },
    { name: "3★", value: data?.rating_distribution?.three_star || 0 },
    { name: "2★", value: data?.rating_distribution?.two_star || 0 },
    { name: "1★", value: data?.rating_distribution?.one_star || 0 },
  ].reverse(); // Reverse to show 1-5 from left to right

  const renderStars = (count: number, filled: boolean = true) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-5 h-5 ${
          i < count
            ? filled
              ? "fill-[#ff7f24] text-[#ff7f24]"
              : "fill-[#999] text-[#999]"
            : "fill-none text-[#999]"
        }`}
      />
    ));
  };

  return (
    <div className="bg-white flex flex-col gap-3 p-4 rounded-xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold leading-[1.25] text-[#0d0d0d] font-montserrat">
          Overall Course Rating
        </h3>
      </div>

      {/* Rating Summary */}
      <div className="flex gap-6 items-end justify-center">
        {/* Total Rating Card */}
        <div className="bg-[#fff0e5] rounded-lg py-[34px] h-[153px] flex flex-col gap-4 items-center justify-center">
          <p className="text-[32px] font-semibold leading-[1.2] text-[#0d0d0d] text-center w-[180px] font-montserrat">
            {data?.average_rating?.toFixed(1) || "0.0"}
          </p>
          <div className="flex flex-col gap-2 items-center">
            <div className="flex gap-0.5 items-start">
              {renderStars(Math.floor(data?.average_rating || 0), true)}
            </div>
            <p className="text-sm font-medium leading-[1.25] text-[#0d0d0d] text-center w-[180px] font-montserrat">
              Overall Rating
            </p>
          </div>
        </div>

        {/* Rating Distribution Chart */}
        <div className="h-[153px] w-[322.5px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorRating" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ff7f24" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#ff7f24" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11, fill: "#6B7280" }}
                axisLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#6B7280" }}
                axisLine={false}
                tickFormatter={(value) => `${value}%`}
              />
              <Tooltip
                formatter={(value: any) => [`${value}%`, "Distribution"]}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#ff7f24"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorRating)"
                name="Rating %"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Divider */}
      <div className="h-0 border-b border-[#e5e5e5]" />

      {/* Rating Distribution */}
      <div className="flex flex-col gap-3">
        {ratingData.map((rating) => (
          <div key={rating.stars} className="flex items-center justify-between w-[496px]">
            {/* Star Rating Label */}
            <div className="flex items-center gap-1.5">
              <div className="flex items-start">
                {renderStars(rating.stars, false)}
              </div>
              <p className="text-sm font-medium leading-[1.25] text-[#4d4d4d] w-12 font-montserrat">
                {rating.stars} Star
              </p>
            </div>

            {/* Progress Bar */}
            <div className="flex items-center gap-3">
              <div className="relative h-2 w-[282px]">
                <div className="absolute inset-0 bg-[#e9eaf0]" />
                <div
                  className="absolute inset-y-0 left-0 bg-[#ff7f24]"
                  style={{
                    width: `${rating.percentage}%`,
                  }}
                />
              </div>
              <p className="text-sm font-medium leading-[1.25] text-[#0d0d0d] text-right w-9 font-montserrat">
                {rating.percentage < 1 ? "<1" : rating.percentage}%
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
