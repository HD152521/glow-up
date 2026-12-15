import { daysBetween, isDayKey } from "./date.ts";
import { computeXp, levelFor, levelProgress, type Level } from "./level.ts";
import { DAILY_COUNT, MAX_SWAPS, getMission, initialMissions, swapMission } from "./missions.ts";
import { isMoodLevel, type MoodLevel } from "./mood.ts";

export type Theme = "dawn" | "night";

export interface DayMissions {
  ids: string[];
  done: string[];
  /** 오늘 바꿔서 빠진 미션 */
  skipped: string[];
}

export interface MoodEntry {
  level: MoodLevel;
  note: string;
}

/**
 * 브라우저(localStorage)에만 저장되는 전체 상태.
 * 편지 내용은 저장하지 않는다. 날려 보낸 날짜만 센다.
 * 전 연인의 이름·연락처 같은 정보는 받지 않는다.
 */
export interface AppState {
  v: 1;
  nickname: string;
  /** 이별한 날. 모르거나 적기 싫으면 null */
  breakupDay: string | null;
  /** 처음 시작한 날 */
  startDay: string;
  missions: Record<string, DayMissions>;
  moods: Record<string, MoodEntry>;
  /** 편지를 날려 보낸 날들 (내용 없음) */
  letters: string[];
  /** 연락 참기에 성공한 날들 */
  urgesHeld: string[];
  theme: Theme;
  hideDday: boolean;
}

export const NICKNAME_MAX = 12;
export const NOTE_MAX = 60;
/** 하루치 기록을 이만큼까지만 보관 (localStorage 용량 보호) */
const KEEP_DAYS = 400;
const KEEP_EVENTS = 2000;

export function createState(today: string, opts: { nickname?: string; breakupDay?: string | null } = {}): AppState {
  const breakup = opts.breakupDay && isDayKey(opts.breakupDay) && daysBetween(opts.breakupDay, today) >= 0 ? opts.breakupDay : null;
  return {
    v: 1,
    nickname: cleanText(opts.nickname ?? "", NICKNAME_MAX),
    breakupDay: breakup,
    startDay: today,
    missions: {},
    moods: {},
    letters: [],
    urgesHeld: [],
    theme: "dawn",
    hideDday: false,
  };
}

export function cleanText(v: unknown, max: number): string {
  if (typeof v !== "string") return "";
  // 제어 문자 제거, 공백 정리, 글자(코드포인트) 단위로 자르기
  const s = v.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim();
  return Array.from(s).slice(0, max).join("");
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function lastKeys<T>(rec: Record<string, T>, n: number): Record<string, T> {
  const keys = Object.keys(rec).sort();
  const keep = keys.slice(Math.max(0, keys.length - n));
  return Object.fromEntries(keep.map((k) => [k, rec[k]]));
}

function uniqueIds(v: unknown, valid: (id: string) => boolean, max: number): string[] {
  if (!Array.isArray(v)) return [];
  const out: string[] = [];
  for (const x of v) {
    if (typeof x === "string" && valid(x) && !out.includes(x)) out.push(x);
    if (out.length >= max) break;
  }
  return out;
}

/** 저장된 값을 검증해 AppState로. 핵심 필드가 망가졌으면 null */
export function sanitizeState(raw: unknown): AppState | null {
  if (!isRecord(raw) || raw.v !== 1 || !isDayKey(raw.startDay)) return null;
  const startDay = raw.startDay;

  const missions: Record<string, DayMissions> = {};
  if (isRecord(raw.missions)) {
    for (const [day, entry] of Object.entries(raw.missions)) {
      if (!isDayKey(day) || !isRecord(entry)) continue;
      const known = (id: string) => getMission(id) !== undefined;
      const ids = uniqueIds(entry.ids, known, DAILY_COUNT);
      if (ids.length === 0) continue;
      missions[day] = {
        ids,
        done: uniqueIds(entry.done, (id) => ids.includes(id), DAILY_COUNT),
        skipped: uniqueIds(entry.skipped, (id) => known(id) && !ids.includes(id), MAX_SWAPS),
      };
    }
  }

  const moods: Record<string, MoodEntry> = {};
  if (isRecord(raw.moods)) {
    for (const [day, entry] of Object.entries(raw.moods)) {
      if (!isDayKey(day) || !isRecord(entry) || !isMoodLevel(entry.level)) continue;
      moods[day] = { level: entry.level, note: cleanText(entry.note, NOTE_MAX) };
    }
  }

  const days = (v: unknown) => (Array.isArray(v) ? v.filter(isDayKey).sort().slice(-KEEP_EVENTS) : []);

  const breakup = isDayKey(raw.breakupDay) ? raw.breakupDay : null;

  return {
    v: 1,
    nickname: cleanText(raw.nickname, NICKNAME_MAX),
    breakupDay: breakup,
    startDay,
    missions: lastKeys(missions, KEEP_DAYS),
    moods: lastKeys(moods, KEEP_DAYS),
    letters: days(raw.letters),
    urgesHeld: days(raw.urgesHeld),
    theme: raw.theme === "night" ? "night" : "dawn",
    hideDday: raw.hideDday === true,
  };
}

/* ----------------------------- 변경 (순수 함수) ----------------------------- */

export function todayMissions(state: AppState, today: string): DayMissions {
  return state.missions[today] ?? { ids: initialMissions(today), done: [], skipped: [] };
}

export function toggleMission(state: AppState, today: string, id: string): AppState {
  const cur = todayMissions(state, today);
  if (!cur.ids.includes(id)) return state;
  const done = cur.done.includes(id) ? cur.done.filter((d) => d !== id) : [...cur.done, id];
  return { ...state, missions: { ...state.missions, [today]: { ...cur, done } } };
}

/** 안 끝낸 미션 하나를 바꾼다. 못 바꾸면 그대로 */
export function swapTodayMission(state: AppState, today: string, id: string): AppState {
  const cur = todayMissions(state, today);
  const index = cur.ids.indexOf(id);
  if (index < 0 || cur.done.includes(id) || cur.skipped.length >= MAX_SWAPS) return state;
  const next = swapMission(today, cur.ids, cur.skipped, index);
  if (!next) return state;
  const ids = cur.ids.slice();
  ids[index] = next;
  return {
    ...state,
    missions: { ...state.missions, [today]: { ids, done: cur.done, skipped: [...cur.skipped, id] } },
  };
}

export function setMood(state: AppState, today: string, level: MoodLevel, note = ""): AppState {
  return { ...state, moods: { ...state.moods, [today]: { level, note: cleanText(note, NOTE_MAX) } } };
}

export function clearMood(state: AppState, today: string): AppState {
  if (!state.moods[today]) return state;
  const moods = { ...state.moods };
  delete moods[today];
  return { ...state, moods };
}

export function releaseLetter(state: AppState, today: string): AppState {
  return { ...state, letters: [...state.letters, today].slice(-KEEP_EVENTS) };
}

export function holdUrge(state: AppState, today: string): AppState {
  return { ...state, urgesHeld: [...state.urgesHeld, today].slice(-KEEP_EVENTS) };
}

export function updateProfile(
  state: AppState,
  today: string,
  patch: { nickname?: string; breakupDay?: string | null; theme?: Theme; hideDday?: boolean },
): AppState {
  const next = { ...state };
  if (patch.nickname !== undefined) next.nickname = cleanText(patch.nickname, NICKNAME_MAX);
  if (patch.breakupDay !== undefined) {
    const b = patch.breakupDay;
    next.breakupDay = b && isDayKey(b) && daysBetween(b, today) >= 0 ? b : null;
  }
  if (patch.theme) next.theme = patch.theme;
  if (patch.hideDday !== undefined) next.hideDday = patch.hideDday;
  return next;
}

/* --------------------------------- 통계 --------------------------------- */

export interface Stats {
  /** 이별 후 지난 날 (이별한 날 = 0). 모르면 null */
  dday: number | null;
  /** 시작한 지 며칠째 (첫날 = 1) */
  dayCount: number;
  missionsDone: number;
  todayDone: number;
  moods: number;
  letters: number;
  urgesHeld: number;
  /** 미션이나 기분 기록을 한 날이 이어진 일수 (오늘 안 했으면 어제까지) */
  streak: number;
  xp: number;
  level: Level;
  progress: number;
}

function activeDays(state: AppState): Set<string> {
  const set = new Set<string>();
  for (const [day, m] of Object.entries(state.missions)) if (m.done.length > 0) set.add(day);
  for (const day of Object.keys(state.moods)) set.add(day);
  for (const day of state.letters) set.add(day);
  for (const day of state.urgesHeld) set.add(day);
  return set;
}

export function computeStreak(active: Set<string>, today: string): number {
  // 오늘 기록이 없으면 어제부터 센다 (오늘은 아직 끝나지 않았으니까)
  let day = active.has(today) ? today : prevDay(today);
  let n = 0;
  while (active.has(day)) {
    n++;
    day = prevDay(day);
  }
  return n;
}

function prevDay(day: string): string {
  const [y, m, d] = day.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d) - 86_400_000);
  return `${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, "0")}-${String(t.getUTCDate()).padStart(2, "0")}`;
}

export function computeStats(state: AppState, today: string): Stats {
  const missionsDone = Object.values(state.missions).reduce((n, m) => n + m.done.length, 0);
  const dday = state.breakupDay ? Math.max(0, daysBetween(state.breakupDay, today)) : null;
  const dayCount = Math.max(1, daysBetween(state.startDay, today) + 1);
  const days = dday ?? dayCount - 1;
  const xp = computeXp({
    missionsDone,
    moods: Object.keys(state.moods).length,
    letters: state.letters.length,
    urgesHeld: state.urgesHeld.length,
    days,
  });
  return {
    dday,
    dayCount,
    missionsDone,
    todayDone: state.missions[today]?.done.length ?? 0,
    moods: Object.keys(state.moods).length,
    letters: state.letters.length,
    urgesHeld: state.urgesHeld.length,
    streak: computeStreak(activeDays(state), today),
    xp,
    level: levelFor(xp),
    progress: levelProgress(xp),
  };
}
