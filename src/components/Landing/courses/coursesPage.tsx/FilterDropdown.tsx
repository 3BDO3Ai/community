
"use client"

import React, { useState } from "react"
import {
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  Clock,
  DollarSign,
} from "lucide-react"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import { Slider } from "@/components/ui/slider"
import { Button } from "@/components/ui/button"

import { FilterState } from "@/types/coursesPageInterfaces"
import Histogram from "@/components/ui/Histogram"
const priceData = [10, 20, 45, 30, 60, 80, 65, 40, 55, 70, 50, 40, 35, 60, 40, 20, 40, 30];
const DURATION_OPTIONS = [
  { label: "All durations", value: null },
  { label: "1–7 days", value: [1, 7] },
  { label: "1–4 weeks", value: [7, 28] },
  { label: "1–3 months", value: [30, 90] },
  { label: "3–6 months", value: [90, 180] },
] as const

interface FilterDropdownProps {
  filters: FilterState
  onFiltersChange: (filters: FilterState) => void
}

const FilterDropdown: React.FC<FilterDropdownProps> = ({
  filters,
  onFiltersChange,
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const [expanded, setExpanded] = useState<"price" | "duration" | null>(null)

  const [localPrice, setLocalPrice] = useState<[number, number]>(
    filters.priceRange ?? [20, 500]
  )

  const [localDuration, setLocalDuration] = useState<[number, number] | null>(
    filters.durationRange
  )

  const hasActiveFilters = !!filters.priceRange || !!filters.durationRange

  const applyFilters = () => {
    onFiltersChange({
      priceRange: localPrice,
      durationRange: localDuration,
    })
    setIsOpen(false)
  }

  const resetFilters = () => {
    setLocalPrice([20, 500])
    setLocalDuration(null)
    onFiltersChange({ priceRange: null, durationRange: null })
    setExpanded(null)
  }

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <button className="filterBtn flex items-center gap-2 px-4 py-2 text-sm">
          <SlidersHorizontal className="w-4 h-4" />
          Filters
          {hasActiveFilters && (
            <span className="w-2 h-2 rounded-full bg-primary" />
          )}
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="start"
        className="w-72 p-4 bg-white z-50"
        style={{
          borderRadius: "20px",
          border: "0.5px solid rgba(0,0,0,0.05)",
          boxShadow: "2px 6px 18px rgba(0,0,0,0.10)",
        }}
      >
        {/* ================= PRICE ================= */}
        <div className="border-b border-gray-100">
          <button
            onClick={() =>
              setExpanded(expanded === "price" ? null : "price")
            }
            className="w-full flex items-center justify-between py-3 text-gray-500"
          >
            <div className="flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium">Price</span>
            </div>
            {expanded === "price" ? <ChevronUp /> : <ChevronDown />}
          </button>

          {expanded === "price" && (
           <div className="pb-4 space-y-4 animate-fade-in pt-2">
    <p className="text-xs text-muted-foreground">Select Price Range</p>

    <div className="relative pt-6 px-1">
      {/* 1. The Visual Bars */}
      <Histogram 
        data={priceData} 
        range={localPrice} 
        min={20} 
        max={500} 
      />

      {/* 2. The Slider positioned over the bars */}
      <Slider
        value={localPrice}
        onValueChange={(v) => setLocalPrice(v as [number, number])}
        min={20}
        max={500}
        step={10}
        className="relative z-10 top-2.5"
      />
    </div>

    <div className="flex gap-3 mt-6">
      <PriceBox label="Minimum" value={localPrice[0]} />
      <PriceBox label="Maximum" value={localPrice[1]} />
    </div>
  </div>
          )}
        </div>

        {/* ================= DURATION ================= */}
        <div className="border-b  border-gray-100">
          <button
            onClick={() =>
              setExpanded(expanded === "duration" ? null : "duration")
            }
            className="w-full flex items-center justify-between py-3 text-gray-500"
          >
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium">Duration</span>
            </div>
            {expanded === "duration" ? <ChevronUp /> : <ChevronDown />}
          </button>

          {expanded === "duration" && (
            <div className="pb-4 space-y-3 animate-fade-in">
              {DURATION_OPTIONS.map((opt) => {
                const isChecked =
                  JSON.stringify(opt.value) ===
                  JSON.stringify(localDuration)

                return (
                  <label
                    key={opt.label}
                    className="flex items-center gap-3 cursor-pointer text-sm"
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => setLocalDuration(opt.value as [number, number] | null)}
                      className="accent-primary w-4 h-4"
                    />
                    {opt.label}
                  </label>
                )
              })}
            </div>
          )}
        </div>

        {/* ================= ACTIONS ================= */}
        <div className="flex gap-2 pt-3">
          <Button variant="outline" size="sm" onClick={resetFilters} className="flex-1 border-primary text-primary">
            Reset
          </Button>
          <Button size="sm" onClick={applyFilters} className="flex-1">
            Apply
          </Button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default FilterDropdown

const PriceBox = ({ label, value }: { label: string; value: number }) => (
  <div className="flex-1">
    <p className="text-[10px] text-muted-foreground mb-1">{label}</p>
    <div className="px-3 py-2 rounded-lg border border-gray-200 bg-muted/40 text-sm">
      $ {value}
    </div>
  </div>
)
