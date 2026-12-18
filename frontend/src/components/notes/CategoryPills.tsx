import React from 'react';
import type { Category } from '../../types/note';

interface CategoryPillsProps {
  categories: Category[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
}

export const CategoryPills: React.FC<CategoryPillsProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
}) => {
  return (
    <div className="category-filter-pills" id="categoryFilterContainer">
      <button
        className={`cat-pill-btn ${selectedCategory === 'All' ? 'active' : ''}`}
        onClick={() => onSelectCategory('All')}
      >
        All
      </button>

      {categories.map((cat) => (
        <button
          key={cat.id}
          className={`cat-pill-btn ${selectedCategory === cat.name ? 'active' : ''}`}
          onClick={() => onSelectCategory(cat.name)}
        >
          {cat.name}
        </button>
      ))}
    </div>
  );
};
