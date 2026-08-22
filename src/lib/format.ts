// Number and Currency Formatting Helpers

export function toPersianDigits(n: number | string): string {
  const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return String(n).replace(/[0-9]/g, (w) => persianDigits[+w]);
}

export function formatToman(amount: number, withUnit = true): string {
  const formatted = amount.toLocaleString('en-US');
  const persian = toPersianDigits(formatted);
  return withUnit ? `${persian} تومان` : persian;
}

export function formatNumber(num: number): string {
  return toPersianDigits(num.toLocaleString('en-US'));
}

export function formatMinutesToHours(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours === 0) return `${toPersianDigits(mins)} دقیقه`;
  if (mins === 0) return `${toPersianDigits(hours)} ساعت`;
  return `${toPersianDigits(hours)} ساعت و ${toPersianDigits(mins)} دقیقه`;
}

export function formatRelativeTime(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);

  if (diffDay > 30) return dateStr;
  if (diffDay > 0) return `${toPersianDigits(diffDay)} روز پیش`;
  if (diffHour > 0) return `${toPersianDigits(diffHour)} ساعت پیش`;
  if (diffMin > 0) return `${toPersianDigits(diffMin)} دقیقه پیش`;
  return 'همین الان';
}
