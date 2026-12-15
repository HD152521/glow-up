import { seededShuffle } from "./random.ts";

export type MissionKind = "body" | "space" | "people" | "fun" | "mind";

export interface Mission {
  id: string;
  emoji: string;
  text: string;
  kind: MissionKind;
}

/** 작고 금방 끝나는 회복 미션. 전 연인 관련 미션은 일부러 넣지 않았다. */
export const MISSIONS: readonly Mission[] = [
  { id: "water", emoji: "💧", text: "물 두 잔 마시기", kind: "body" },
  { id: "sun", emoji: "☀️", text: "햇빛 10분 쬐기", kind: "body" },
  { id: "walk", emoji: "🚶", text: "동네 한 바퀴 산책하기", kind: "body" },
  { id: "stretch", emoji: "🧘", text: "5분 스트레칭하기", kind: "body" },
  { id: "shower", emoji: "🛁", text: "따뜻하게 씻고 좋은 향 바르기", kind: "body" },
  { id: "meal", emoji: "🍚", text: "제대로 된 밥 한 끼 먹기", kind: "body" },
  { id: "fruit", emoji: "🍊", text: "과일 하나 챙겨 먹기", kind: "body" },
  { id: "sleep", emoji: "🌙", text: "오늘은 자정 전에 눕기", kind: "body" },
  { id: "stairs", emoji: "🪜", text: "엘리베이터 대신 계단 타기", kind: "body" },
  { id: "dance", emoji: "💃", text: "노래 한 곡 틀고 대충 춤추기", kind: "body" },
  { id: "window", emoji: "🪟", text: "창문 열고 환기하기", kind: "space" },
  { id: "bed", emoji: "🛏️", text: "이불 개고 침대 정리하기", kind: "space" },
  { id: "desk", emoji: "🧹", text: "책상 위 하나만 치우기", kind: "space" },
  { id: "laundry", emoji: "🧺", text: "빨래 한 번 돌리기", kind: "space" },
  { id: "plant", emoji: "🪴", text: "방에 초록색 하나 들이기", kind: "space" },
  { id: "photos", emoji: "📦", text: "보기 힘든 물건 하나 상자에 넣어두기", kind: "space" },
  { id: "wallpaper", emoji: "🖼️", text: "폰 배경화면 바꾸기", kind: "space" },
  { id: "friend", emoji: "💬", text: "친구한테 안부 톡 보내기", kind: "people" },
  { id: "family", emoji: "📞", text: "가족한테 전화 한 통 하기", kind: "people" },
  { id: "meet", emoji: "🥂", text: "이번 주에 만날 약속 하나 잡기", kind: "people" },
  { id: "thanks", emoji: "🙏", text: "고마운 사람한테 고맙다고 말하기", kind: "people" },
  { id: "compliment", emoji: "🌼", text: "누군가 칭찬해주기", kind: "people" },
  { id: "playlist", emoji: "🎧", text: "신나는 노래로 새 플레이리스트 만들기", kind: "fun" },
  { id: "movie", emoji: "🍿", text: "웃긴 영화나 예능 한 편 보기", kind: "fun" },
  { id: "cafe", emoji: "☕", text: "안 가본 카페 가보기", kind: "fun" },
  { id: "snack", emoji: "🍰", text: "나한테 맛있는 디저트 사주기", kind: "fun" },
  { id: "hobby", emoji: "🎨", text: "예전에 좋아하던 취미 10분 하기", kind: "fun" },
  { id: "book", emoji: "📖", text: "책 10쪽 읽기", kind: "fun" },
  { id: "learn", emoji: "🧠", text: "배워보고 싶었던 거 하나 검색해보기", kind: "fun" },
  { id: "trip", emoji: "🧳", text: "가고 싶은 여행지 하나 찜하기", kind: "fun" },
  { id: "photo", emoji: "📸", text: "오늘 예쁜 거 하나 찍기", kind: "fun" },
  { id: "cook", emoji: "🍳", text: "간단한 요리 하나 해보기", kind: "fun" },
  { id: "breathe", emoji: "🫧", text: "4초 들이쉬고 6초 내쉬기 다섯 번", kind: "mind" },
  { id: "three", emoji: "📝", text: "오늘 괜찮았던 일 세 가지 적기", kind: "mind" },
  { id: "mute", emoji: "🔕", text: "자꾸 보게 되는 SNS 하루 쉬기", kind: "mind" },
  { id: "proud", emoji: "🏅", text: "내가 잘하는 거 하나 떠올리기", kind: "mind" },
  { id: "cry", emoji: "🥲", text: "울고 싶으면 참지 말고 울기", kind: "mind" },
  { id: "future", emoji: "🔭", text: "1년 뒤 나한테 하고 싶은 말 한 줄", kind: "mind" },
  { id: "nophone", emoji: "📵", text: "잠들기 전 30분 폰 내려놓기", kind: "mind" },
  { id: "mirror", emoji: "🪞", text: "거울 보고 '수고했어' 말하기", kind: "mind" },
];

export const DAILY_COUNT = 3;
/** 하루에 바꿀 수 있는 미션 수 */
export const MAX_SWAPS = 3;

const BY_ID = new Map(MISSIONS.map((m) => [m.id, m]));

export function getMission(id: string): Mission | undefined {
  return BY_ID.get(id);
}

/** 그날의 미션 후보 순서. 같은 날엔 언제 열어도 같다. */
function dailyOrder(day: string): string[] {
  return seededShuffle(MISSIONS, `glow-up:${day}`).map((m) => m.id);
}

/** 그날의 기본 미션 (종류가 겹치지 않게 고른다) */
export function initialMissions(day: string): string[] {
  const order = dailyOrder(day);
  const picked: string[] = [];
  const kinds = new Set<MissionKind>();
  for (const id of order) {
    const kind = BY_ID.get(id)!.kind;
    if (kinds.has(kind)) continue;
    picked.push(id);
    kinds.add(kind);
    if (picked.length === DAILY_COUNT) break;
  }
  return picked;
}

/**
 * index번째 미션을 다른 걸로 바꾼다. 오늘 이미 나왔던 건 다시 안 나온다.
 * 더 바꿀 수 없으면 null.
 */
export function swapMission(day: string, current: readonly string[], seen: readonly string[], index: number): string | null {
  if (index < 0 || index >= current.length) return null;
  const used = new Set([...current, ...seen]);
  const next = dailyOrder(day)
    .slice()
    .reverse()
    .find((id) => !used.has(id));
  return next ?? null;
}
