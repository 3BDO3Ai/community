"use client";

import { cn } from "@/lib/utils";
import { LucideIcon, TrendingUp } from "lucide-react";

interface DashboardStatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  className?: string;
}

export function DashboardStatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  className,
}: DashboardStatCardProps) {
  return (
    <div
      className={cn(
        "bg-white border border-[#f5f5f5] rounded-lg md:rounded-xl shadow-[0px_2px_4px_0px_rgba(13,13,18,0.06)] p-3 sm:p-4 md:p-5 flex flex-col gap-3 sm:gap-4 flex-1 min-h-max",
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center gap-2 sm:gap-3 md:gap-4">
        <div className="w-7 h-7 sm:w-9 sm:h-9 md:w-10 md:h-10 rounded-md md:rounded-lg bg-[#ff7f24] border border-white flex items-center justify-center p-1">
          <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 md:w-5 md:h-5 text-white" />
        </div>
        <div className="flex flex-col gap-0 flex-1">
          <p className="text-base sm:text-lg md:text-xl font-semibold leading-tight text-[#0d0d0d]" style={{ fontFamily: 'Inter, sans-serif' }}>
            {value}
          </p>
          <p className="text-xs sm:text-xs md:text-sm font-normal leading-tight text-[#999] tracking-[-0.28px]" style={{ fontFamily: 'Montserrat, sans-serif' }}>
            {title}
          </p>
        </div>
      </div>

      {/* Divider */}
      <div className="h-px border-b border-[#f5f5f5]" />

      {/* Footer */}
      <div className="flex items-center gap-1.5">
        {trend ? (
          <>
            <TrendingUp
              className={cn(
                "w-3.5 h-3.5 sm:w-4 sm:h-4 md:w-5 md:h-5 flex-shrink-0",
                trend.isPositive ? "text-[#1a8924]" : "text-red-500"
              )}
            />
            <p
              className={cn(
                "text-xs sm:text-xs md:text-sm font-normal leading-tight tracking-[-0.28px] truncate",
                trend.isPositive ? "text-[#1a8924]" : "text-red-500"
              )}
              style={{ fontFamily: 'Montserrat, sans-serif' }}
            >
              {trend.value}
            </p>
          </>
        ) : subtitle ? (
          <p className="text-xs sm:text-xs md:text-sm font-normal leading-tight text-[#999] tracking-[-0.28px] truncate" style={{ fontFamily: 'Montserrat, sans-serif' }}>
            {subtitle}
          </p>
        ) : null}
      </div>
    </div>
  );
}
