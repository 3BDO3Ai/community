"use client"

import * as React from "react"
import Image from "next/image"
import { cn } from "@/lib/utils"

type StarEarnedBadgeProps = {
  stars: number
  className?: string
}

function StarIcon() {
  return (
    <Image src="/icons/achievements/Star.svg" alt="Star" width={30} height={30} aria-hidden="true" />
  )
}

export default function StarEarnedBadge({ stars, className }: StarEarnedBadgeProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center justify-center rounded-full bg-[rgba(255,229,42,0.15)] px-5 py-2",
        className
      )}
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center gap-[14px]">
        <StarIcon />
        <p className="font-montserrat text-[20px] font-medium leading-none text-black whitespace-nowrap">
          {stars} Stars
        </p>
      </div>
    </div>
  )
}
