/**
 * Date and time formatting and manipulation utilities.
 */

/**
 * Format a YYYY-MM-DD or ISO string into a human-readable date (e.g. 17 Oct 2026).
 *
 * @param {string} dateString
 * @returns {string}
 */
export function formatDisplayDate(dateString) {
  if (!dateString) return '—';

  try {
    const dateOnly = dateString.includes('T') ? dateString.split('T')[0] : dateString;
    const parts = dateOnly.split('-');
    if (parts.length === 3) {
      const year = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1;
      const day = parseInt(parts[2], 10);
      const date = new Date(year, month, day);
      return date.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    }

    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return dateString;
  }
}

/**
 * Format an HH:mm or HH:mm:ss time string into 12-hour readable time (e.g. 2:30 PM).
 *
 * @param {string|null|undefined} timeString
 * @returns {string}
 */
export function formatDisplayTime(timeString) {
  if (!timeString) return '';
  try {
    const parts = timeString.split(':');
    if (parts.length < 2) return '';
    const hours = parseInt(parts[0], 10);
    const minutes = parseInt(parts[1], 10);
    if (isNaN(hours) || isNaN(minutes)) return '';
    const d = new Date(2000, 0, 1, hours, minutes, 0);
    return d.toLocaleTimeString('en-IN', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    return '';
  }
}

/**
 * Get today's date formatted as YYYY-MM-DD for standard HTML date inputs.
 *
 * @returns {string}
 */
export function getTodayString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Get current local date and time formatted as YYYY-MM-DDTHH:mm for datetime-local inputs.
 * Avoids UTC shift by reading local calendar/clock components directly.
 *
 * @returns {string}
 */
export function getNowDateTimeLocalString() {
  const now = new Date();
  const datePart = getTodayString();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${datePart}T${hours}:${minutes}`;
}

/**
 * Convert an expense object into a YYYY-MM-DDTHH:mm string for datetime-local input.
 *
 * @param {object} expense
 * @returns {string}
 */
export function toDateTimeLocalInput(expense) {
  if (!expense) return getNowDateTimeLocalString();
  if (expense.dateTime && expense.dateTime.length >= 16) {
    return expense.dateTime.slice(0, 16);
  }
  if (expense.date) {
    if (expense.transactionTime && expense.transactionTime.length >= 5) {
      return `${expense.date}T${expense.transactionTime.slice(0, 5)}`;
    }
    // When editing a legacy date-only record, default time to 00:00;
    // when adding for a specific date (no id), default to current local time.
    if (expense.id) {
      return `${expense.date}T00:00`;
    }
    const nowTime = getNowDateTimeLocalString().split('T')[1];
    return `${expense.date}T${nowTime}`;
  }
  return getNowDateTimeLocalString();
}

/**
 * Get current date for the top navigation greeting (e.g., Saturday, 17 October 2026).
 *
 * @returns {string}
 */
export function getCurrentDateFormatted() {
  return new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

/**
 * Compare two expense items to sort them by date & time descending (latest first)
 * without UTC Date() parsing shifts.
 */
export function compareExpensesByDateDesc(a, b) {
  const dateA = a.date || '';
  const dateB = b.date || '';
  if (dateB !== dateA) {
    return dateB.localeCompare(dateA);
  }
  const timeA = a.transactionTime ? a.transactionTime.slice(0, 5) : '00:00';
  const timeB = b.transactionTime ? b.transactionTime.slice(0, 5) : '00:00';
  if (timeB !== timeA) {
    return timeB.localeCompare(timeA);
  }
  return (b.id || 0) - (a.id || 0);
}

/**
 * Check if a date string (YYYY-MM-DD) matches today's local date.
 *
 * @param {string} dateString
 * @returns {boolean}
 */
export function isToday(dateString) {
  if (!dateString) return false;
  return dateString === getTodayString();
}

/**
 * Format date with contextual prefix (e.g. "Today, 22 Oct 2026" or "18 Oct 2026").
 *
 * @param {string} dateString
 * @returns {string}
 */
export function formatDateWithContext(dateString) {
  if (!dateString) return '—';
  const formatted = formatDisplayDate(dateString);
  if (isToday(dateString)) {
    return `Today, ${formatted}`;
  }
  return formatted;
}

/**
 * Get current year and month as YYYY-MM (e.g. "2026-10").
 *
 * @returns {string}
 */
export function getCurrentYearMonth() {
  return getTodayString().substring(0, 7);
}

/**
 * Get full month name and year (e.g. "October 2026").
 *
 * @returns {string}
 */
export function getCurrentMonthName() {
  return new Date().toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });
}

/**
 * Check if a date string falls within the current local calendar month and year.
 *
 * @param {string} dateString
 * @returns {boolean}
 */
export function isCurrentMonth(dateString) {
  if (!dateString) return false;
  return dateString.startsWith(getCurrentYearMonth());
}
