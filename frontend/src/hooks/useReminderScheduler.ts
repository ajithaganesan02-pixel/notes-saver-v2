import { useState, useEffect, useRef, useCallback } from 'react';
import type { Note, NotificationItem } from '../types/note';
import { parseDate } from '../utils/date';
import { playGentleChime } from '../lib/sound';
import {
  sendPushNotification,
  requestPushPermission,
  getPushPermission,
} from '../lib/pushNotifications';
import type { ToastItem } from '../components/common/ReminderToastContainer';

interface UseReminderSchedulerProps {
  notes: Note[];
  onOpenNote: (noteId: number) => void;
  onAddNotification?: (notif: Partial<NotificationItem>) => void;
}

export function useReminderScheduler({
  notes,
  onOpenNote,
  onAddNotification,
}: UseReminderSchedulerProps) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [pushPermission, setPushPermission] = useState<NotificationPermission>(getPushPermission());
  const deliveredRef = useRef<Set<number>>(new Set<number>());

  // Load previously delivered reminder IDs from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('gavi_delivered_reminders_v2');
      if (stored) {
        deliveredRef.current = new Set(JSON.parse(stored));
      }
    } catch {
      // fallback to empty set
    }
  }, []);

  const saveDelivered = (set: Set<number>) => {
    try {
      localStorage.setItem('gavi_delivered_reminders_v2', JSON.stringify(Array.from(set)));
    } catch {
      // ignore
    }
  };

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const requestPermission = useCallback(async () => {
    const perm = await requestPushPermission();
    setPushPermission(perm);
    return perm;
  }, []);

  // Periodic Reminder Checker Loop (runs every 3 seconds)
  useEffect(() => {
    const checkReminders = () => {
      const now = Date.now();
      let hasNewDelivery = false;

      notes.forEach((note) => {
        if (!note.is_trashed && note.reminder_at) {
          const reminderDt = parseDate(note.reminder_at);
          if (reminderDt) {
            const reminderTime = reminderDt.getTime();
            // If reminder time has arrived or passed within the last 2 hours and hasn't fired yet
            if (now >= reminderTime && now - reminderTime < 2 * 60 * 60 * 1000) {
              if (!deliveredRef.current.has(note.id)) {
                deliveredRef.current.add(note.id);
                hasNewDelivery = true;

                const notifTitle = 'Notes Saver - Note Reminder';
                const notifMsg = `It's time to review your note: ${note.title}`;

                // 1. Play Gentle Web Audio Chime
                playGentleChime();

                // 2. Add Floating Toast
                const toastId = `reminder-${note.id}-${now}`;
                setToasts((prev) => [
                  ...prev,
                  {
                    id: toastId,
                    noteId: note.id,
                    title: notifTitle,
                    message: notifMsg,
                  },
                ]);

                // Auto dismiss toast after 14 seconds
                setTimeout(() => {
                  setToasts((prev) => prev.filter((t) => t.id !== toastId));
                }, 14000);

                // 3. Send Real Browser Native Push Notification
                sendPushNotification(notifTitle, notifMsg, note.id, (noteId) => {
                  if (noteId) onOpenNote(noteId);
                });

                // 4. Record in In-App Notification Center
                if (onAddNotification) {
                  onAddNotification({
                    title: notifTitle,
                    message: notifMsg,
                    notification_type: 'reminder',
                    related_note_id: note.id,
                    related_note_title: note.title,
                    read_status: false,
                  });
                }
              }
            }
          }
        }
      });

      if (hasNewDelivery) {
        saveDelivered(deliveredRef.current);
      }
    };

    const interval = setInterval(checkReminders, 3000);
    checkReminders(); // Run immediately

    return () => clearInterval(interval);
  }, [notes, onOpenNote, onAddNotification]);

  return {
    toasts,
    dismissToast,
    pushPermission,
    requestPermission,
  };
}
