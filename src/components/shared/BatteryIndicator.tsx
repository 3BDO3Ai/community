"use client";

import * as Progress from "@radix-ui/react-progress";
import { Zap } from "lucide-react";

interface BatteryIndicatorProps {
  percentage: number;
  size?: "sm" | "md";
}

const SIZES = {
  sm: { bodyW: 14, bodyH: 28, nubW: 8,  nubH: 4,  pad: 2, border: 1 },
  md: { bodyW: 22, bodyH: 44, nubW: 12, nubH: 5,  pad: 3, border: 2 },
};

/** Color transitions from red (0-30%) → orange (30-60%) → green (60-100%) */
function getBackgroundStyle(
  pct: number
): React.CSSProperties {
  // Red: 0° | Orange: 30° | Green: 120°
  // Map percentage to hue: 0-100% → 0° to 120° (red to green)
  const hue = (pct / 100) * 120;
  const saturation = 80;
  const lightness = pct < 30 ? 45 : pct < 60 ? 50 : 50;

  return {
    background: `linear-gradient(to top, hsl(${hue}, ${saturation}%, ${lightness}%), hsl(${Math.max(hue - 15, 0)}, ${saturation}%, ${lightness + 10}%))`,
  };
}

export default function BatteryIndicator({
  percentage,
  size = "md",
}: BatteryIndicatorProps) {
  const pct = Math.min(100, Math.max(0, Math.round(percentage)));
  const s = SIZES[size];

  return (
    <div
      className="flex flex-col items-center flex-shrink-0"
      style={{ gap: 0 }}
      title={`${pct}%`}
    >
      {/*  Terminal nub (top)  */}
      <div
        className="bg-slate-700 rounded-t-[2px] flex-shrink-0"
        style={{ width: s.nubW, height: s.nubH }}
      />

      {/*  Battery body  */}
      <div
        className="bg-slate-950 rounded-sm flex flex-col justify-end relative overflow-hidden"
        style={{
          width: s.bodyW,
          height: s.bodyH,
          borderWidth: s.border,
          borderColor: "rgb(30 41 59)",
          borderStyle: "solid",
          padding: s.pad,
        }}
      >
        {/* Radix Progress — provides role="progressbar" + aria semantics */}
        <Progress.Root
          value={pct}
          max={100}
          className="w-full overflow-hidden rounded-[1px] relative"
          style={{ height: "100%" }}
        >
          {/* Vertical fill — rises from bottom */}
          <div
            className="w-full rounded-[1px] transition-all duration-500 ease-in-out"
            style={{
              ...getBackgroundStyle(pct),
              height: `${pct}%`,
              minHeight: pct > 0 ? 2 : 0,
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
            }}
          />
        </Progress.Root>

        {/* Zap icon — centered, floats above fill */}
        <Zap
          className="absolute inset-0 m-auto pointer-events-none text-white/70 drop-shadow-sm"
          style={{
            width: s.bodyW * 0.6,
            height: s.bodyW * 0.6,
            zIndex: 10,
          }}
          strokeWidth={2.5}
        />

        {/* Luxury shine overlay */}
        <div
          className="absolute inset-x-0 top-0 pointer-events-none bg-white/[0.07]"
          style={{ height: "40%" }}
        />
      </div>
    </div>
  );
}
