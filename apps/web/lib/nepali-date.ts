export function adToBs(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function bsToAd(bsDate: string): Date {
  const [year, month, day] = bsDate.split('/').map(Number);
  if (!year || !month || !day) {
    throw new Error('Invalid BS date format. Expected YYYY/MM/DD.');
  }

  return new Date(Date.UTC(year, month - 1, day));
}