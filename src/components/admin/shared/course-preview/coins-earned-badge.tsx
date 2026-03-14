"use client"

import * as React from "react"
import Image from "next/image"
import { cn } from "@/lib/utils"

type CoinsEarnedBadgeProps = {
  coins: number
  className?: string
}

function CoinIcon() {
  return (
    <Image src="/icons/achievements/point.svg" alt="Coin" width={30} height={30} aria-hidden="true" />
  )
}

export default function CoinsEarnedBadge({ coins, className }: CoinsEarnedBadgeProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center justify-center rounded-full bg-[rgba(0,39,178,0.08)] px-5 py-2",
        className
      )}
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center gap-[14px]">
        <CoinIcon />
        <p className="font-montserrat text-[20px] font-medium leading-none text-black whitespace-nowrap">
          {coins} Coins
        </p>
      </div>
    </div>
  )
}
