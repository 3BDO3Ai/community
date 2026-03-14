"use client";

import Image from "next/image";

interface StudentStatsDisplayProps {
  stars: number;
  points: number;
  dollarValue: number;
}

function StatItem({
  iconSrc,
  iconAlt,
  iconSize,
  value,
  label,
}: {
  iconSrc: string;
  iconAlt: string;
  iconSize: number;
  value: string;
  label: string;
}) {
  return (
    <div className="flex w-[92px] flex-col items-center gap-2 shrink-0 text-center">
      <div className="flex h-[46px] w-full items-center justify-center">
        <Image src={iconSrc} alt={iconAlt} width={iconSize} height={iconSize} className="object-contain" />
      </div>
      <div className="flex flex-col items-center gap-1 leading-none">
        <p className="font-montserrat text-base font-bold text-[#0027b2] leading-6">{value}</p>
        <p className="font-montserrat text-sm font-normal text-[#999] leading-5 whitespace-nowrap">{label}</p>
      </div>
    </div>
  );
}

export default function StudentStatsDisplay({ stars, points, dollarValue }: StudentStatsDisplayProps) {
  return (
    <div className="flex items-start justify-end gap-6">
      <StatItem
        iconSrc="/icons/achievements/Star.svg"
        iconAlt="Stars"
        iconSize={44}
        value={String(stars)}
        label="Stars"
      />
      <StatItem
        iconSrc="/icons/achievements/point.svg"
        iconAlt="Points"
        iconSize={38}
        value={String(points)}
        label="Points"
      />
      <StatItem
        iconSrc="/icons/achievements/Dollar%20Value.svg"
        iconAlt="Dollar Value"
        iconSize={46}
        value={`$${dollarValue}`}
        label="Dollar Value"
      />
    </div>
  );
}
