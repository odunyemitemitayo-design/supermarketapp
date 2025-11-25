import React from 'react';
import { Category } from '../types';
import { CATEGORIES } from '../constants';

interface CategoryFilterProps {
  selectedCategory: Category;
  onSelectCategory: (category: Category) => void;
}

export const CategoryFilter: React.FC<CategoryFilterProps> = ({ selectedCategory, onSelectCategory }) => {
  return (
    <div className="flex space-x-2 overflow-x-auto pb-2 scrollbar-hide">
      {CATEGORIES.map((cat) => (
        <button
          key={cat}
          onClick={() => onSelectCategory(cat)}
          className={`
            px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-200
            ${selectedCategory === cat 
              ? 'bg-primary-600 text-white shadow-md shadow-primary-500/30' 
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'}
          `}
        >
          {cat}
        </button>
      ))}
    </div>
  );
};