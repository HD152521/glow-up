"use client";

import { useState } from "react";

import { formatDayKo, parseDayKey } from "@/lib/date";
import { XP } from "@/lib/level";
import { MOODS, moodInfo, moodSeries, moodTrend } from "@/lib/mood";
import { NOTE_MAX, setMood, type AppState } from "@/lib/state";
import type { Apply } from "./Home";

const WEEK = ["일", "월", "화", "수", "목", "금", "토"];
const DAYS = 28;

function weekday(day: string) {
  const p = parseDayKey(day)!;
  return new Date(Date.UTC(p[0], p[1] - 1, p[2])).getUTCDay();
}

export function MoodTab({ state, today, apply }: { state: AppState; today: string; apply: Apply }) {
  const entry = state.moods[today];
  const [note, setNote] = useState(entry?.note ?? "");
  const info = entry ? moodInfo(entry.level) : undefined;
  const series = moodSeries(state.moods, today, DAYS);
  const trend = moodTrend(state.moods, today);
  const lead = weekday(series[0].day);
  const recorded = series.filter((d) => d.level !== null).length;
  const sunny = series.filter((d) => (d.level ?? 0) >= 4).length;

  const pick = (level: (typeof MOODS)[number]["level"]) => apply((s) => setMood(s, today, level, note), entry ? null : XP.mood);

  return (
    <main className="px-5 pt-[max(1.25rem,env(safe-area-inset-top))]">
      <header className="px-1 pt-3">
        <p className="text-[13px] font-semibold text-accent">{formatDayKo(today)}</p>
        <h1 className="mt-1 text-[28px] font-extrabold leading-tight tracking-[-0.03em]">오늘 마음 날씨는 어때?</h1>
      </header>

      <section className="card mt-6 p-4" aria-label="오늘 마음 날씨 고르기">
        <div className="grid grid-cols-5 gap-1.5" role="radiogroup" aria-label="마음 날씨">
          {MOODS.map((m) => {
            const selected = entry?.level === m.level;
            return (
              <button
                key={m.level}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => pick(m.level)}
                className={`flex flex-col items-center gap-1.5 rounded-2xl py-3 transition-all active:scale-95 ${
                  selected ? "bg-accent-soft ring-2 ring-accent" : entry ? "opacity-45" : ""
                }`}
              >
                <span className={`text-[34px] leading-none transition-transform ${selected ? "scale-110" : ""}`} aria-hidden="true">
                  {m.emoji}
                </span>
                <span className={`text-[12px] font-semibold ${selected ? "text-accent" : "text-muted"}`}>{m.label}</span>
              </button>
            );
          })}
        </div>

        {info && (
          <p key={info.level} className="fade-up mt-4 rounded-2xl bg-surface-2 px-4 py-3 text-[15px] font-semibold leading-relaxed">
            {info.reply}
          </p>
        )}

        <div className="mt-3 flex items-center gap-2">
          <input
            className="field py-3 text-[15px]"
            value={note}
            maxLength={NOTE_MAX}
            onChange={(e) => setNote(e.target.value)}
            onBlur={() => entry && note !== entry.note && apply((s) => setMood(s, today, entry.level, note), null)}
            placeholder={entry ? "한 줄 메모 남기기 (나만 봐)" : "날씨를 고르면 메모도 같이 저장돼"}
            aria-label="오늘 한 줄 메모"
          />
        </div>
      </section>

      <section className="mt-8" aria-labelledby="cal-title">
        <div className="flex items-end justify-between px-1">
          <h2 id="cal-title" className="section-title">
            최근 4주 날씨
          </h2>
          <p className="text-[13px] text-muted">
            {recorded}일 기록 · 맑은 날 {sunny}일
          </p>
        </div>
        <div className="card mt-3 p-4">
          <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold text-muted" aria-hidden="true">
            {WEEK.map((w) => (
              <span key={w}>{w}</span>
            ))}
          </div>
          <ol className="mt-2 grid grid-cols-7 gap-1.5" aria-label="최근 4주 마음 날씨">
            {Array.from({ length: lead }, (_, i) => (
              <li key={`pad${i}`} aria-hidden="true" />
            ))}
            {series.map((d) => {
              const mi = d.level ? moodInfo(d.level) : undefined;
              const isToday = d.day === today;
              const date = Number(d.day.slice(8));
              return (
                <li
                  key={d.day}
                  className={`relative flex aspect-square flex-col items-center justify-center rounded-xl ${mi ? "bg-surface-2" : ""} ${isToday ? "ring-2 ring-accent" : ""}`}
                >
                  <span className={`absolute left-1.5 top-1 text-[9px] font-semibold ${isToday ? "text-accent" : mi ? "text-muted" : "text-muted opacity-60"}`} aria-hidden="true">
                    {date}
                  </span>
                  {mi ? (
                    <span className="mt-1.5 text-[19px] leading-none" aria-hidden="true">
                      {mi.emoji}
                    </span>
                  ) : null}
                  <span className="sr-only">
                    {formatDayKo(d.day)} {mi ? mi.label : "기록 없음"}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
        <p className="mt-3 px-1 text-[14px] leading-relaxed text-muted">
          {trend === "up" && "지난주보다 확실히 맑아지고 있어. 잘하고 있는 거야 ☀️"}
          {trend === "down" && "요즘 좀 흐리네. 그런 주도 있어. 쉬엄쉬엄 가자."}
          {trend === "flat" && "지난주랑 비슷하게 버티는 중. 버티는 것도 실력이야."}
          {trend === null && "매일 기록하면 마음이 어떻게 바뀌는지 보여줄게."}
        </p>
      </section>
    </main>
  );
}
