import { TZ } from "./config";

export const MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
export const DAYS = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
export const DAYS_SHORT = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];

/** Calendar parts of a moment as seen in Istanbul, independent of the server's time zone. */
export function parts(date: Date) {
  const f = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    weekday: "short",
    hourCycle: "h23",
  });
  const p = Object.fromEntries(f.formatToParts(date).map((x) => [x.type, x.value]));
  const weekday = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday);
  return {
    year: Number(p.year),
    month: Number(p.month) - 1,
    day: Number(p.day),
    hour: p.hour,
    minute: p.minute,
    weekday,
    key: `${p.year}-${p.month}-${p.day}`,
  };
}

/** Whole calendar days from today to the given date, in Istanbul. */
export function daysUntil(date: Date, now = new Date()) {
  const a = Date.parse(parts(now).key);
  const b = Date.parse(parts(date).key);
  return Math.round((b - a) / 864e5);
}

export function relativeDays(n: number) {
  if (n === 0) return "Bugün";
  if (n === 1) return "Yarın";
  if (n === -1) return "Dün";
  return n > 0 ? `${n} gün sonra` : `${-n} gün önce`;
}

export function timeAgo(date: Date, now = new Date()) {
  const m = Math.round((now.getTime() - date.getTime()) / 60000);
  if (m < 60) return `${Math.max(m, 1)} dk önce`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} sa önce`;
  const d = Math.round(h / 24);
  return d === 1 ? "dün" : `${d} gün önce`;
}
