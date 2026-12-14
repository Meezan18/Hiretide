// constants.js - the status list must match the backend's STATUSES.
// (If you add a status, change it in BOTH places + add a migration!)
export const STATUSES = [
  { value: 'wishlist', label: 'Wishlist' },
  { value: 'applied', label: 'Applied' },
  { value: 'online_test', label: 'Online test' },
  { value: 'interview', label: 'Interview' },
  { value: 'offer', label: 'Offer' },
  { value: 'rejected', label: 'Rejected' },
];

export const statusLabel = (value) => STATUSES.find((s) => s.value === value)?.label ?? value;

// '2026-12-12' -> '12 Dec 2026'
export function formatDate(value) {
  if (!value) return '–';
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}
