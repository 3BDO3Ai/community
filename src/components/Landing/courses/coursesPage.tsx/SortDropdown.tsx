import React from 'react';
import { ArrowUpDown, Check } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export type SortOptionValue = 'popular' | 'rating' | 'newest' | 'price_low';

interface SortOptionItem {
  id: SortOptionValue;
  label: string;
}

const sortOptions: SortOptionItem[] = [
  { id: 'popular', label: 'Most Popular' },
  { id: 'rating', label: 'Highest Rated' },
  { id: 'newest', label: 'Newest' },
  { id: 'price_low', label: 'Low Price' },
];

interface SortDropdownProps {
  value: SortOptionValue;
  onChange: (value: SortOptionValue) => void;
}

const SortDropdown: React.FC<SortDropdownProps> = ({ value, onChange }) => {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium
            transition-all duration-200 border bg-white text-foreground border-gray-200 
            hover:border-primary/50"
        >
          <ArrowUpDown className="w-4 h-4" />
          <span>Sort By</span>
        </button>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent 
        align="end" 
        className="w-48 bg-white border-border shadow-lg z-50"
      >
        <div className="p-2 border-b border-gray-200">
          <span className="text-xs font-medium text-muted-foreground">Sort By</span>
        </div>
        {sortOptions.map((option) => (
          <DropdownMenuItem
            key={option.id}
            onClick={() => onChange(option.id)}
            className="flex items-center justify-between cursor-pointer hover:bg-muted/50"
          >
            <span className="text-sm text-foreground">{option.label}</span>
            {value === option.id && (
              <Check className="w-4 h-4 text-primary" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default SortDropdown;
