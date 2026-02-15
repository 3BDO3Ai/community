"use client";

import { cn } from "@/lib/utils";
import { LucideIcon, TrendingUp } from "lucide-react";

interface StatCardProps {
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

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  className,
}: StatCardProps) {
  return (
    <div
      className={cn(
        "bg-white border border-gray-100 rounded-xl shadow-sm p-4 flex flex-col gap-4",
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
          <Icon className="w-5 h-5 text-white" />
        </div>
        <div>
          <p className="text-xl font-semibold text-gray-900">{value}</p>
          <p className="text-sm text-gray-500 tracking-tight">{title}</p>
        </div>
      </div>

      {/* Divider */}
      <div className="h-px bg-gray-100" />

      {/* Footer */}
      <div className="flex items-center gap-1.5">
        {trend ? (
          <>
            <TrendingUp
              className={cn(
                "w-5 h-5",
                trend.isPositive ? "text-green-600" : "text-red-500"
              )}
            />
            <span
              className={cn(
                "text-sm",
                trend.isPositive ? "text-green-600" : "text-red-500"
              )}
            >
              {trend.value}
            </span>
          </>
        ) : subtitle ? (
          <span className="text-sm text-gray-500">{subtitle}</span>
        ) : null}
      </div>
    </div>
  );
}
