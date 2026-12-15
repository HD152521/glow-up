import type { Stats } from "./state.ts";

export type CardTheme = "sunset" | "dawn" | "mint";

export interface CardPalette {
  id: CardTheme;
  label: string;
  bg: [string, string, string];
  ink: string;
  sub: string;
  accent: string;
  chip: string;
}

export const CARD_THEMES: readonly CardPalette[] = [
  { id: "sunset", label: "노을", bg: ["#ffb199", "#ff8fab", "#a78bfa"], ink: "#2b1430", sub: "rgba(43,20,48,0.66)", accent: "#ffffff", chip: "rgba(255,255,255,0.42)" },
  { id: "dawn", label: "새벽", bg: ["#1e1b4b", "#4c1d95", "#f472b6"], ink: "#fff7fb", sub: "rgba(255,247,251,0.72)", accent: "#fbcfe8", chip: "rgba(255,255,255,0.14)" },
  { id: "mint", label: "새싹", bg: ["#d9f99d", "#99f6e4", "#bae6fd"], ink: "#0f2b25", sub: "rgba(15,43,37,0.66)", accent: "#ffffff", chip: "rgba(255,255,255,0.5)" },
];

export function cardPalette(id: CardTheme): CardPalette {
  return CARD_THEMES.find((t) => t.id === id) ?? CARD_THEMES[0];
}

export interface CardContent {
  kicker: string;
  headline: string;
  levelLine: string;
  tagline: string;
  stats: { label: string; value: string }[];
  footer: string;
}

/**
 * 공유 카드 문구. 기분 메모·편지 내용·이별 사유 같은 개인 기록은 넣지 않는다.
 */
export function buildCardContent(stats: Stats, opts: { nickname: string; showDday: boolean }): CardContent {
  const who = opts.nickname ? `${opts.nickname}의` : "나의";
  const headline =
    opts.showDday && stats.dday !== null ? `이별 D+${stats.dday}` : `글로우업 ${stats.dayCount}일째`;
  return {
    kicker: `${who} 글로우업 리포트`,
    headline,
    levelLine: `Lv.${stats.level.level} ${stats.level.emoji} ${stats.level.name}`,
    tagline: "천천히, 그래도 분명히 나아지는 중",
    stats: [
      { label: "끝낸 미션", value: `${stats.missionsDone}개` },
      { label: "연락 참기", value: `${stats.urgesHeld}번` },
      { label: "날려 보낸 편지", value: `${stats.letters}통` },
      { label: "연속 기록", value: `${stats.streak}일` },
    ],
    footer: "다시, 나 · 이별 후 글로우업 다이어리",
  };
}
