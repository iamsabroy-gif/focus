const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** "Today 6 PM", "Tmrw 9 AM", "Yesterday 9:14 PM", "Mon 10 AM", "Dec 3, 9 AM". */
export function when(iso: string, now = new Date(), exact = false) {
  const d = new Date(iso);
  const h = d.getHours(), m = d.getMinutes();
  const time = `${h % 12 || 12}${m || exact ? ':' + String(m).padStart(2, '0') : ''} ${h < 12 ? 'AM' : 'PM'}`;
  const day = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((day(d) - day(now)) / 86400000);
  if (diff === 0) return `Today ${time}`;
  if (diff === 1) return `Tmrw ${time}`;
  if (diff === -1) return `Yesterday ${time}`;
  if (diff > 1 && diff < 7) return `${DAYS[d.getDay()]} ${time}`;
  return `${MONTHS[d.getMonth()]} ${d.getDate()}, ${time}`;
}
