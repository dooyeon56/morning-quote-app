const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'] as const;

/** Local calendar date, so the morning line changes at the device's midnight. */
export function localDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatKoreanDate(date: Date): string {
  const weekday = WEEKDAYS[date.getDay()] ?? '일';
  return `${date.getMonth() + 1}월 ${date.getDate()}일 (${weekday})`;
}

/** FNV-1a. Stable for a given string across JS engines. */
export function hashString(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/**
 * Index of today's quote inside a filtered list.
 * `scope` is the active category (or "all"), so each filter has its own daily line.
 */
export function dailyIndex(length: number, date: Date, scope: string): number {
  if (length <= 0) {
    return 0;
  }
  return hashString(`${localDateKey(date)}:${scope}`) % length;
}
