import React from 'react';
import { Zap, Settings, Building2, HardHat } from 'lucide-react';

export interface Category {
  id: string;
  name: string;
  icon: React.ReactNode;
  subcategories?: string[];
}

export const categories: Category[] = [
  { 
    id: 'electrical', 
    name: 'Electrical', 
    icon: <Zap className="w-4 h-4" />,
    subcategories: ['Design', 'Supervision', 'Installation', 'Maintenance']
  },
  { 
    id: 'mechanical', 
    name: 'Mechanical', 
    icon: <Settings className="w-4 h-4" />,
    subcategories: ['HVAC', 'Plumbing', 'Fire Protection']
  },
  { 
    id: 'architectural', 
    name: 'Architectural', 
    icon: <Building2 className="w-4 h-4" />,
    subcategories: ['Interior', 'Exterior', 'Landscape']
  },
  { 
    id: 'construction', 
    name: 'Construction', 
    icon: <HardHat className="w-4 h-4" />,
    subcategories: ['Site Management', 'Safety', 'Materials']
  },
];

interface CategoryFilterProps {
  selectedCategory: string | null;
  selectedSubcategory: string | null;
  onCategoryChange: (categoryId: string | null) => void;
  onSubcategoryChange: (subcategory: string | null) => void;
}

const CategoryFilter: React.FC<CategoryFilterProps> = ({
  selectedCategory,
  selectedSubcategory,
  onCategoryChange,
  onSubcategoryChange,
}) => {
  const activeCategory = categories.find(c => c.id === selectedCategory);

  return (
    <div className="space-y-3">
      {/* Main Categories */}
      <div className="flex flex-wrap items-center gap-2">
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => {
              if (selectedCategory === category.id) {
                onCategoryChange(null);
                onSubcategoryChange(null);
              } else {
                onCategoryChange(category.id);
                onSubcategoryChange(null);
              }
            }}
            className={`
              flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium
              transition-all duration-200 border
              ${selectedCategory === category.id
                ? 'bg-primary text-primary-foreground border-primary shadow-md'
                : 'bg-card text-gray-900 border-gray-200 hover:border-primary/50 hover:bg-muted/50'
              }
            `}
          >
            {category.icon}
            <span>{category.name}</span>
          </button>
        ))}
      </div>

      {/* Subcategories - Only show when a category is selected */}
      {activeCategory && activeCategory.subcategories && (
        <div className="flex flex-wrap items-center gap-2 pl-2 animate-fade-in">
          {activeCategory.subcategories.map((sub) => (
            <button
              key={sub}
              onClick={() => {
                if (selectedSubcategory === sub) {
                  onSubcategoryChange(null);
                } else {
                  onSubcategoryChange(sub);
                }
              }}
              className={`
                flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium
                transition-all duration-200 border
                ${selectedSubcategory === sub
                  ? 'bg-primary/20 text-primary border-primary/50'
                  : 'bg-muted/30 text-gray-800 border-gray-200 hover:border-primary/30'
                }
              `}
            >
              <span>{sub}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default CategoryFilter;
