/** 날짜는 모두 사용자 기기 시간대 기준 "YYYY-MM-DD" 문자열(dayKey)로 다룬다. */

const DAY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

export function dayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** 유효한 dayKey면 [y, m, d], 아니면 null (2월 30일 같은 날짜도 거른다) */
export function parseDayKey(key: unknown): [number, number, number] | null {
  if (typeof key !== "string") return null;
  const m = DAY_RE.exec(key);
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const probe = new Date(Date.UTC(y, mo - 1, d));
  if (probe.getUTCFullYear() !== y || probe.getUTCMonth() !== mo - 1 || probe.getUTCDate() !== d) return null;
  return [y, mo, d];
}

export function isDayKey(key: unknown): key is string {
  return parseDayKey(key) !== null;
}

function toUtcDay(key: string): number {
  const p = parseDayKey(key);
  if (!p) throw new RangeError(`잘못된 날짜: ${key}`);
  return Date.UTC(p[0], p[1] - 1, p[2]) / 86_400_000;
}

/** to - from (일). 서머타임과 무관하게 달력 날짜 차이만 센다. */
export function daysBetween(from: string, to: string): number {
  return toUtcDay(to) - toUtcDay(from);
}

export function addDays(key: string, n: number): string {
  const d = new Date((toUtcDay(key) + n) * 86_400_000);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** "12월 14일 (일)" */
export function formatDayKo(key: string): string {
  const p = parseDayKey(key);
  if (!p) return "";
  const week = "일월화수목금토"[new Date(Date.UTC(p[0], p[1] - 1, p[2])).getUTCDay()];
  return `${p[1]}월 ${p[2]}일 (${week})`;
}
