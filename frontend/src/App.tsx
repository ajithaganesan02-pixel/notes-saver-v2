import React, { useState, useEffect, useMemo } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { PWAProvider } from './context/PWAContext';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { MobileBottomNav } from './components/layout/MobileBottomNav';
import { MobileMoreDrawer } from './components/layout/MobileMoreDrawer';
import { OfflineBanner } from './components/common/OfflineBanner';
import { ReminderToastContainer } from './components/common/ReminderToastContainer';
import { useReminderScheduler } from './hooks/useReminderScheduler';
import { HomePage } from './pages/HomePage';
import { AllNotesPage } from './pages/AllNotesPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { SettingsPage } from './pages/SettingsPage';
import { HelpPage } from './pages/HelpPage';
import { NoteDetailView } from './components/notes/NoteDetailView';
import { NoteModal } from './components/notes/NoteModal';
import { notesApi } from './api/notesApi';
import { categoriesApi } from './api/categoriesApi';
import { notificationsApi } from './api/notificationsApi';
import { offlineDb } from './lib/db';
import { queueSyncAction } from './lib/syncEngine';
import type {
  Note,
  Category,
  ActiveTab,
  ViewMode,
  NotificationItem,
  NotificationStats,
} from './types/note';

export const AppContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('all');
  const [previousTab, setPreviousTab] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [sortBy, setSortBy] = useState('latest');

  const [notes, setNotes] = useState<Note[]>([]);
  const [trashNotes, setTrashNotes] = useState<Note[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [notificationStats, setNotificationStats] = useState<NotificationStats>({
    total: 0,
    unread: 0,
    read: 0,
  });

  const [selectedNoteForDetail, setSelectedNoteForDetail] = useState<Note | null>(null);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
  const [isMoreDrawerOpen, setIsMoreDrawerOpen] = useState(false);

  // Load Categories, Notes & Notifications on mount
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const cats = await categoriesApi.getAll();
      setCategories(cats);
      await offlineDb.categories.clear();
      await offlineDb.categories.bulkAdd(cats);
    } catch {
      const offlineCats = await offlineDb.categories.toArray();
      if (offlineCats.length > 0) setCategories(offlineCats);
    }

    try {
      const allNotes = await notesApi.getAll();
      setNotes(allNotes);
      await offlineDb.notes.clear();
      await offlineDb.notes.bulkAdd(allNotes);
    } catch {
      const cachedNotes = await offlineDb.notes.toArray();
      if (cachedNotes.length > 0) setNotes(cachedNotes);
    }

    try {
      const trash = await notesApi.getTrash();
      setTrashNotes(trash);
    } catch {
      // fallback
    }

    try {
      const [notifsList, notifStats] = await Promise.all([
        notificationsApi.getAll(),
        notificationsApi.getStats(),
      ]);
      setNotifications(notifsList);
      setNotificationStats(notifStats);
      await offlineDb.notifications.clear();
      await offlineDb.notifications.bulkAdd(notifsList);
    } catch {
      const cachedNotifs = await offlineDb.notifications.toArray();
      if (cachedNotifs.length > 0) {
        setNotifications(cachedNotifs);
        const unread = cachedNotifs.filter((n) => !n.read_status).length;
        setNotificationStats({
          total: cachedNotifs.length,
          unread,
          read: cachedNotifs.length - unread,
        });
      }
    }
  };

  // Filtered and sorted notes
  const displayedNotes = useMemo(() => {
    let result = [...notes];

    // Category Filter
    if (selectedCategory !== 'All') {
      result = result.filter((n) => n.category.toLowerCase() === selectedCategory.toLowerCase());
    }

    // Search Filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (n) =>
          n.title.toLowerCase().includes(query) ||
          n.content.toLowerCase().includes(query) ||
          n.category.toLowerCase().includes(query)
      );
    }

    // Sort
    if (sortBy === 'oldest') {
      result.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
    } else if (sortBy === 'az') {
      result.sort((a, b) => a.title.localeCompare(b.title));
    } else {
      // default latest
      result.sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
    }

    return result;
  }, [notes, selectedCategory, searchQuery, sortBy]);

  // Handlers for Notes
  const handleOpenDetail = (note: Note) => {
    setPreviousTab(activeTab);
    setSelectedNoteForDetail(note);
    setActiveTab('detail');
  };

  const handleOpenDetailById = (id: number) => {
    const note = notes.find((n) => n.id === id);
    if (note) {
      handleOpenDetail(note);
    }
  };

  const { toasts, dismissToast } = useReminderScheduler({
    notes,
    onOpenNote: handleOpenDetailById,
    onAddNotification: async (notif) => {
      try {
        const created = await notificationsApi.create(notif);
        setNotifications((prev) => [created, ...prev]);
        setNotificationStats((prev) => ({
          ...prev,
          total: prev.total + 1,
          unread: prev.unread + 1,
        }));
      } catch {
        // offline fallback
      }
    },
  });

  const handleBackFromDetail = () => {
    setSelectedNoteForDetail(null);
    setActiveTab(previousTab as ActiveTab);
  };

  const handleToggleFavorite = async (id: number) => {
    try {
      const updated = await notesApi.toggleFavorite(id);
      setNotes((prev) => prev.map((n) => (n.id === id ? updated : n)));
      if (selectedNoteForDetail?.id === id) {
        setSelectedNoteForDetail(updated);
      }
      await offlineDb.notes.put(updated);
    } catch {
      setNotes((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_favorite: !n.is_favorite } : n))
      );
      await queueSyncAction('favorite', 'note', id);
    }
  };

  const handleSaveNote = async (noteData: Partial<Note>) => {
    try {
      if (editingNote) {
        const updated = await notesApi.update(editingNote.id, noteData);
        setNotes((prev) => prev.map((n) => (n.id === editingNote.id ? updated : n)));
        if (selectedNoteForDetail?.id === editingNote.id) {
          setSelectedNoteForDetail(updated);
        }
        await offlineDb.notes.put(updated);
      } else {
        const created = await notesApi.create(noteData);
        setNotes((prev) => [created, ...prev]);
        await offlineDb.notes.add(created);
      }
      setEditingNote(null);
      setIsNoteModalOpen(false);
      loadData();
    } catch (err) {
      console.error('Failed to save note, saving locally for offline sync', err);
      const localNote: Note = {
        id: -Date.now(),
        title: noteData.title || 'Untitled',
        content: noteData.content || '',
        category: noteData.category || 'General',
        color: noteData.color || 'purple',
        is_favorite: false,
        is_trashed: false,
        sort_order: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      setNotes((prev) => [localNote, ...prev]);
      await offlineDb.notes.add(localNote);
      await queueSyncAction('create', 'note', localNote.id, noteData);
      setIsNoteModalOpen(false);
    }
  };

  const handleSoftDelete = async (id: number) => {
    try {
      await notesApi.softDelete(id);
      const noteToTrash = notes.find((n) => n.id === id);
      setNotes((prev) => prev.filter((n) => n.id !== id));
      if (noteToTrash) {
        setTrashNotes((prev) => [
          { ...noteToTrash, is_trashed: true, trashed_at: new Date().toISOString() },
          ...prev,
        ]);
      }
      await offlineDb.notes.delete(id);
      if (activeTab === 'detail') {
        handleBackFromDetail();
      }
      loadData();
    } catch {
      setNotes((prev) => prev.filter((n) => n.id !== id));
      await queueSyncAction('delete', 'note', id);
    }
  };

  const handleRestoreFromTrash = async (id: number) => {
    try {
      const restored = await notesApi.restore(id);
      setTrashNotes((prev) => prev.filter((n) => n.id !== id));
      setNotes((prev) => [restored, ...prev]);
      await offlineDb.notes.put(restored);
      loadData();
    } catch {
      const restoredLocal = trashNotes.find((n) => n.id === id);
      if (restoredLocal) {
        setTrashNotes((prev) => prev.filter((n) => n.id !== id));
        setNotes((prev) => [{ ...restoredLocal, is_trashed: false }, ...prev]);
      }
    }
  };

  const handlePurgeSingle = async (id: number) => {
    try {
      await notesApi.purgeSingle(id);
      setTrashNotes((prev) => prev.filter((n) => n.id !== id));
    } catch {
      setTrashNotes((prev) => prev.filter((n) => n.id !== id));
    }
  };

  const handleClearAllTrash = async () => {
    try {
      await notesApi.clearTrash();
      setTrashNotes([]);
    } catch {
      setTrashNotes([]);
    }
  };

  const handleReorder = async (reordered: Note[]) => {
    setNotes(reordered);
    const payload = reordered.map((n, idx) => ({ id: n.id, sort_order: idx }));
    try {
      await notesApi.reorder(payload);
    } catch {
      // offline persistence
    }
  };

  const handleAddCategory = async (name: string, icon = '📁', color = 'purple') => {
    try {
      const created = await categoriesApi.create(name, icon, color);
      setCategories((prev) => [...prev, created]);
    } catch (err: unknown) {
      console.error('Failed to create category:', err);
      alert((err as Error).message || 'Failed to create category');
    }
  };

  const handleEditCategory = async (id: number, name: string) => {
    try {
      const updated = await categoriesApi.update(id, name);
      setCategories((prev) => prev.map((c) => (c.id === id ? updated : c)));
      loadData();
    } catch (err: unknown) {
      console.error('Failed to update category:', err);
      alert((err as Error).message || 'Failed to update category');
    }
  };

  const handleDeleteCategory = async (id: number) => {
    try {
      await categoriesApi.delete(id);
      setCategories((prev) => prev.filter((c) => c.id !== id));
      loadData();
    } catch (err: unknown) {
      console.error('Failed to delete category:', err);
      alert((err as Error).message || 'Failed to delete category');
    }
  };

  const handleSelectCategoryNotes = (catName: string) => {
    setSelectedCategory(catName);
    setActiveTab('all');
  };

  // Handlers for Notifications
  const handleMarkNotifRead = async (id: number, read: boolean) => {
    try {
      const updated = await notificationsApi.markRead(id, read);
      setNotifications((prev) => prev.map((n) => (n.id === id ? updated : n)));
      const newUnread = notifications.filter((n) => (n.id === id ? !read : !n.read_status)).length;
      setNotificationStats((prev) => ({
        ...prev,
        unread: newUnread,
        read: prev.total - newUnread,
      }));
      await offlineDb.notifications.put(updated);
    } catch {
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read_status: read } : n)));
    }
  };

  const handleMarkAllNotifsRead = async () => {
    try {
      await notificationsApi.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read_status: true })));
      setNotificationStats((prev) => ({
        ...prev,
        unread: 0,
        read: prev.total,
      }));
    } catch {
      setNotifications((prev) => prev.map((n) => ({ ...n, read_status: true })));
    }
  };

  const handleDeleteNotif = async (id: number) => {
    try {
      await notificationsApi.delete(id);
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      const remaining = notifications.filter((n) => n.id !== id);
      const unread = remaining.filter((n) => !n.read_status).length;
      setNotificationStats({ total: remaining.length, unread, read: remaining.length - unread });
      await offlineDb.notifications.delete(id);
    } catch {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }
  };

  const handleClearAllNotifs = async () => {
    try {
      await notificationsApi.clearAll();
      setNotifications([]);
      setNotificationStats({ total: 0, unread: 0, read: 0 });
      await offlineDb.notifications.clear();
    } catch {
      setNotifications([]);
      setNotificationStats({ total: 0, unread: 0, read: 0 });
    }
  };

  const handleOpenNoteFromNotif = (noteId: number) => {
    const targetNote = notes.find((n) => n.id === noteId);
    if (targetNote) {
      handleOpenDetail(targetNote);
    } else {
      setActiveTab('all');
    }
  };

  const favoriteCount = notes.filter((n) => n.is_favorite).length;

  return (
    <>
      {/* ── Left Sidebar Navigation (Desktop) ────────────────────────── */}
      <Sidebar
        activeTab={activeTab}
        onTabChange={(tab) => {
          if (activeTab === 'detail') setSelectedNoteForDetail(null);
          setActiveTab(tab);
        }}
      />

      {/* ── Main Viewport ────────────────────────────────────────── */}
      <main className="main-viewport" onClick={() => setIsMoreDrawerOpen(false)}>
        {/* Top Navigation Bar */}
        <Header
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          unreadCount={notificationStats.unread}
          recentNotifications={notifications}
          onOpenNotifications={() => setActiveTab('notifications')}
          onGoHome={() => setActiveTab('home')}
          onGoSettings={() => setActiveTab('settings')}
          onMarkAllRead={handleMarkAllNotifsRead}
          onSelectNotificationNote={handleOpenNoteFromNotif}
        />

        {/* Content Area */}
        <div className="content-scrollable">
          {/* 1. Home Dashboard View */}
          {activeTab === 'home' && (
            <HomePage
              notes={notes}
              categories={categories}
              onGoToAllNotes={() => setActiveTab('all')}
              onOpenDetail={handleOpenDetail}
              onToggleFavorite={handleToggleFavorite}
              onEdit={(note) => {
                setEditingNote(note);
                setIsNoteModalOpen(true);
              }}
              onDelete={handleSoftDelete}
            />
          )}

          {/* 2. All Notes View */}
          {activeTab === 'all' && (
            <AllNotesPage
              notes={displayedNotes}
              categories={categories}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              sortBy={sortBy}
              onSortChange={setSortBy}
              onOpenCreateModal={() => {
                setEditingNote(null);
                setIsNoteModalOpen(true);
              }}
              onOpenDetail={handleOpenDetail}
              onToggleFavorite={handleToggleFavorite}
              onEdit={(note) => {
                setEditingNote(note);
                setIsNoteModalOpen(true);
              }}
              onDelete={handleSoftDelete}
              onReorder={handleReorder}
              pageTitle="All Notes"
            />
          )}

          {/* 3. Favorites View */}
          {activeTab === 'favorites' && (
            <AllNotesPage
              notes={displayedNotes.filter((n) => n.is_favorite)}
              categories={categories}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              sortBy={sortBy}
              onSortChange={setSortBy}
              onOpenCreateModal={() => {
                setEditingNote(null);
                setIsNoteModalOpen(true);
              }}
              onOpenDetail={handleOpenDetail}
              onToggleFavorite={handleToggleFavorite}
              onEdit={(note) => {
                setEditingNote(note);
                setIsNoteModalOpen(true);
              }}
              onDelete={handleSoftDelete}
              onReorder={handleReorder}
              pageTitle="Favorites"
            />
          )}

          {/* 4. Trash Bin View */}
          {activeTab === 'trash' && (
            <AllNotesPage
              notes={trashNotes}
              categories={categories}
              selectedCategory="All"
              onSelectCategory={() => {}}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              sortBy={sortBy}
              onSortChange={setSortBy}
              onOpenCreateModal={() => {}}
              onOpenDetail={handleOpenDetail}
              onDelete={handlePurgeSingle}
              onRestore={handleRestoreFromTrash}
              onReorder={() => {}}
              pageTitle="Trash Bin"
              isTrashMode={true}
              onClearTrash={handleClearAllTrash}
            />
          )}

          {/* 5. Categories View */}
          {activeTab === 'categories' && (
            <CategoriesPage
              categories={categories}
              onSelectCategoryNotes={handleSelectCategoryNotes}
              onAddCategory={handleAddCategory}
              onEditCategory={handleEditCategory}
              onDeleteCategory={handleDeleteCategory}
            />
          )}

          {/* 6. Notifications Module View */}
          {activeTab === 'notifications' && (
            <NotificationsPage
              notifications={notifications}
              stats={notificationStats}
              onMarkRead={handleMarkNotifRead}
              onMarkAllRead={handleMarkAllNotifsRead}
              onDelete={handleDeleteNotif}
              onClearAll={handleClearAllNotifs}
              onOpenNote={handleOpenNoteFromNotif}
            />
          )}

          {/* 7. Settings View */}
          {activeTab === 'settings' && (
            <SettingsPage
              notes={notes}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              onImportNotes={(imported) => {
                imported.forEach((n) => handleSaveNote(n));
              }}
              onClearAllData={async () => {
                await offlineDb.notes.clear();
                setNotes([]);
                setTrashNotes([]);
              }}
            />
          )}

          {/* 8. Help & Support View */}
          {activeTab === 'help' && <HelpPage />}

          {/* 9. Dedicated Note Detail View Page */}
          {activeTab === 'detail' && selectedNoteForDetail && (
            <NoteDetailView
              note={selectedNoteForDetail}
              previousTab={previousTab}
              onBack={handleBackFromDetail}
              onToggleFavorite={handleToggleFavorite}
              onEdit={(note) => {
                setEditingNote(note);
                setIsNoteModalOpen(true);
              }}
              onDelete={handleSoftDelete}
            />
          )}
        </div>
      </main>

      {/* ── Mobile Floating Action Button (+ Add Note) ──────── */}
      <button
        className="mobile-fab-add"
        id="mobileFabAddNote"
        onClick={() => {
          setEditingNote(null);
          setIsNoteModalOpen(true);
        }}
        title="Add Note"
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
        >
          <line x1="12" y1="5" x2="12" y2="19"></line>
          <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>
      </button>

      {/* ── Mobile Bottom Navigation Bar ───────────────────────── */}
      <MobileBottomNav
        activeTab={activeTab}
        favoriteCount={favoriteCount}
        onTabChange={(tab) => {
          if (activeTab === 'detail') setSelectedNoteForDetail(null);
          setActiveTab(tab);
        }}
        onOpenMore={() => setIsMoreDrawerOpen(true)}
      />

      {/* ── Mobile More Bottom Sheet ─────────────────────────── */}
      <MobileMoreDrawer
        isOpen={isMoreDrawerOpen}
        trashCount={trashNotes.length}
        reminderCount={notificationStats.unread}
        onClose={() => setIsMoreDrawerOpen(false)}
        onTabChange={(tab) => {
          if (activeTab === 'detail') setSelectedNoteForDetail(null);
          setActiveTab(tab);
        }}
      />

      {/* ── Note Create / Edit Modal ─────────────────────────── */}
      <NoteModal
        isOpen={isNoteModalOpen}
        onClose={() => {
          setIsNoteModalOpen(false);
          setEditingNote(null);
        }}
        onSave={handleSaveNote}
        categories={categories}
        editingNote={editingNote}
      />
      {/* ── Offline/Online PWA Live Status Banner ───────── */}
      <OfflineBanner />

      {/* ── Real-Time Floating Reminder Alert Toast ─────── */}
      <ReminderToastContainer
        toasts={toasts}
        onOpenNote={handleOpenDetailById}
        onDismiss={dismissToast}
      />
    </>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <PWAProvider>
        <AppContent />
      </PWAProvider>
    </ThemeProvider>
  );
}
