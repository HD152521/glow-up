import { addDays } from "./date.ts";

export type MoodLevel = 1 | 2 | 3 | 4 | 5;

export interface MoodInfo {
  level: MoodLevel;
  emoji: string;
  label: string;
  reply: string;
}

/** 기분을 날씨로 고른다. 1 = 폭풍우, 5 = 맑음 */
export const MOODS: readonly MoodInfo[] = [
  { level: 1, emoji: "⛈️", label: "폭풍우", reply: "오늘은 버티기만 해도 충분해. 진짜로." },
  { level: 2, emoji: "🌧️", label: "비", reply: "비 오는 날도 있지. 따뜻한 거 하나 마시자." },
  { level: 3, emoji: "☁️", label: "흐림", reply: "흐려도 괜찮아. 해는 구름 뒤에 있어." },
  { level: 4, emoji: "⛅", label: "구름 조금", reply: "오, 조금씩 개고 있네. 잘하고 있어." },
  { level: 5, emoji: "☀️", label: "맑음", reply: "맑음! 오늘의 나 칭찬해." },
];

export function moodInfo(level: number): MoodInfo | undefined {
  return MOODS.find((m) => m.level === level);
}

export function isMoodLevel(v: unknown): v is MoodLevel {
  return v === 1 || v === 2 || v === 3 || v === 4 || v === 5;
}

/** 오늘까지 최근 n일 (오래된 날부터) */
export function moodSeries(
  moods: Readonly<Record<string, { level: MoodLevel }>>,
  today: string,
  n = 14,
): { day: string; level: MoodLevel | null }[] {
  const out: { day: string; level: MoodLevel | null }[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const day = addDays(today, -i);
    out.push({ day, level: moods[day]?.level ?? null });
  }
  return out;
}

/**
 * 최근 7일 평균과 그 전 7일 평균 비교.
 * 기록이 각각 2개 이상일 때만 "up" | "down" | "flat", 아니면 null.
 */
export function moodTrend(
  moods: Readonly<Record<string, { level: MoodLevel }>>,
  today: string,
): "up" | "down" | "flat" | null {
  const series = moodSeries(moods, today, 14);
  const avg = (xs: (MoodLevel | null)[]) => {
    const v = xs.filter((x): x is MoodLevel => x !== null);
    return v.length >= 2 ? v.reduce((a, b) => a + b, 0) / v.length : null;
  };
  const before = avg(series.slice(0, 7).map((s) => s.level));
  const recent = avg(series.slice(7).map((s) => s.level));
  if (before === null || recent === null) return null;
  const diff = recent - before;
  if (diff >= 0.4) return "up";
  if (diff <= -0.4) return "down";
  return "flat";
}
