const MONTH_ABBREVIATIONS = [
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

export function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const month = MONTH_ABBREVIATIONS[date.getMonth()];
  return `${date.getDate()} ${month} ${date.getFullYear()} ${date.getHours()}:${minutes}`;
}
