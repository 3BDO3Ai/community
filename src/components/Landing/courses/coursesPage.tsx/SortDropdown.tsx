"use client"

import React from "react"
import { ArrowUpDown } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export type SortOptionValue =
  | "popular"
  | "rating"
  | "newest"
  | "price_low"

interface SortOptionItem {
  id: SortOptionValue
  label: string
}

const sortOptions: SortOptionItem[] = [
  { id: "popular", label: "Most Popular" },
  { id: "rating", label: "Highest Rated" },
  { id: "newest", label: "Newest" },
  { id: "price_low", label: "Low Price" },
]

interface SortDropdownProps {
  value: SortOptionValue
  onChange: (value: SortOptionValue) => void
}

const SortDropdown: React.FC<SortDropdownProps> = ({
  value,
  onChange,
}) => {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="filterBtn flex items-center gap-2 px-4 py-2 text-sm font-medium">
          <ArrowUpDown className="w-4 h-4" />
          Sort By
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="w-56 p-2 bg-white z-50"
        style={{
          borderRadius: "20px",
          border: "0.5px solid rgba(0,0,0,0.05)",
          boxShadow: "2px 6px 18px rgba(0,0,0,0.10)",
        }}
      >
        <div className="px-3 mb-4 ">
          <span className="text-xs font-medium text-muted-foreground">
            Sort By
          </span>
        </div>

        <div className=" space-y-1">
          {sortOptions.map((option) => {
            const isSelected = value === option.id

            return (
              <button
                key={option.id}
                onClick={() => onChange(option.id)}
                className={`
                  w-full flex items-center gap-2
                  px-3 py-2 rounded-md text-sm
                  transition-colors
                  ${isSelected ? "bg-muted/40" : "hover:bg-muted/30"}
                `}
              >
                   {/* Radio Indicator */}
                <span
                  className={`
                    w-4 h-4 rounded-full border
                    flex items-center justify-center
                    ${
                      isSelected
                        ? "border-primary"
                        : "border-muted-foreground/40"
                    }
                  `}
                >
                  {isSelected && (
                    <span className="w-2 h-2 rounded-full bg-primary" />
                  )}
                </span>
                <span className="text-foreground">
                  {option.label}
                </span>

             
              </button>
            )
          })}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default SortDropdown
