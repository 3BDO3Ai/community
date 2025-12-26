import React, { useState } from 'react';
import { SlidersHorizontal, ChevronDown, ChevronUp, Clock, DollarSign } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';

export interface FilterState {
  priceRange: [number, number] | null;
  durationRange: [number, number] | null;
}

interface FilterDropdownProps {
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
}

const FilterDropdown: React.FC<FilterDropdownProps> = ({
  filters,
  onFiltersChange,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [expandedFilter, setExpandedFilter] = useState<'price' | 'duration' | null>(null);
  const [localPriceRange, setLocalPriceRange] = useState<[number, number]>(filters.priceRange || [0, 500]);
  const [localDurationRange, setLocalDurationRange] = useState<[number, number]>(filters.durationRange || [0, 100]);

  const hasActiveFilters = filters.priceRange !== null || filters.durationRange !== null;

  const handleApply = () => {
    onFiltersChange({
      priceRange: expandedFilter === 'price' || filters.priceRange ? localPriceRange : null,
      durationRange: expandedFilter === 'duration' || filters.durationRange ? localDurationRange : null,
    });
    setIsOpen(false);
  };

  const handleReset = () => {
    setLocalPriceRange([0, 500]);
    setLocalDurationRange([0, 100]);
    onFiltersChange({ priceRange: null, durationRange: null });
    setExpandedFilter(null);
  };

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <button
          className={`
            flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium
            transition-all duration-200 border
            ${hasActiveFilters
              ? 'bg-primary/10 text-primary border-primary/50'
              : 'bg-card text-foreground border-border hover:border-primary/50'
            }
          `}
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span>Filters</span>
          {hasActiveFilters && (
            <span className="w-2 h-2 rounded-full bg-primary" />
          )}
        </button>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent 
        align="start" 
        className="w-64 p-4 bg-white  shadow-lg z-50"
      >
        {/* Price Filter */}
        <div className="border-b border-gray-200">
          <button
            onClick={() => setExpandedFilter(expandedFilter === 'price' ? null : 'price')}
            className="w-full flex items-center justify-between px-4 py-3 hover:bg-muted/30 transition-colors"
          >
            <div className="flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium text-foreground">Price</span>
            </div>
            {expandedFilter === 'price' ? (
              <ChevronUp className="w-4 h-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="w-4 h-4 text-muted-foreground" />
            )}
          </button>
          
          {expandedFilter === 'price' && (
            <div className="px-4 pb-4 space-y-4 animate-fade-in">
              <p className="text-xs text-muted-foreground">Select Price Range</p>
              <Slider
                value={localPriceRange}
                onValueChange={(value) => setLocalPriceRange(value as [number, number])}
                min={0}
                max={500}
                step={10}
                className="w-full"
              />
              <div className="flex items-center justify-between gap-3">
                <div className="flex-1">
                  <label className="text-xs text-muted-foreground mb-1 block">Minimum</label>
                  <div className="px-3 py-2 bg-muted/50 rounded-lg text-sm text-foreground border border-border">
                    $ {localPriceRange[0]}
                  </div>
                </div>
                <div className="flex-1">
                  <label className="text-xs text-muted-foreground mb-1 block">Maximum</label>
                  <div className="px-3 py-2 bg-muted/50 rounded-lg text-sm text-foreground border border-border">
                    $ {localPriceRange[1]}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Duration Filter */}
        <div className="border-b border-gray-200">
          <button
            onClick={() => setExpandedFilter(expandedFilter === 'duration' ? null : 'duration')}
            className="w-full flex items-center justify-between px-4 py-3 hover:bg-muted/30 transition-colors"
          >
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium text-foreground">Duration</span>
            </div>
            {expandedFilter === 'duration' ? (
              <ChevronUp className="w-4 h-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="w-4 h-4 text-muted-foreground" />
            )}
          </button>
          
          {expandedFilter === 'duration' && (
            <div className="px-4 pb-4 space-y-4 animate-fade-in">
              <p className="text-xs text-muted-foreground">Select Duration Range (hours)</p>
              <Slider
                value={localDurationRange}
                onValueChange={(value) => setLocalDurationRange(value as [number, number])}
                min={0}
                max={100}
                step={5}
                className="w-full"
              />
              <div className="flex items-center justify-between gap-3">
                <div className="flex-1">
                  <label className="text-xs text-muted-foreground mb-1 block">Minimum</label>
                  <div className="px-3 py-2 bg-muted/50 rounded-lg text-sm text-foreground border border-border">
                    {localDurationRange[0]} h
                  </div>
                </div>
                <div className="flex-1">
                  <label className="text-xs text-muted-foreground mb-1 block">Maximum</label>
                  <div className="px-3 py-2 bg-muted/50 rounded-lg text-sm text-foreground border border-border">
                    {localDurationRange[1]} h
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 p-3">
          <Button
            variant="outline"
            size="sm"
            onClick={handleReset}
            className="flex-1 text-xs"
          >
            Reset
          </Button>
          <Button
            size="sm"
            onClick={handleApply}
            className="flex-1 text-xs bg-primary text-primary-foreground"
          >
            Apply
          </Button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default FilterDropdown;
