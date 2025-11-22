import { format } from 'date-fns';

export function formatDate(date) {
  if (!date) return '';
  return format(new Date(date), 'MMMM d, yyyy');
}

export function formatTime(time) {
  if (!time) return '';
  // Handle MySQL time format (HH:mm:ss)
  const [hours, minutes] = time.split(':');
  const hour = parseInt(hours);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${minutes} ${ampm}`;
}

export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(amount);
}

export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}
