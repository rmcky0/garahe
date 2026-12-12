import type { ComponentRecord } from './types';

export function localDateValue(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDate(value: string) {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-PH', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatKilometers(value: number) {
  return `${Math.max(0, Math.round(value)).toLocaleString()} km`;
}

export function getStatusCopy(record: ComponentRecord) {
  if (!record.health) return 'Schedule unavailable';
  if (record.health.status === 'overdue') {
    return `${Math.abs(record.health.remainingKm).toLocaleString()} km overdue`;
  }
  if (record.health.status === 'due_soon') {
    return `Due soon · ${formatKilometers(record.health.remainingKm)} left`;
  }
  return `${formatKilometers(record.health.remainingKm)} remaining`;
}
