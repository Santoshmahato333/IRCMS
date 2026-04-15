export const NPT_TIME_ZONE = 'Asia/Kathmandu';

export function formatNPT(date: Date): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: NPT_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  }).format(date);
}