import { format, parseISO, isValid } from 'date-fns';

export function formatDate(date, pattern = 'MMM dd, yyyy') {
  if (!date) return 'N/A';
  const parsed = typeof date === 'string' ? parseISO(date) : date;
  if (!isValid(parsed)) return 'Invalid date';
  return format(parsed, pattern);
}

export function formatTime(date, pattern = 'hh:mm a') {
  if (!date) return 'N/A';
  const parsed = typeof date === 'string' ? parseISO(date) : date;
  if (!isValid(parsed)) return 'Invalid time';
  return format(parsed, pattern);
}

export function formatCurrency(amount, currency = 'USD') {
  if (amount == null || isNaN(amount)) return '$0.00';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount);
}

export function formatDateTime(date) {
  return formatDate(date, 'MMM dd, yyyy hh:mm a');
}

export function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}
