"use client";

import { cn } from "@/lib/utils";
import { Star } from "lucide-react";

interface RatingDistribution {
  stars: number;
  percentage: number;
}

interface OverallRatingCardProps {
  averageRating: number;
  ratingDistribution: RatingDistribution[];
  title?: string;
  className?: string;
}


export function OverallRatingCard({
  averageRating,
  ratingDistribution,
  title = "Dash board",
  className,
}: OverallRatingCardProps) {
  return (
    <div
      className={cn(
        "bg-white flex-1 flex flex-col gap-3 items-center justify-center p-4",
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between w-full">
        <h3 className="text-xl font-semibold text-gray-800">{title}</h3>
        <button className="px-5 py-3 border border-gray-800 rounded-md text-sm font-medium text-gray-800 hover:bg-gray-50 transition-colors">
          View All
        </button>
      </div>

      {/* Rating Overview */}
      <div className="flex items-end gap-6 w-full">
        {/* Total Rating */}
        <div className="bg-[#fff0e5] rounded-lg py-8 flex flex-col items-center justify-center gap-4 w-[180px]">
          <span className="text-4xl font-semibold text-gray-900">
            {averageRating.toFixed(1)}
          </span>
          <div className="flex flex-col items-center gap-2">
            <div className="flex gap-0.5">
              {[1, 2, 3, 4, 5].map((star) => {
                const filled = star <= Math.floor(averageRating);
                const partial =
                  !filled &&
                  star === Math.ceil(averageRating) &&
                  averageRating % 1 !== 0;
                return (
                  <Star
                    key={star}
                    className={cn(
                      "w-6 h-6",
                      filled
                        ? "fill-primary text-primary"
                        : partial
                          ? "fill-primary/50 text-primary"
                          : "fill-gray-200 text-gray-200"
                    )}
                  />
                );
              })}
            </div>
            <span className="text-sm font-medium text-gray-900">
              Overall Rating
            </span>
          </div>
        </div>

        {/* Mini Chart Placeholder */}
        <div className="flex-1 flex items-end h-[120px] gap-1">
          {[40, 65, 85, 55, 70].map((h, i) => (
            <div
              key={i}
              className="flex-1 bg-gradient-to-t from-primary/20 to-primary rounded-t"
              style={{ height: `${h}%` }}
            />
          ))}
        </div>
      </div>

      {/* Divider */}
      <div className="w-full h-px bg-gray-100" />

      {/* Rating Distribution */}
      <div className="flex flex-col gap-3 w-full">
        {ratingDistribution.map((item) => (
          <div
            key={item.stars}
            className="flex items-center justify-between w-full"
          >
            <div className="flex items-center gap-1.5">
              <div className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={cn(
                      "w-6 h-6",
                      star <= item.stars
                        ? "fill-primary text-primary"
                        : "fill-gray-200 text-gray-200"
                    )}
                  />
                ))}
              </div>
              <span className="text-sm font-medium text-gray-600 w-12">
                {item.stars} Star
              </span>
            </div>

            <div className="flex items-center gap-3">
              {/* Progress Bar */}
              <div className="relative w-[280px] h-2">
                <div className="absolute inset-0 bg-gray-200 rounded-full" />
                <div
                  className="absolute top-0 left-0 h-full bg-primary rounded-full transition-all duration-500"
                  style={{ width: `${item.percentage}%` }}
                />
              </div>
              <span className="text-sm font-medium text-gray-900 w-9 text-right">
                {item.percentage}%
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
