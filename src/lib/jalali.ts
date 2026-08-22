// Persian & Kurdish Calendar helpers
import { AppLanguage } from '../types';

export const PERSIAN_MONTHS = [
  'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
  'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'
];

export const KURDISH_MONTHS = [
  'خاکەلێوە', 'گوڵان', 'جۆزەردان',
  'پووشپەڕ', 'گەلاوێژ', 'خەرمانان',
  'بەران', 'سەرمان', 'بەفرانبار',
  'ڕێبەندان', 'ڕەشەمێ', 'نەورۆز'
];

export const WEEKDAYS_FA = [
  'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه', 'شنبه'
];

export const WEEKDAYS_KU = [
  'یەکشەممە', 'دووشەممە', 'سێشەممە', 'چوارشەممە', 'پێنجشەممە', 'هەینی', 'شەممە'
];

export const WEEKDAYS_EN = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'
];

export const MONTHS_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

// Gregorian to Jalali conversion algorithm
export function gregorianToJalali(gy: number, gm: number, gd: number): [number, number, number] {
  const g_d_m = [0, 31, (gy % 4 === 0 && gy % 100 !== 0) || gy % 400 === 0 ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  let gy2 = gm > 2 ? gy + 1 : gy;
  let days = 355666 + 365 * gy + Math.floor((gy2 + 3) / 4) - Math.floor((gy2 + 99) / 100) + Math.floor((gy2 + 399) / 400) + gd;
  for (let i = 0; i < gm; ++i) days += g_d_m[i];
  let jy = -1595 + 33 * Math.floor(days / 12053);
  days %= 12053;
  jy += 4 * Math.floor(days / 1461);
  days %= 1461;
  if (days > 365) {
    jy += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }
  const jm = days < 186 ? 1 + Math.floor(days / 31) : 7 + Math.floor((days - 186) / 30);
  const jd = 1 + (days < 186 ? days % 31 : (days - 186) % 30);
  return [jy, jm, jd];
}

export function jalaliToGregorian(jy: number, jm: number, jd: number): [number, number, number] {
  jy += 1595;
  let days = -355668 + 365 * jy + Math.floor(jy / 33) * 8 + Math.floor(((jy % 33) + 3) / 4) + jd + (jm < 7 ? (jm - 1) * 31 : (jm - 7) * 30 + 186);
  let gy = 400 * Math.floor(days / 146097);
  days %= 146097;
  if (days > 36524) {
    gy += 100 * Math.floor(--days / 36524);
    days %= 36524;
    if (days >= 365) days++;
  }
  gy += 4 * Math.floor(days / 1461);
  days %= 1461;
  if (days > 365) {
    gy += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }
  let gd = days + 1;
  const sal_a = [0, 31, (gy % 4 === 0 && gy % 100 !== 0) || gy % 400 === 0 ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  let gm = 0;
  for (gm = 0; gm < 13 && gd > sal_a[gm]; gm++) gd -= sal_a[gm];
  return [gy, gm, gd];
}

export function getCurrentJalaliDate(lang: AppLanguage = 'fa'): {
  year: number;
  month: number;
  day: number;
  formatted: string;
  fullText: string;
  monthName: string;
  kurdishMonth: string;
  weekday: string;
} {
  const now = new Date();
  const [jy, jm, jd] = gregorianToJalali(now.getFullYear(), now.getMonth() + 1, now.getDate());
  const monthName = PERSIAN_MONTHS[jm - 1];
  const kurdishMonth = KURDISH_MONTHS[jm - 1];
  const weekday = WEEKDAYS_FA[now.getDay()];
  const formatted = `${jy}/${String(jm).padStart(2, '0')}/${String(jd).padStart(2, '0')}`;

  let fullText = `${weekday}، ${jd} ${monthName} ${jy}`;
  if (lang === 'ku') {
    const kuWeekday = WEEKDAYS_KU[now.getDay()];
    fullText = `${kuWeekday}، ${jd}ی ${kurdishMonth}`;
  } else if (lang === 'en') {
    const enWeekday = WEEKDAYS_EN[now.getDay()];
    const enMonth = MONTHS_EN[now.getMonth()];
    fullText = `${enWeekday}, ${enMonth} ${now.getDate()}, ${now.getFullYear()}`;
  }

  return { year: jy, month: jm, day: jd, formatted, fullText, monthName, kurdishMonth, weekday };
}

export function formatJalaliFromDate(dateStr: string, lang: AppLanguage = 'fa'): string {
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    if (lang === 'en') {
      return `${MONTHS_EN[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
    }
    const [jy, jm, jd] = gregorianToJalali(d.getFullYear(), d.getMonth() + 1, d.getDate());
    if (lang === 'ku') {
      return `${jd}ی ${KURDISH_MONTHS[jm - 1]} ${jy}`;
    }
    return `${jd} ${PERSIAN_MONTHS[jm - 1]} ${jy}`;
  } catch {
    return dateStr;
  }
}
