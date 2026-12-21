// Shop hours in Torrance time, whatever time zone the server runs in.
import { SHOP } from './config.js';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function shopLocal(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: SHOP.timeZone, weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(date);
  const g = (t) => parts.find((p) => p.type === t)?.value;
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(g('weekday'));
  return { day, hour: +g('hour'), minute: +g('minute'), ymd: `${g('year')}-${g('month')}-${g('day')}` };
}

const fmtHour = (h) => (h === 12 ? '12 PM' : h > 12 ? `${h - 12} PM` : `${h} AM`);

export function hoursText(day) {
  const [o, c] = SHOP.hours[day];
  return `${fmtHour(o)} – ${fmtHour(c)}`;
}

export function isOpen(date = new Date()) {
  const { day, hour, minute } = shopLocal(date);
  const [o, c] = SHOP.hours[day];
  const t = hour + minute / 60;
  return t >= o && t < c;
}

// "Open today until 8 PM" / "Opens tomorrow at 9 AM"
export function pickupLine(date = new Date()) {
  const { day, hour, minute } = shopLocal(date);
  const [o, c] = SHOP.hours[day];
  const t = hour + minute / 60;
  if (t < o) return `Opens today at ${fmtHour(o)}`;
  if (t < c) return `Open today until ${fmtHour(c)}`;
  const next = (day + 1) % 7;
  return `Opens tomorrow at ${fmtHour(SHOP.hours[next][0])}`;
}

// Minute of the day after closing when the daily summary goes out.
export function isSummaryTime(date = new Date()) {
  const { day, hour, minute } = shopLocal(date);
  const close = SHOP.hours[day][1];
  const t = hour * 60 + minute;
  return t >= close * 60 + 5; // 5 minutes after closing, any time until midnight
}

export function weekHours() {
  return [1, 2, 3, 4, 5, 6, 0].map((d) => ({ day: DAYS[d], hours: hoursText(d) }));
}
