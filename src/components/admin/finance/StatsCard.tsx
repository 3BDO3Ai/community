import React from "react";
import { Card } from "@/components/ui/Card";

interface StatsCardProps {
  icon: React.ReactNode;
  title: string;
  value: string;
  iconBgColor?: string;
}

export function StatsCard({ icon, title, value, iconBgColor = "#fff0e5" }: StatsCardProps) {
  return (
    <Card className="bg-white p-3 sm:p-4 flex items-center gap-2 sm:gap-3 border-none rounded-lg">
      <div 
        className="flex items-center justify-center rounded-[7.467px] p-[10px] sm:p-[13.067px] w-[42px] h-[42px] sm:w-[50.133px] sm:h-[50.133px] flex-shrink-0" 
        style={{ backgroundColor: iconBgColor }}
      >
        {icon}
      </div>
      <div className="flex flex-col gap-[4px] sm:gap-[6px]">
        <p 
          className="font-medium leading-[1.5] text-[#0d0d0d] text-base sm:text-lg" 
          style={{ fontFamily: 'Montserrat, sans-serif' }}
        >
          {value}
        </p>
        <p 
          className="font-normal leading-[1.25] text-[#666] tracking-[-0.28px] text-xs sm:text-sm" 
          style={{ fontFamily: 'Montserrat, sans-serif' }}
        >
          {title}
        </p>
      </div>
    </Card>
  );
}
