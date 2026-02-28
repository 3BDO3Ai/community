"use client";

import { LucideIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface StatCardProps {
  icon: LucideIcon;
  value: number | string;
  label: string;
  iconBgColor?: string;
  iconColor?: string;
  isLoading?: boolean;
}

export default function StatCard({
  icon: Icon,
  value,
  label,
  iconBgColor = "#fff0e5",
  iconColor = "#ff7f24",
  isLoading = false,
}: StatCardProps) {
  return (
    <div className="bg-white rounded-xl border border-[#e6e6e6] p-4 flex items-center gap-4 min-w-0">
      <div
        className="size-[50px] rounded-full flex items-center justify-center shrink-0"
        style={{ backgroundColor: iconBgColor }}
      >
        <Icon className="size-6" style={{ color: iconColor }} />
      </div>
      <div className="min-w-0">
        {isLoading ? (
          <Skeleton className="h-9 w-14 rounded-md" />
        ) : (
          <p className="font-montserrat font-semibold text-2xl text-[#0d0d0d] leading-[1.5]">
            {value}
          </p>
        )}
        <p className="font-montserrat text-sm text-[#666] leading-[1.25] truncate">
          {label}
        </p>
      </div>
    </div>
  );
}
