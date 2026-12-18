import React from 'react';
import type { ActiveTab } from '../../types/note';

interface SidebarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, onTabChange }) => {
  return (
    <aside className="sidebar">
      {/* Brand Header */}
      <a
        href="#"
        className="brand-header"
        onClick={(e) => {
          e.preventDefault();
          onTabChange('home');
        }}
      >
        <div className="brand-icon-box">
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.4"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
            <polyline points="14 2 14 8 20 8"></polyline>
            <line x1="16" y1="13" x2="8" y2="13"></line>
            <line x1="16" y1="17" x2="8" y2="17"></line>
            <polyline points="10 9 9 9 8 9"></polyline>
          </svg>
        </div>
        <div className="brand-text-wrap">
          <h2>Notes Saver</h2>
          <p>Save · Organize · Access</p>
        </div>
      </a>

      {/* Navigation Menu */}
      <ul className="nav-menu">
        <li>
          <a
            className={`nav-link ${activeTab === 'home' ? 'active' : ''}`}
            id="nav-item-home"
            href="#"
            onClick={(e) => {
              e.preventDefault();
              onTabChange('home');
            }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
              <polyline points="9 22 9 12 15 12 15 22"></polyline>
            </svg>
            <span>Home</span>
          </a>
        </li>
        <li>
          <a
            className={`nav-link ${activeTab === 'all' ? 'active' : ''}`}
            id="nav-item-all"
            href="#"
            onClick={(e) => {
              e.preventDefault();
              onTabChange('all');
            }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
              <polyline points="14 2 14 8 20 8"></polyline>
              <line x1="16" y1="13" x2="8" y2="13"></line>
              <line x1="16" y1="17" x2="8" y2="17"></line>
            </svg>
            <span>All Notes</span>
          </a>
        </li>
        <li>
          <a
            className={`nav-link ${activeTab === 'favorites' ? 'active' : ''}`}
            id="nav-item-favorites"
            href="#"
            onClick={(e) => {
              e.preventDefault();
              onTabChange('favorites');
            }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
            </svg>
            <span>Favorites</span>
          </a>
        </li>
        <li>
          <a
            className={`nav-link ${activeTab === 'categories' ? 'active' : ''}`}
            id="nav-item-categories"
            href="#"
            onClick={(e) => {
              e.preventDefault();
              onTabChange('categories');
            }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="3" width="7" height="7"></rect>
              <rect x="14" y="3" width="7" height="7"></rect>
              <rect x="14" y="14" width="7" height="7"></rect>
              <rect x="3" y="14" width="7" height="7"></rect>
            </svg>
            <span>Categories</span>
          </a>
        </li>
        <li>
          <a
            className={`nav-link ${activeTab === 'notifications' ? 'active' : ''}`}
            id="nav-item-notifications"
            href="#"
            onClick={(e) => {
              e.preventDefault();
              onTabChange('notifications');
            }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
              <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
            </svg>
            <span>Notifications</span>
          </a>
        </li>
        <li>
          <a
            className={`nav-link ${activeTab === 'trash' ? 'active' : ''}`}
            id="nav-item-trash"
            href="#"
            onClick={(e) => {
              e.preventDefault();
              onTabChange('trash');
            }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
            <span>Trash</span>
          </a>
        </li>

        <li className="nav-divider"></li>

        <li>
          <a
            className={`nav-link ${activeTab === 'settings' ? 'active' : ''}`}
            id="nav-item-settings"
            href="#"
            onClick={(e) => {
              e.preventDefault();
              onTabChange('settings');
            }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="3"></circle>
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
            </svg>
            <span>Settings</span>
          </a>
        </li>
        <li>
          <a
            className={`nav-link ${activeTab === 'help' ? 'active' : ''}`}
            id="nav-item-help"
            href="#"
            onClick={(e) => {
              e.preventDefault();
              onTabChange('help');
            }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M3 18v-6a9 9 0 0 1 18 0v6"></path>
              <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"></path>
            </svg>
            <span>Help &amp; Support</span>
          </a>
        </li>
      </ul>
    </aside>
  );
};
