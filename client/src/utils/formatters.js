/**
 * Formats a 24-hour time string (e.g. "08:00" or "14:30:00") into a 12-hour AM/PM format (e.g. "8:00 AM" or "2:30 PM").
 * @param {string} timeStr - The time string to format.
 * @returns {string} Formatted 12-hour time string.
 */
export const formatTime = (timeStr) => {
  if (!timeStr) return '--:--';
  const [hours, minutes] = timeStr.split(':');
  const h = parseInt(hours, 10);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const formattedHours = h % 12 || 12;
  return `${formattedHours}:${minutes} ${ampm}`;
};

/**
 * Formats a date string (ISO or date-only) to a DD/MM/YYYY string.
 * @param {string|Date} dateVal - The date to format.
 * @param {string} [fallback='--/--/----'] - The fallback value if date is invalid or empty.
 * @returns {string} Formatted date string.
 */
export const formatDate = (dateVal, fallback = '--/--/----') => {
  if (!dateVal) return fallback;
  const date = new Date(dateVal);
  if (isNaN(date.getTime())) return fallback;
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
};
