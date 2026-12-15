"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Flame, RefreshCw, Share2 } from "lucide-react";

import { comfortFor } from "@/lib/comfort";
import { formatDayKo } from "@/lib/date";
import { XP } from "@/lib/level";
import { getMission, MAX_SWAPS } from "@/lib/missions";
import { swapTodayMission, todayMissions, toggleMission, type AppState, type Stats } from "@/lib/state";
import type { Apply, Open } from "./Home";
import { LevelRing } from "./LevelRing";

interface Props {
  state: AppState;
  today: string;
  stats: Stats;
  apply: Apply;
  onOpen: (o: Open) => void;
}

export function TodayTab({ state, today, stats, apply, onOpen }: Props) {
  const [shift, setShift] = useState(0);
  const showDday = state.breakupDay !== null && !state.hideDday;
  const toNext = stats.level.next === null ? null : stats.level.next - stats.xp;

  return (
    <main>
      {/* 히어로 */}
      <section className="hero relative overflow-hidden rounded-b-[36px] px-6 pb-7 pt-[max(1rem,env(safe-area-inset-top))]" aria-label="나의 글로우업">
        <span className="pointer-events-none absolute -right-16 -top-20 size-64 rounded-full bg-white/20 blur-2xl" aria-hidden="true" />
        <span className="pointer-events-none absolute -bottom-24 -left-10 size-56 rounded-full bg-white/10 blur-2xl" aria-hidden="true" />
        <svg className="pointer-events-none absolute right-8 top-24 size-5 text-white/80" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 0l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill="currentColor" />
        </svg>

        <div className="relative flex h-12 items-center justify-between">
          <p className="text-[17px] font-extrabold tracking-tight">다시, 나</p>
          <button type="button" className="icon-btn -mr-2 text-white/90 hover:bg-white/15 hover:text-white" aria-label="공유 카드 만들기" onClick={() => onOpen("share")}>
            <Share2 className="size-5" aria-hidden="true" />
          </button>
        </div>

        <div className="relative mt-5">
          <p className="text-[14px] font-medium text-white/80">
            {formatDayKo(today)} · {state.nickname ? `${state.nickname}의 ` : ""}
            {showDday ? "이별 후" : "글로우업"}
          </p>
          <p className="tabular mt-1 text-[64px] font-black leading-[1.02] tracking-[-0.04em]">
            {showDday ? `D+${stats.dday}` : `${stats.dayCount}일째`}
          </p>
        </div>

        <div className="glass relative mt-6 flex items-center gap-4 rounded-[26px] p-4">
          <LevelRing progress={stats.progress} emoji={stats.level.emoji} light />
          <div className="min-w-0 flex-1">
            <p className="text-[12px] font-bold tracking-wide text-white/80">LV.{stats.level.level}</p>
            <p className="truncate text-[19px] font-bold">{stats.level.name}</p>
            <p className="mt-0.5 text-[13px] text-white/80">{toNext === null ? "만렙 달성! 이미 충분히 빛나" : `다음 레벨까지 ${toNext} XP`}</p>
          </div>
          {stats.streak > 1 && (
            <span className="flex shrink-0 items-center gap-1 self-start rounded-full bg-white/20 px-2.5 py-1 text-[12px] font-bold">
              <Flame className="size-3.5" aria-hidden="true" />
              {stats.streak}일
            </span>
          )}
        </div>
      </section>

      {/* 오늘의 한마디 */}
      <section className="px-6 pt-7" aria-label="오늘의 한마디">
        <p className="text-[13px] font-semibold text-accent">오늘의 한마디</p>
        <p key={shift} className="fade-up mt-1.5 text-[21px] font-bold leading-[1.45] tracking-[-0.02em]">
          {comfortFor(today, shift)}
        </p>
        <button type="button" onClick={() => setShift((n) => n + 1)} className="mt-2 inline-flex items-center gap-1 text-[13px] font-semibold text-muted">
          <RefreshCw className="size-3.5" aria-hidden="true" /> 다른 말 듣기
        </button>
      </section>

      <Missions state={state} today={today} apply={apply} />

      {/* 편지 / 연락 참기 */}
      <section className="mt-8 px-5" aria-labelledby="tools-title">
        <h2 id="tools-title" className="section-title px-1">
          마음이 복잡할 때
        </h2>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <ToolTile
            bg="var(--tile-letter)"
            emoji="💌"
            title="안 보내는 편지"
            desc="하고 싶은 말 쓰고 날려버리기"
            count={`${stats.letters}통 날려 보냄`}
            onClick={() => onOpen("letter")}
          />
          <ToolTile
            bg="var(--tile-urge)"
            emoji="📵"
            title="연락하고 싶어"
            desc="보내기 전에 10분만 같이 버티기"
            count={`${stats.urgesHeld}번 참았어`}
            onClick={() => onOpen("urge")}
          />
        </div>
      </section>
    </main>
  );
}

function ToolTile({ bg, emoji, title, desc, count, onClick }: { bg: string; emoji: string; title: string; desc: string; count: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="relative flex min-h-44 flex-col items-start overflow-hidden rounded-[26px] p-4 text-left transition-transform active:scale-[0.98]"
      style={{ background: bg, color: "var(--tile-ink)" }}
    >
      <ArrowUpRight className="absolute right-3.5 top-3.5 size-5 opacity-40" aria-hidden="true" />
      <span className="text-[34px] leading-none" aria-hidden="true">
        {emoji}
      </span>
      <span className="mt-auto pt-4 text-[17px] font-bold tracking-tight">{title}</span>
      <span className="mt-1 text-[13px] leading-snug opacity-65">{desc}</span>
      <span className="tabular mt-3 rounded-full px-2.5 py-1 text-[12px] font-bold" style={{ background: "color-mix(in srgb, var(--surface) 55%, transparent)" }}>
        {count}
      </span>
    </button>
  );
}

function Missions({ state, today, apply }: { state: AppState; today: string; apply: Apply }) {
  const cur = todayMissions(state, today);
  const swapsLeft = MAX_SWAPS - cur.skipped.length;
  const allDone = cur.done.length === cur.ids.length;

  return (
    <section className="mt-8 px-5" aria-labelledby="missions-title">
      <div className="flex items-end justify-between px-1">
        <div>
          <h2 id="missions-title" className="section-title">
            오늘의 미션
          </h2>
          <p className="mt-0.5 text-[13px] text-muted">하나만 해도 충분해</p>
        </div>
        <p className="tabular text-[15px] font-bold">
          <span className="text-accent">{cur.done.length}</span>
          <span className="text-muted"> / {cur.ids.length}</span>
        </p>
      </div>

      <div className="mt-3 flex gap-1.5 px-1" aria-hidden="true">
        {cur.ids.map((id, i) => (
          <span key={i} className={`h-1.5 flex-1 rounded-full transition-colors ${i < cur.done.length ? "grad-fill" : "bg-track"}`} />
        ))}
      </div>

      <ul className="card mt-4 divide-y divide-[var(--border)] overflow-hidden">
        {cur.ids.map((id) => {
          const m = getMission(id);
          if (!m) return null;
          const done = cur.done.includes(id);
          return (
            <li key={id} className="flex items-center">
              <button
                type="button"
                aria-pressed={done}
                onClick={() => apply((s) => toggleMission(s, today, id), done ? null : XP.mission)}
                className="flex min-h-[4.25rem] flex-1 items-center gap-3.5 py-3 pl-4 pr-2 text-left"
              >
                <span className={`grid size-11 shrink-0 place-items-center rounded-2xl text-[22px] transition-opacity ${done ? "bg-ok-soft opacity-60" : "bg-surface-2"}`} aria-hidden="true">
                  {m.emoji}
                </span>
                <span className={`flex-1 text-[15px] font-semibold leading-snug ${done ? "text-muted line-through decoration-[1.5px]" : ""}`}>{m.text}</span>
              </button>
              {!done && swapsLeft > 0 && (
                <button
                  type="button"
                  className="grid size-10 shrink-0 place-items-center rounded-full text-muted hover:bg-surface-2"
                  onClick={() => apply((s) => swapTodayMission(s, today, id), null)}
                  aria-label={`'${m.text}' 다른 미션으로 바꾸기`}
                >
                  <RefreshCw className="size-4" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                tabIndex={-1}
                aria-hidden="true"
                onClick={() => apply((s) => toggleMission(s, today, id), done ? null : XP.mission)}
                className="mr-4 grid size-8 shrink-0 place-items-center"
              >
                <span className={`grid size-7 place-items-center rounded-full ${done ? "pop grad-fill text-white" : "border-2 border-line"}`}>
                  {done && <Check className="size-4" strokeWidth={3.2} />}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {allDone ? (
        <p className="pop mt-3 text-center text-[14px] font-bold text-ok">오늘 미션 올클! 오늘의 너, 진짜 멋있다 🎉</p>
      ) : (
        swapsLeft > 0 && <p className="mt-2.5 px-1 text-[12px] text-muted">힘든 미션은 ↻ 눌러서 바꿔도 돼 (오늘 {swapsLeft}번 남음)</p>
      )}
    </section>
  );
}
