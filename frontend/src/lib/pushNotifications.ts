// Notes Saver Enterprise v2 - Browser Push Notification Service

export function isPushSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function getPushPermission(): NotificationPermission {
  if (!isPushSupported()) return 'denied';
  return Notification.permission;
}

export async function requestPushPermission(): Promise<NotificationPermission> {
  if (!isPushSupported()) return 'denied';
  try {
    const permission = await Notification.requestPermission();
    return permission;
  } catch (err) {
    console.warn('Push notification permission request error:', err);
    return 'denied';
  }
}

export function sendPushNotification(
  title: string,
  body: string,
  noteId?: number,
  onClick?: (noteId?: number) => void
): void {
  if (!isPushSupported() || Notification.permission !== 'granted') {
    return;
  }

  try {
    const options: NotificationOptions = {
      body,
      icon: '/icons/icon-192.png',
      badge: '/icons/favicon.png',
      tag: noteId ? `note-reminder-${noteId}` : 'note-alert',
      requireInteraction: true,
      data: { noteId },
    };

    // If Service Worker is active, use showNotification for mobile/background compatibility
    if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
      navigator.serviceWorker.ready.then((registration) => {
        registration.showNotification(title, options);
      }).catch(() => {
        createNativeNotification(title, options, noteId, onClick);
      });
    } else {
      createNativeNotification(title, options, noteId, onClick);
    }
  } catch (err) {
    console.warn('Failed to send browser notification:', err);
  }
}

function createNativeNotification(
  title: string,
  options: NotificationOptions,
  noteId?: number,
  onClick?: (noteId?: number) => void
) {
  try {
    const n = new Notification(title, options);
    n.onclick = () => {
      window.focus();
      if (onClick) onClick(noteId);
      n.close();
    };
  } catch (e) {
    console.warn('Native notification fallback error:', e);
  }
}
