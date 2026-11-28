/** Formatting helpers (en-ZA, Africa/Johannesburg, ZAR). */

const TZ = 'Africa/Johannesburg';

const money = new Intl.NumberFormat('en-ZA', {
  style: 'currency',
  currency: 'ZAR',
  maximumFractionDigits: 2,
  minimumFractionDigits: 2,
});
const moneyShort = new Intl.NumberFormat('en-ZA', {
  style: 'currency',
  currency: 'ZAR',
  maximumFractionDigits: 0,
});

export const formatMoney = (value: number) => money.format(value).replace(/ /g, ' ');
export const formatMoneyShort = (value: number) =>
  moneyShort.format(value).replace(/ /g, ' ');

export const formatNumber = (value: number, digits = 0) =>
  new Intl.NumberFormat('en-ZA', { maximumFractionDigits: digits }).format(value);

export const formatPercent = (value: number, digits = 0) => `${value.toFixed(digits)}%`;

export function formatDate(iso?: string) {
  if (!iso) return '—';
  return new Intl.DateTimeFormat('en-ZA', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: TZ,
  }).format(new Date(iso));
}

export function formatDateTime(iso?: string) {
  if (!iso) return '—';
  return new Intl.DateTimeFormat('en-ZA', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: TZ,
  }).format(new Date(iso));
}

export function formatTime(iso?: string) {
  if (!iso) return '—';
  return new Intl.DateTimeFormat('en-ZA', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: TZ,
  }).format(new Date(iso));
}

const startOfDay = (date: Date) => {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
};

/** "Today, 14:00" · "Tomorrow, 08:00" · "Yesterday" · "25 Apr, 08:00" */
export function formatRelativeDay(iso?: string, now = new Date()) {
  if (!iso) return '—';
  const date = new Date(iso);
  const days = Math.round((startOfDay(date).getTime() - startOfDay(now).getTime()) / 86_400_000);
  const time = formatTime(iso);
  if (days === 0) return `Today, ${time}`;
  if (days === 1) return `Tomorrow, ${time}`;
  if (days === -1) return `Yesterday, ${time}`;
  return formatDateTime(iso);
}

/** "3h 24m", "2d 4h", "45m" for a millisecond span. */
export function formatDuration(ms: number) {
  const abs = Math.abs(ms);
  const minutes = Math.floor(abs / 60_000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  if (days >= 1) return `${days}d ${hours % 24}h`;
  if (hours >= 1) return `${hours}h ${minutes % 60}m`;
  return `${minutes}m`;
}

export function timeAgo(iso: string, now = new Date()) {
  const ms = now.getTime() - new Date(iso).getTime();
  if (ms < 60_000) return 'Just now';
  return `${formatDuration(ms)} ago`;
}

/** Value for <input type="date">. */
export const toDateInput = (iso?: string) => (iso ? iso.slice(0, 10) : '');
/** Value for <input type="datetime-local"> in local time. */
export function toDateTimeInput(iso?: string) {
  if (!iso) return '';
  const date = new Date(iso);
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}
export const fromDateInput = (value: string) =>
  value ? new Date(`${value}T12:00:00`).toISOString() : undefined;
export const fromDateTimeInput = (value: string) =>
  value ? new Date(value).toISOString() : undefined;

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
