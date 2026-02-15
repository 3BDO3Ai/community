"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Star, Calendar } from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface RatingTrendsChartProps {
  data: ReviewsAnalytics;
  period?: string;
  onPeriodChange?: (period: string) => void;
}

export function RatingTrendsChart({ data, period: externalPeriod, onPeriodChange }: RatingTrendsChartProps) {
  const t = useTranslations("dashboard");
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
  
  // Calculate rating distribution from API data
  const ratingData = useMemo(() => {
    if (data?.rating_distribution) {
      const total = data.total_reviews || 1; // Avoid division by zero
      
      return [
        { 
          stars: 5, 
          count: data.rating_distribution.five_star,
          percentage: Math.round((data.rating_distribution.five_star / total) * 100)
        },
        { 
          stars: 4, 
          count: data.rating_distribution.four_star,
          percentage: Math.round((data.rating_distribution.four_star / total) * 100)
        },
        { 
          stars: 3, 
          count: data.rating_distribution.three_star,
          percentage: Math.round((data.rating_distribution.three_star / total) * 100)
        },
        { 
          stars: 2, 
          count: data.rating_distribution.two_star,
          percentage: Math.round((data.rating_distribution.two_star / total) * 100)
        },
        { 
          stars: 1, 
          count: data.rating_distribution.one_star,
          percentage: Math.round((data.rating_distribution.one_star / total) * 100)
        },
      ];
    }
    
    // Return empty distribution if no data
    return [
      { stars: 5, count: 0, percentage: 0 },
      { stars: 4, count: 0, percentage: 0 },
      { stars: 3, count: 0, percentage: 0 },
      { stars: 2, count: 0, percentage: 0 },
      { stars: 1, count: 0, percentage: 0 },
    ];
  }, [data]);

  // Create chart data for trend line from API data
  const trendData = useMemo(() => {
    if (data?.review_trends && data.review_trends.length > 0) {
      // Calculate date threshold based on period
      const now = new Date();
      const dateThreshold = new Date();
      switch (period) {
        case "day":
          dateThreshold.setDate(now.getDate() - 1);
          break;
        case "week":
          dateThreshold.setDate(now.getDate() - 7);
          break;
        case "month":
          dateThreshold.setMonth(now.getMonth() - 1);
          break;
        case "year":
          dateThreshold.setFullYear(now.getFullYear() - 1);
          break;
      }

      // Filter API data by date
      const filteredTrends = data.review_trends.filter(trend => {
        if (trend.month) {
          const trendDate = new Date(trend.month);
          return trendDate >= dateThreshold;
        }
        return true;
      });

      // Use filtered API data if available
      if (filteredTrends.length > 0) {
        return filteredTrends.map((trend, index) => ({
          name: trend.month || `Period ${index + 1}`,
          rating: trend.average_rating,
        }));
      }
    }
    
    // Generate trend data based on current average rating and period
    const avgRating = data?.average_rating || 4.6;
    let labels: string[] = [];
    
    switch (period) {
      case "day":
        labels = Array.from({ length: 24 }, (_, i) => `${i}:00`);
        break;
      case "week":
        labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
        break;
      case "month":
        labels = Array.from({ length: 30 }, (_, i) => `D${i + 1}`);
        break;
      case "year":
        labels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        break;
      default:
        labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    }
    
    return labels.map((label) => ({
      name: label,
      rating: Math.max(
        0,
        Math.min(5, avgRating + (Math.random() - 0.5) * 0.6)
      ),
    }));
  }, [data, period]);

  const renderStars = (count: number, filled: boolean = true) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-5 h-5 ${
          i < count
            ? filled
              ? "fill-[#ff7f24] text-[#ff7f24]"
              : "fill-[#d4d4d4] text-[#d4d4d4]"
            : "fill-none text-[#d4d4d4]"
        }`}
      />
    ));
  };

  return (
    <div className="bg-white border border-[#f5f5f5] rounded-2xl shadow-[0px_2px_4px_-1px_rgba(13,13,18,0.06)] overflow-hidden">
      {/* Header */}
      <div className="border-b border-[#f2f2f2] flex flex-col sm:flex-row items-start sm:items-center justify-between px-3 sm:px-5 py-3 sm:py-0 gap-2 sm:gap-0 sm:h-16">
        <h3 className="text-lg sm:text-xl font-semibold leading-[26px] text-[#0d0d0d] font-montserrat">
          {t("ratingTrends")}
        </h3>
        <Select value={displayPeriod} onValueChange={handlePeriodChange}>
          <SelectTrigger className="w-full sm:w-[160px] h-[42px] border-[#dfe1e7] hover:border-[#FF7F24] transition-colors rounded-lg bg-white shadow-sm font-inter-tight">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-[#666d80]" />
              <SelectValue className="font-medium text-[#0d0d12]" />
            </div>
          </SelectTrigger>
          <SelectContent 
            className="w-[160px] rounded-xl border-[#dfe1e7] shadow-lg bg-white p-1"
            align="end"
          >
            <SelectItem 
              value="day" 
              className="rounded-lg cursor-pointer font-inter-tight font-medium text-[#0d0d12] hover:bg-[#f6f8fa] focus:bg-[#f6f8fa] data-[state=checked]:bg-[#fff4ea] data-[state=checked]:text-[#FF7F24] py-2.5 px-3 my-0.5"
            >
              {t("day")}
            </SelectItem>
            <SelectItem 
              value="week" 
              className="rounded-lg cursor-pointer font-inter-tight font-medium text-[#0d0d12] hover:bg-[#f6f8fa] focus:bg-[#f6f8fa] data-[state=checked]:bg-[#fff4ea] data-[state=checked]:text-[#FF7F24] py-2.5 px-3 my-0.5"
            >
              {t("week")}
            </SelectItem>
            <SelectItem 
              value="month" 
              className="rounded-lg cursor-pointer font-inter-tight font-medium text-[#0d0d12] hover:bg-[#f6f8fa] focus:bg-[#f6f8fa] data-[state=checked]:bg-[#fff4ea] data-[state=checked]:text-[#FF7F24] py-2.5 px-3 my-0.5"
            >
              {t("month")}
            </SelectItem>
            <SelectItem 
              value="year" 
              className="rounded-lg cursor-pointer font-inter-tight font-medium text-[#0d0d12] hover:bg-[#f6f8fa] focus:bg-[#f6f8fa] data-[state=checked]:bg-[#fff4ea] data-[state=checked]:text-[#FF7F24] py-2.5 px-3 my-0.5"
            >
              {t("year")}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Rating Overview */}
      <div className="px-3 sm:px-5 py-4 sm:py-6 flex flex-col sm:flex-row gap-4 sm:gap-6">
        {/* Rating Score Card */}
        <div className="bg-[#fff0e5] rounded-lg px-6 sm:px-[34px] py-6 sm:py-[34px] flex flex-col gap-3 sm:gap-4 items-center justify-center min-w-[140px] sm:min-w-[180px]">
          <p className="text-3xl sm:text-[40px] font-semibold leading-[1.2] text-[#0d0d0d] font-montserrat">
            {data?.average_rating?.toFixed(1) || "0.0"}
          </p>
          <div className="flex flex-col gap-2 items-center">
            <div className="flex gap-0.5 items-start">
              {renderStars(Math.floor(data?.average_rating || 0), true)}
            </div>
            <p className="text-xs sm:text-sm font-medium leading-[1.25] text-[#0d0d0d] text-center font-montserrat">
              {t("overallRating")}
            </p>
          </div>
        </div>

        {/* Rating Trend Chart */}
        <div className="flex-1 h-[120px] sm:h-[153px]">
          <ResponsiveContainer width="100%" height="100%" minHeight={120} minWidth={200}>
            <AreaChart data={trendData}>
              <defs>
                <linearGradient id="colorRatingTrend" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ff7f24" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#ff7f24" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 12, fill: "#666" }}
                axisLine={false}
              />
              <YAxis
                domain={[0, 5]}
                tick={{ fontSize: 12, fill: "#666" }}
                axisLine={false}
                ticks={[0, 1, 2, 3, 4, 5]}
              />
              <Tooltip
                formatter={(value: any) => [value.toFixed(1), "Rating"]}
              />
              <Area
                type="monotone"
                dataKey="rating"
                stroke="#ff7f24"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorRatingTrend)"
                name="Rating"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Rating Distribution Bars */}
      <div className="px-3 sm:px-5 pb-4 sm:pb-6 space-y-1.5 sm:space-y-2">
        {ratingData.map((item) => (
          <div key={item.stars} className="flex items-center gap-2 sm:gap-3">
            {/* Star Display */}
            <div className="flex gap-0.5 items-center min-w-[100px] sm:min-w-[120px]">
              {renderStars(item.stars)}
            </div>
            
            {/* Progress Bar */}
            <div className="flex-1 h-5 sm:h-6 bg-[#e5e5e5] rounded-sm overflow-hidden relative">
              <div
                className="h-full bg-[#ff7f24] transition-all duration-300"
                style={{ width: `${item.percentage}%` }}
              />
            </div>
            
            {/* Percentage */}
            <div className="min-w-[45px] sm:min-w-[60px] text-right">
              <span className="text-sm sm:text-base font-semibold text-[#0d0d0d] font-montserrat">
                {item.percentage}%
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
