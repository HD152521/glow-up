export interface Level {
  level: number;
  name: string;
  emoji: string;
  /** 이 레벨 시작 XP */
  min: number;
  /** 다음 레벨 XP (마지막 레벨이면 null) */
  next: number | null;
}

const LEVELS: readonly Omit<Level, "level" | "next">[] = [
  { min: 0, emoji: "🛌", name: "이불 속 동굴인" },
  { min: 40, emoji: "🍜", name: "라면으로 버티는 중" },
  { min: 100, emoji: "🪟", name: "창문 연 사람" },
  { min: 190, emoji: "🚶", name: "산책 나가는 사람" },
  { min: 310, emoji: "🥂", name: "친구 만나는 사람" },
  { min: 470, emoji: "🌷", name: "나를 아끼는 사람" },
  { min: 680, emoji: "✨", name: "글로우업 중" },
  { min: 950, emoji: "🌈", name: "완전 새로운 나" },
];

export const XP = {
  mission: 10,
  mood: 5,
  letter: 15,
  urgeHeld: 20,
  /** 하루 지날 때마다 (시간도 약이니까) */
  day: 2,
} as const;

/** 날짜 보너스는 100일까지만 */
export const DAY_XP_CAP = 100;

export const MAX_LEVEL = LEVELS.length;

export function levelFor(xp: number): Level {
  const safe = Number.isFinite(xp) && xp > 0 ? xp : 0;
  let i = 0;
  while (i + 1 < LEVELS.length && safe >= LEVELS[i + 1].min) i++;
  return {
    ...LEVELS[i],
    level: i + 1,
    next: i + 1 < LEVELS.length ? LEVELS[i + 1].min : null,
  };
}

/** 현재 레벨 안에서의 진행률 0~1 */
export function levelProgress(xp: number): number {
  const lv = levelFor(xp);
  if (lv.next === null) return 1;
  const p = (Math.max(0, xp) - lv.min) / (lv.next - lv.min);
  return Math.min(1, Math.max(0, p));
}

export interface XpInput {
  missionsDone: number;
  moods: number;
  letters: number;
  urgesHeld: number;
  days: number;
}

export function computeXp(i: XpInput): number {
  const n = (v: number) => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
  return (
    n(i.missionsDone) * XP.mission +
    n(i.moods) * XP.mood +
    n(i.letters) * XP.letter +
    n(i.urgesHeld) * XP.urgeHeld +
    Math.min(n(i.days), DAY_XP_CAP) * XP.day
  );
}
