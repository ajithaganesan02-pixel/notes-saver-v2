// Notes Saver Enterprise v2 - Date and Time Utility Engine

/**
 * Safely parse an ISO date string into a local Date object.
 * Ensures UTC strings without 'Z' are properly treated as UTC.
 */
export function parseDate(dateStr?: string | null): Date | null {
  if (!dateStr) return null;
  let normalized = String(dateStr).trim();

  // If ISO string like '2026-11-19T04:20:00' has no timezone offset, append 'Z'
  if (
    normalized.includes('T') &&
    !normalized.endsWith('Z') &&
    !/[+-]\d{2}:\d{2}$/.test(normalized)
  ) {
    normalized += 'Z';
  } else if (!normalized.includes('T') && normalized.includes(' ')) {
    // If SQLite raw datetime '2026-11-19 04:20:00'
    normalized = normalized.replace(' ', 'T') + 'Z';
  }

  const d = new Date(normalized);
  return isNaN(d.getTime()) ? null : d;
}

/**
 * Format a note's updated_at or created_at for cards & list items.
 * Output examples: "Today, 9:52 AM", "Yesterday, 3:45 PM", "19 Nov, 9:52 AM"
 */
export function formatNoteDate(dateStr?: string | null): string {
  const d = parseDate(dateStr);
  if (!d) return 'Just now';

  const now = new Date();
  const timeStr = formatLocalTime(d);

  // Check if today
  if (isSameDay(d, now)) {
    return `Today, ${timeStr}`;
  }

  // Check if yesterday
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (isSameDay(d, yesterday)) {
    return `Yesterday, ${timeStr}`;
  }

  // Format month and day
  const months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  const month = months[d.getMonth()];
  const day = d.getDate();

  if (d.getFullYear() === now.getFullYear()) {
    return `${day} ${month}, ${timeStr}`;
  }

  return `${day} ${month} ${d.getFullYear()}, ${timeStr}`;
}

/**
 * Format a reminder datetime for display badge.
 * Example: "19 Nov, 9:52 AM"
 */
export function formatReminderDisplay(dateStr?: string | null): string {
  const d = parseDate(dateStr);
  if (!d) return 'Reminder Active';

  const now = new Date();
  const timeStr = formatLocalTime(d);
  const months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  const month = months[d.getMonth()];
  const day = d.getDate();

  if (isSameDay(d, now)) {
    return `Today, ${timeStr}`;
  }

  return `${day} ${month}, ${timeStr}`;
}

/**
 * Format a Date object to "h:mm AM/PM" in user's local timezone.
 */
export function formatLocalTime(d: Date): string {
  let hours = d.getHours();
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${hours}:${minutes} ${ampm}`;
}

/**
 * Extract local date ("YYYY-MM-DD") and local time ("HH:mm")
 * for HTML5 <input type="date"> and <input type="time">.
 */
export function getLocalDateTimeParts(dateStr?: string | null): { date: string; time: string } {
  const d = parseDate(dateStr) || new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');

  return {
    date: `${year}-${month}-${day}`,
    time: `${hours}:${minutes}`,
  };
}

/**
 * Check if two dates represent the exact same calendar day.
 */
function isSameDay(d1: Date, d2: Date): boolean {
  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  );
}
