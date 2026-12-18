import React from 'react';
import type { ActiveTab } from '../../types/note';

interface MobileBottomNavProps {
  activeTab: ActiveTab;
  favoriteCount: number;
  onTabChange: (tab: ActiveTab) => void;
  onOpenMore: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  favoriteCount,
  onTabChange,
  onOpenMore,
}) => {
  return (
    <nav className="mobile-bottom-nav">
      <a
        className={`mobile-nav-item ${activeTab === 'home' ? 'active' : ''}`}
        id="mobile-nav-home"
        onClick={() => onTabChange('home')}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
          <polyline points="9 22 9 12 15 12 15 22"></polyline>
        </svg>
        <span className="nav-text">Home</span>
      </a>

      <a
        className={`mobile-nav-item ${activeTab === 'all' ? 'active' : ''}`}
        id="mobile-nav-all"
        onClick={() => onTabChange('all')}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
          <polyline points="14 2 14 8 20 8"></polyline>
          <line x1="16" y1="13" x2="8" y2="13"></line>
          <line x1="16" y1="17" x2="8" y2="17"></line>
        </svg>
        <span className="nav-text">All Notes</span>
      </a>

      <a
        className={`mobile-nav-item ${activeTab === 'favorites' ? 'active' : ''}`}
        id="mobile-nav-favorites"
        onClick={() => onTabChange('favorites')}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
        </svg>
        <span className="nav-text">Favorites</span>
        {favoriteCount > 0 && (
          <span className="mobile-nav-badge" id="mobile-count-fav">
            {favoriteCount}
          </span>
        )}
      </a>

      <a
        className={`mobile-nav-item ${activeTab === 'categories' ? 'active' : ''}`}
        id="mobile-nav-categories"
        onClick={() => onTabChange('categories')}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="3" width="7" height="7"></rect>
          <rect x="14" y="3" width="7" height="7"></rect>
          <rect x="14" y="14" width="7" height="7"></rect>
          <rect x="3" y="14" width="7" height="7"></rect>
        </svg>
        <span className="nav-text">Categories</span>
      </a>

      <a className="mobile-nav-item" id="mobile-nav-more" onClick={onOpenMore}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="1"></circle>
          <circle cx="19" cy="12" r="1"></circle>
          <circle cx="5" cy="12" r="1"></circle>
        </svg>
        <span className="nav-text">More</span>
      </a>
    </nav>
  );
};
