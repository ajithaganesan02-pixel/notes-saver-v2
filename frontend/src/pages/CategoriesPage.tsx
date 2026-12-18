import React, { useState, useMemo } from 'react';
import type { Category } from '../types/note';

interface CategoriesPageProps {
  categories: Category[];
  onSelectCategoryNotes: (categoryName: string) => void;
  onAddCategory: (name: string, icon?: string, color?: string) => void;
  onEditCategory: (id: number, name: string) => void;
  onDeleteCategory: (id: number) => void;
}

export const CategoriesPage: React.FC<CategoriesPageProps> = ({
  categories,
  onSelectCategoryNotes,
  onAddCategory,
  onEditCategory,
  onDeleteCategory,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeDropdown, setActiveDropdown] = useState<number | null>(null);

  // Add modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newCatName, setNewCatName] = useState('');

  // Edit modal state
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [editName, setEditName] = useState('');

  // Delete modal state
  const [deletingCat, setDeletingCat] = useState<Category | null>(null);

  const filteredCategories = useMemo(() => {
    if (!searchQuery.trim()) return categories;
    return categories.filter((c) => c.name.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [categories, searchQuery]);

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    onAddCategory(newCatName.trim());
    setNewCatName('');
    setIsAddModalOpen(false);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingCat && editName.trim()) {
      onEditCategory(editingCat.id, editName.trim());
      setEditingCat(null);
    }
  };

  const handleConfirmDelete = () => {
    if (deletingCat) {
      onDeleteCategory(deletingCat.id);
      setDeletingCat(null);
    }
  };

  return (
    <div id="categoriesView" className="module-view" onClick={() => setActiveDropdown(null)}>
      {/* Header */}
      <div className="categories-header-wrap">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <h2
              style={{
                fontSize: '1.8rem',
                fontWeight: 800,
                color: 'var(--text-main)',
                letterSpacing: '-0.02em',
                margin: 0,
              }}
            >
              Categories
            </h2>
            <span
              className="notif-header-unread-badge"
              id="catTotalCountBadge"
              style={{
                background: '#ede9fe',
                color: '#6366f1',
                borderRadius: '999px',
                padding: '3px 10px',
                fontSize: '0.8rem',
                fontWeight: 700,
              }}
            >
              {categories.length} Categories
            </span>
          </div>
        </div>
        <button
          className="btn-primary-add"
          id="btnOpenAddCategoryModal"
          onClick={() => setIsAddModalOpen(true)}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
          >
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          <span>Add New Category</span>
        </button>
      </div>

      {/* Category Search Bar */}
      <div className="category-search-bar-wrap">
        <div className="category-search-input-box">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
          >
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input
            type="text"
            id="categorySearchInput"
            placeholder="Search categories by name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button className="btn-clear-cat-search" onClick={() => setSearchQuery('')}>
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Category Cards Grid */}
      <div className="category-cards-grid" id="categoryCardsGrid">
        {filteredCategories.map((cat) => (
          <div
            key={cat.id}
            className="category-card-item"
            onClick={() => onSelectCategoryNotes(cat.name)}
          >
            <div className="category-card-top">
              <div className="category-card-left">
                <div className="category-icon-box">{cat.icon || '📁'}</div>
                <div className="category-info">
                  <h4>{cat.name}</h4>
                  <span>{cat.note_count || 0} notes</span>
                </div>
              </div>

              {/* 3-Dot Action Button & Dropdown Menu */}
              <div
                className="category-card-menu-wrap"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveDropdown(activeDropdown === cat.id ? null : cat.id);
                }}
              >
                <button className="category-menu-btn" title="Category Options">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                  >
                    <circle cx="12" cy="12" r="1"></circle>
                    <circle cx="12" cy="5" r="1"></circle>
                    <circle cx="12" cy="19" r="1"></circle>
                  </svg>
                </button>

                {activeDropdown === cat.id && (
                  <div
                    className="category-dropdown-menu show"
                    style={{
                      position: 'absolute',
                      right: 0,
                      top: '100%',
                      background: 'var(--bg-card)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '12px',
                      padding: '6px',
                      boxShadow: 'var(--shadow-hover)',
                      zIndex: 100,
                      minWidth: '130px',
                    }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        width: '100%',
                        padding: '8px 12px',
                        background: 'none',
                        border: 'none',
                        textAlign: 'left',
                        fontSize: '0.86rem',
                        fontWeight: 600,
                        color: 'var(--text-main)',
                        cursor: 'pointer',
                        borderRadius: '8px',
                      }}
                      onClick={() => {
                        setActiveDropdown(null);
                        setEditingCat(cat);
                        setEditName(cat.name);
                      }}
                    >
                      ✏️ Edit
                    </button>
                    <button
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        width: '100%',
                        padding: '8px 12px',
                        background: 'none',
                        border: 'none',
                        textAlign: 'left',
                        fontSize: '0.86rem',
                        fontWeight: 600,
                        color: '#ef4444',
                        cursor: 'pointer',
                        borderRadius: '8px',
                      }}
                      onClick={() => {
                        setActiveDropdown(null);
                        setDeletingCat(cat);
                      }}
                    >
                      🗑️ Delete
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredCategories.length === 0 && (
        <div id="categoryEmptyBox" className="notif-empty-box" style={{ display: 'block' }}>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            width="48"
            height="48"
          >
            <rect x="3" y="3" width="7" height="7"></rect>
            <rect x="14" y="3" width="7" height="7"></rect>
            <rect x="14" y="14" width="7" height="7"></rect>
            <rect x="3" y="14" width="7" height="7"></rect>
          </svg>
          <h3 id="categoryEmptyTitle">No Categories Found</h3>
          <p id="categoryEmptyDesc">Create your first category to organize your notes.</p>
        </div>
      )}

      {/* Create New Category Modal */}
      {isAddModalOpen && (
        <div
          id="createCategoryModal"
          className="modal-overlay active"
          onClick={(e) => {
            if ((e.target as HTMLElement).id === 'createCategoryModal') setIsAddModalOpen(false);
          }}
        >
          <div
            className="modal-card"
            style={{ maxWidth: '440px', width: '92%', padding: '24px', borderRadius: '16px' }}
          >
            <div className="modal-drag-handle"></div>
            <div
              className="modal-header-row"
              style={{
                marginBottom: '18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <h3
                style={{
                  fontSize: '1.15rem',
                  fontWeight: 800,
                  color: 'var(--text-main)',
                  margin: 0,
                }}
              >
                Create New Category
              </h3>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setIsAddModalOpen(false)}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                >
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>

            <form onSubmit={handleCreateSubmit}>
              <div className="form-group-item" style={{ marginBottom: '22px' }}>
                <label
                  htmlFor="newCategoryNameInput"
                  style={{
                    fontSize: '0.88rem',
                    fontWeight: 700,
                    color: 'var(--text-main)',
                    display: 'block',
                    marginBottom: '8px',
                  }}
                >
                  Category Name
                </label>
                <input
                  type="text"
                  id="newCategoryNameInput"
                  className="form-input-control"
                  required
                  placeholder="e.g. Personal Projects"
                  autoComplete="off"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  autoFocus
                />
              </div>

              <div
                className="modal-footer-row"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  gap: '10px',
                }}
              >
                <button
                  type="button"
                  className="btn-modal-cancel"
                  onClick={() => setIsAddModalOpen(false)}
                  style={{
                    borderRadius: '999px',
                    padding: '9px 18px',
                    fontWeight: 600,
                    fontSize: '0.9rem',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-modal-save"
                  style={{
                    background: '#10b981',
                    borderRadius: '999px',
                    padding: '9px 20px',
                    fontWeight: 700,
                    fontSize: '0.9rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.6"
                  >
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                  <span>Confirm</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Category Modal */}
      {editingCat && (
        <div
          id="editCategoryModal"
          className="modal-overlay active"
          onClick={(e) => {
            if ((e.target as HTMLElement).id === 'editCategoryModal') setEditingCat(null);
          }}
        >
          <div
            className="modal-card"
            style={{ maxWidth: '440px', width: '92%', padding: '24px', borderRadius: '16px' }}
          >
            <div className="modal-drag-handle"></div>
            <div
              className="modal-header-row"
              style={{
                marginBottom: '18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <h3
                style={{
                  fontSize: '1.15rem',
                  fontWeight: 800,
                  color: 'var(--text-main)',
                  margin: 0,
                }}
              >
                Edit Category
              </h3>
              <button type="button" className="modal-close-btn" onClick={() => setEditingCat(null)}>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                >
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>

            <form onSubmit={handleEditSubmit}>
              <div className="form-group-item" style={{ marginBottom: '22px' }}>
                <label
                  htmlFor="editCategoryNameInput"
                  style={{
                    fontSize: '0.88rem',
                    fontWeight: 700,
                    color: 'var(--text-main)',
                    display: 'block',
                    marginBottom: '8px',
                  }}
                >
                  Category Name *
                </label>
                <input
                  type="text"
                  id="editCategoryNameInput"
                  className="form-input-control"
                  required
                  placeholder="e.g. Work Projects"
                  autoComplete="off"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  autoFocus
                />
              </div>

              <div
                className="modal-footer-row"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  gap: '10px',
                }}
              >
                <button
                  type="button"
                  className="btn-modal-cancel"
                  onClick={() => setEditingCat(null)}
                  style={{
                    borderRadius: '999px',
                    padding: '9px 18px',
                    fontWeight: 600,
                    fontSize: '0.9rem',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-modal-save"
                  style={{
                    background: 'var(--primary)',
                    borderRadius: '999px',
                    padding: '9px 20px',
                    fontWeight: 700,
                    fontSize: '0.9rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.6"
                  >
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Category Modal */}
      {deletingCat && (
        <div
          id="deleteCategoryModal"
          className="modal-overlay active"
          onClick={(e) => {
            if ((e.target as HTMLElement).id === 'deleteCategoryModal') setDeletingCat(null);
          }}
        >
          <div
            className="modal-card"
            style={{ maxWidth: '440px', width: '92%', padding: '24px', borderRadius: '16px' }}
          >
            <div className="modal-drag-handle"></div>
            <div
              className="modal-header-row"
              style={{
                marginBottom: '14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <h3
                style={{
                  fontSize: '1.15rem',
                  fontWeight: 800,
                  color: '#dc2626',
                  margin: 0,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                >
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                  <line x1="12" y1="9" x2="12" y2="13"></line>
                  <line x1="12" y1="17" x2="12.01" y2="17"></line>
                </svg>
                <span>Delete Category</span>
              </h3>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setDeletingCat(null)}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                >
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>

            <p
              style={{
                fontSize: '0.92rem',
                color: 'var(--text-main)',
                marginBottom: '12px',
                lineHeight: 1.5,
              }}
            >
              Are you sure you want to delete category <strong>{deletingCat.name}</strong>?
            </p>
            <div
              style={{
                background: '#fef2f2',
                border: '1px solid #fee2e2',
                borderRadius: '10px',
                padding: '12px',
                marginBottom: '20px',
              }}
            >
              <p style={{ fontSize: '0.82rem', color: '#991b1b', margin: 0, lineHeight: 1.4 }}>
                🛡️ <strong>Safe Note Protection:</strong> Existing notes in this category will{' '}
                <strong>not</strong> be deleted. They will automatically be moved to{' '}
                <strong>General</strong>.
              </p>
            </div>

            <div
              className="modal-footer-row"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                gap: '10px',
              }}
            >
              <button
                type="button"
                className="btn-modal-cancel"
                onClick={() => setDeletingCat(null)}
                style={{
                  borderRadius: '999px',
                  padding: '9px 18px',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn-modal-save"
                onClick={handleConfirmDelete}
                style={{
                  background: '#dc2626',
                  borderRadius: '999px',
                  padding: '9px 20px',
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                >
                  <polyline points="3 6 5 6 21 6"></polyline>
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                </svg>
                <span>Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
