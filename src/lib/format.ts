const TIME_ZONE = "Asia/Ho_Chi_Minh";

const timeFormat = new Intl.DateTimeFormat("vi-VN", {
  timeZone: TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
const dayFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: TIME_ZONE,
  day: "2-digit",
  month: "2-digit",
});
const isoDayFormat = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE });

/** Whole calendar days between a date and now, in Vietnam time. */
export function daysAgo(date: Date, now = new Date()) {
  const day = (value: Date) => Date.parse(isoDayFormat.format(value));
  return Math.round((day(now) - day(date)) / 86_400_000);
}

export function shortTime(date: Date) {
  const days = daysAgo(date);
  if (days <= 0) return timeFormat.format(date);
  return days === 1 ? "Hôm qua" : dayFormat.format(date);
}

export function fullTime(date: Date) {
  const time = timeFormat.format(date);
  const days = daysAgo(date);
  if (days <= 0) return `${time} hôm nay`;
  return days === 1
    ? `${time} hôm qua`
    : `${time} ngày ${dayFormat.format(date)}`;
}

export function fileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
}
