'use client'

import { FilterSection } from './FilterSection'

interface Props {
  uniqueRates: number[]
  selectedRates: number[]
  showAllRates: boolean
  onRateToggle: (rate: number) => void
  onToggleShowAllRates: () => void
   isMobile?: boolean;
}

export default function RatingFilter({
  uniqueRates,
  selectedRates,
  showAllRates,
  onRateToggle,
  onToggleShowAllRates,
}: Props) {
  const rates = uniqueRates.filter((r) => r > 0)
  const visible = showAllRates ? rates : rates.slice(0, 5)

  return (
    <FilterSection
      title="Rating"
      showToggle={rates.length > 5}
      expanded={showAllRates}
      onToggle={onToggleShowAllRates}
    >
      {visible.map((rate) => (
        <label key={rate} className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={selectedRates.includes(rate)}
            onChange={() => onRateToggle(rate)}
            className="accent-black"
          />
          <Stars rate={rate} />
        </label>
      ))}
    </FilterSection>
  )
}
function Stars({ rate }: { rate: number }) {
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: Math.floor(rate) }).map((_, i) => (
        <span key={i}>⭐</span>
      ))}
      <span className="text-sm text-gray-600">({rate})</span>
    </div>
  )
}
