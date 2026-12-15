import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { addDays, daysBetween, formatDayKo, isDayKey, parseDayKey } from "../lib/date.ts";
import { comfortFor, COMFORTS } from "../lib/comfort.ts";
import { computeXp, DAY_XP_CAP, levelFor, levelProgress, MAX_LEVEL, XP } from "../lib/level.ts";
import { DAILY_COUNT, getMission, initialMissions, MAX_SWAPS, MISSIONS, swapMission } from "../lib/missions.ts";
import { moodSeries, moodTrend } from "../lib/mood.ts";
import { seededShuffle } from "../lib/random.ts";
import { buildCardContent } from "../lib/card.ts";
import {
  cleanText,
  computeStats,
  computeStreak,
  createState,
  holdUrge,
  releaseLetter,
  sanitizeState,
  setMood,
  swapTodayMission,
  todayMissions,
  toggleMission,
  updateProfile,
} from "../lib/state.ts";

const TODAY = "2026-12-14";

describe("date", () => {
  it("validates day keys", () => {
    assert.equal(isDayKey("2026-02-28"), true);
    assert.equal(isDayKey("2026-02-30"), false);
    assert.equal(isDayKey("2026-2-1"), false);
    assert.equal(isDayKey(20261214), false);
    assert.deepEqual(parseDayKey("2024-02-29"), [2024, 2, 29]);
  });

  it("counts calendar days across months, years and leap days", () => {
    assert.equal(daysBetween("2026-12-14", "2026-12-14"), 0);
    assert.equal(daysBetween("2026-11-30", "2026-12-01"), 1);
    assert.equal(daysBetween("2025-12-31", "2026-01-01"), 1);
    assert.equal(daysBetween("2024-02-28", "2024-03-01"), 2);
    assert.equal(daysBetween("2026-12-14", "2026-12-01"), -13);
    assert.equal(addDays("2026-12-31", 1), "2027-01-01");
    assert.equal(addDays("2026-03-01", -1), "2026-02-28");
  });

  it("formats Korean day labels", () => {
    assert.equal(formatDayKo("2026-12-14"), "12월 14일 (월)");
  });
});

describe("missions", () => {
  it("has unique ids", () => {
    assert.equal(new Set(MISSIONS.map((m) => m.id)).size, MISSIONS.length);
  });

  it("picks the same distinct missions for the same day", () => {
    const a = initialMissions(TODAY);
    assert.deepEqual(a, initialMissions(TODAY));
    assert.equal(a.length, DAILY_COUNT);
    const kinds = a.map((id) => getMission(id)!.kind);
    assert.equal(new Set(kinds).size, DAILY_COUNT, "kinds should not repeat");
  });

  it("varies between days", () => {
    const sets = new Set<string>();
    for (let i = 0; i < 10; i++) sets.add(initialMissions(addDays(TODAY, i)).join(","));
    assert.ok(sets.size >= 8);
  });

  it("never swaps in a mission already shown today", () => {
    const ids = initialMissions(TODAY);
    const seen: string[] = [];
    const cur = ids.slice();
    for (let i = 0; i < 5; i++) {
      const next = swapMission(TODAY, cur, seen, 0);
      assert.ok(next);
      assert.ok(!cur.includes(next!) && !seen.includes(next!));
      seen.push(cur[0]);
      cur[0] = next!;
    }
    assert.equal(swapMission(TODAY, cur, seen, 9), null);
  });

  it("shuffles deterministically without mutating input", () => {
    const src = [1, 2, 3, 4, 5];
    assert.deepEqual(seededShuffle(src, "x"), seededShuffle(src, "x"));
    assert.deepEqual(src, [1, 2, 3, 4, 5]);
  });
});

describe("level", () => {
  it("maps xp to levels", () => {
    assert.equal(levelFor(0).level, 1);
    assert.equal(levelFor(-5).level, 1);
    assert.equal(levelFor(NaN).level, 1);
    assert.equal(levelFor(39).level, 1);
    assert.equal(levelFor(40).level, 2);
    assert.equal(levelFor(1_000_000).level, MAX_LEVEL);
    assert.equal(levelFor(1_000_000).next, null);
  });

  it("reports progress within a level", () => {
    assert.equal(levelProgress(0), 0);
    assert.equal(levelProgress(20), 0.5);
    assert.equal(levelProgress(1_000_000), 1);
  });

  it("caps the daily bonus", () => {
    const base = { missionsDone: 0, moods: 0, letters: 0, urgesHeld: 0 };
    assert.equal(computeXp({ ...base, days: 10 }), 10 * XP.day);
    assert.equal(computeXp({ ...base, days: 999 }), DAY_XP_CAP * XP.day);
    assert.equal(
      computeXp({ missionsDone: 2, moods: 1, letters: 1, urgesHeld: 1, days: 0 }),
      2 * XP.mission + XP.mood + XP.letter + XP.urgeHeld,
    );
  });
});

describe("mood", () => {
  it("builds a 14-day series ending today", () => {
    const s = moodSeries({ [TODAY]: { level: 4 }, "2026-12-01": { level: 1 } }, TODAY, 14);
    assert.equal(s.length, 14);
    assert.equal(s[0].day, "2026-12-01");
    assert.equal(s[0].level, 1);
    assert.equal(s[13].level, 4);
    assert.equal(s[5].level, null);
  });

  it("detects an upward trend only with enough data", () => {
    assert.equal(moodTrend({ [TODAY]: { level: 5 } }, TODAY), null);
    const moods = {
      "2026-12-02": { level: 1 as const },
      "2026-12-03": { level: 2 as const },
      "2026-12-12": { level: 4 as const },
      "2026-12-13": { level: 5 as const },
    };
    assert.equal(moodTrend(moods, TODAY), "up");
  });
});

describe("comfort", () => {
  it("is stable per day and wraps with shift", () => {
    assert.equal(comfortFor(TODAY), comfortFor(TODAY));
    assert.equal(comfortFor(TODAY, COMFORTS.length), comfortFor(TODAY));
    assert.equal(comfortFor(TODAY, -1), comfortFor(TODAY, COMFORTS.length - 1));
  });
});

describe("state", () => {
  it("creates a state and rejects future breakup dates", () => {
    const s = createState(TODAY, { nickname: "  용식  ", breakupDay: "2026-12-01" });
    assert.equal(s.nickname, "용식");
    assert.equal(s.breakupDay, "2026-12-01");
    assert.equal(createState(TODAY, { breakupDay: "2026-12-20" }).breakupDay, null);
  });

  it("cleans text by code points", () => {
    assert.equal(cleanText("a\u0000b\n c", 10), "a b c");
    assert.equal(cleanText("😀".repeat(20), 12), "😀".repeat(12));
    assert.equal(cleanText(42, 5), "");
  });

  it("toggles and swaps missions", () => {
    let s = createState(TODAY);
    const [a, b] = todayMissions(s, TODAY).ids;
    s = toggleMission(s, TODAY, a);
    assert.deepEqual(s.missions[TODAY].done, [a]);
    // 끝낸 미션은 바꿀 수 없다
    assert.equal(swapTodayMission(s, TODAY, a), s);
    s = swapTodayMission(s, TODAY, b);
    assert.ok(!s.missions[TODAY].ids.includes(b));
    assert.deepEqual(s.missions[TODAY].skipped, [b]);
    s = toggleMission(s, TODAY, a);
    assert.deepEqual(s.missions[TODAY].done, []);
    // 모르는 미션은 무시
    assert.equal(toggleMission(s, TODAY, "nope"), s);
  });

  it("limits swaps per day", () => {
    let s = createState(TODAY);
    for (let i = 0; i < MAX_SWAPS + 2; i++) s = swapTodayMission(s, TODAY, todayMissions(s, TODAY).ids[0]);
    assert.equal(s.missions[TODAY].skipped.length, MAX_SWAPS);
  });

  it("computes stats", () => {
    let s = createState("2026-12-10", { breakupDay: "2026-12-04" });
    s = toggleMission(s, TODAY, todayMissions(s, TODAY).ids[0]);
    s = setMood(s, TODAY, 3, "그냥 그래");
    s = setMood(s, "2026-12-13", 2);
    s = releaseLetter(s, "2026-12-12");
    s = holdUrge(s, TODAY);
    const st = computeStats(s, TODAY);
    assert.equal(st.dday, 10);
    assert.equal(st.dayCount, 5);
    assert.equal(st.missionsDone, 1);
    assert.equal(st.todayDone, 1);
    assert.equal(st.moods, 2);
    assert.equal(st.letters, 1);
    assert.equal(st.urgesHeld, 1);
    assert.equal(st.streak, 3);
    assert.equal(st.xp, XP.mission + 2 * XP.mood + XP.letter + XP.urgeHeld + 10 * XP.day);
  });

  it("counts a streak up to yesterday when today is empty", () => {
    const active = new Set(["2026-12-12", "2026-12-13"]);
    assert.equal(computeStreak(active, TODAY), 2);
    assert.equal(computeStreak(new Set(["2026-12-11"]), TODAY), 0);
  });

  it("round-trips through JSON and sanitizes junk", () => {
    let s = createState(TODAY, { nickname: "나", breakupDay: "2026-11-01" });
    s = toggleMission(s, TODAY, todayMissions(s, TODAY).ids[1]);
    s = setMood(s, TODAY, 5, "좋아");
    assert.deepEqual(sanitizeState(JSON.parse(JSON.stringify(s))), s);

    assert.equal(sanitizeState(null), null);
    assert.equal(sanitizeState({ v: 2, startDay: TODAY }), null);
    const junk = sanitizeState({
      v: 1,
      startDay: TODAY,
      breakupDay: "어제",
      nickname: 3,
      missions: { [TODAY]: { ids: ["water", "fake", "water"], done: ["fake", "water"] }, bad: {} },
      moods: { [TODAY]: { level: 9 }, "2026-12-13": { level: 2, note: "x".repeat(100) } },
      letters: ["2026-12-01", "nope"],
      urgesHeld: "lots",
      theme: "neon",
    })!;
    assert.equal(junk.breakupDay, null);
    assert.equal(junk.nickname, "");
    assert.deepEqual(junk.missions[TODAY], { ids: ["water"], done: ["water"], skipped: [] });
    assert.equal(junk.missions.bad, undefined);
    assert.equal(junk.moods[TODAY], undefined);
    assert.equal(junk.moods["2026-12-13"].note.length, 60);
    assert.deepEqual(junk.letters, ["2026-12-01"]);
    assert.deepEqual(junk.urgesHeld, []);
    assert.equal(junk.theme, "dawn");
  });

  it("updates profile safely", () => {
    const s = createState(TODAY);
    assert.equal(updateProfile(s, TODAY, { breakupDay: "2030-01-01" }).breakupDay, null);
    assert.equal(updateProfile(s, TODAY, { breakupDay: "2026-10-10" }).breakupDay, "2026-10-10");
    assert.equal(updateProfile(s, TODAY, { theme: "night" }).theme, "night");
  });
});

describe("card", () => {
  it("never includes private notes and can hide the D-day", () => {
    let s = createState(TODAY, { nickname: "용식", breakupDay: "2026-12-01" });
    s = setMood(s, TODAY, 1, "비밀 메모");
    const st = computeStats(s, TODAY);
    const shown = buildCardContent(st, { nickname: s.nickname, showDday: true });
    assert.equal(shown.headline, "이별 D+13");
    assert.equal(shown.kicker, "용식의 글로우업 리포트");
    assert.ok(!JSON.stringify(shown).includes("비밀 메모"));
    const hidden = buildCardContent(st, { nickname: "", showDday: false });
    assert.equal(hidden.headline, "글로우업 1일째");
    assert.ok(!JSON.stringify(hidden).includes("D+"));
  });
});
