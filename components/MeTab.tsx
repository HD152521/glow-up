"use client";

import { useId, useState } from "react";
import { ChevronRight, Lock, Moon, Share2, Sun } from "lucide-react";

import { daysBetween, isDayKey } from "@/lib/date";
import { NICKNAME_MAX, updateProfile, type AppState, type Stats } from "@/lib/state";
import { saveState, updateState } from "@/lib/store";
import type { Open } from "./Home";
import { LevelRing } from "./LevelRing";
import { SupportNote } from "./SupportNote";

interface Props {
  state: AppState;
  today: string;
  stats: Stats;
  onOpen: (o: Open) => void;
  onToast: (msg: string) => void;
}

export function MeTab({ state, today, stats, onOpen, onToast }: Props) {
  const [nickname, setNickname] = useState(state.nickname);
  const [date, setDate] = useState(state.breakupDay ?? "");
  const [confirmReset, setConfirmReset] = useState(false);
  const nickId = useId();
  const dateId = useId();
  const dateOk = date === "" || (isDayKey(date) && daysBetween(date, today) >= 0);

  const saveNickname = () => {
    if (nickname.trim() === state.nickname) return;
    updateState((s) => updateProfile(s, today, { nickname }));
    onToast("닉네임 바꿨어");
  };
  const saveDate = (v: string) => {
    setDate(v);
    if (v !== "" && !(isDayKey(v) && daysBetween(v, today) >= 0)) return;
    updateState((s) => updateProfile(s, today, { breakupDay: v || null }));
  };

  const statTiles = [
    { label: "끝낸 미션", value: stats.missionsDone, unit: "개" },
    { label: "연락 참기", value: stats.urgesHeld, unit: "번" },
    { label: "날려 보낸 편지", value: stats.letters, unit: "통" },
    { label: "마음 기록", value: stats.moods, unit: "일" },
  ];

  return (
    <main className="px-5 pt-[max(1.25rem,env(safe-area-inset-top))]">
      <header className="flex items-center gap-4 px-1 pt-3">
        <LevelRing progress={stats.progress} emoji={stats.level.emoji} size={76} />
        <div className="min-w-0">
          <p className="truncate text-[24px] font-extrabold tracking-[-0.03em]">{state.nickname || "나"}</p>
          <p className="text-[14px] text-muted">
            Lv.{stats.level.level} {stats.level.name} · {stats.xp} XP
          </p>
        </div>
      </header>

      <section className="mt-6 grid grid-cols-2 gap-3" aria-label="내 기록">
        {statTiles.map((t) => (
          <div key={t.label} className="card px-4 py-4">
            <p className="text-[13px] font-medium text-muted">{t.label}</p>
            <p className="tabular mt-1 text-[28px] font-extrabold leading-none tracking-tight">
              {t.value}
              <span className="ml-0.5 text-[15px] font-bold text-muted">{t.unit}</span>
            </p>
          </div>
        ))}
      </section>

      <button type="button" onClick={() => onOpen("share")} className="btn btn-grad mt-4 min-h-14 w-full rounded-[20px] text-[16px]">
        <Share2 className="size-[18px]" aria-hidden="true" /> 내 글로우업 카드 만들기
      </button>

      <h2 className="section-title mt-9 px-1">설정</h2>
      <div className="card mt-3 divide-y divide-[var(--border)] overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3">
          <label htmlFor={nickId} className="w-20 shrink-0 text-[15px] font-semibold">
            닉네임
          </label>
          <input
            id={nickId}
            className="min-w-0 flex-1 bg-transparent py-1.5 text-right text-[15px] outline-none placeholder:text-muted"
            value={nickname}
            maxLength={NICKNAME_MAX}
            onChange={(e) => setNickname(e.target.value)}
            onBlur={saveNickname}
            onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
            placeholder="비워둬도 돼"
          />
        </div>
        <div className="px-4 py-3">
          <div className="flex items-center gap-3">
            <label htmlFor={dateId} className="w-20 shrink-0 text-[15px] font-semibold">
              헤어진 날
            </label>
            <input
              id={dateId}
              type="date"
              className="min-w-0 flex-1 bg-transparent py-1.5 text-right text-[15px] outline-none"
              value={date}
              max={today}
              onChange={(e) => saveDate(e.target.value)}
              aria-invalid={!dateOk}
            />
            {date && (
              <button type="button" className="shrink-0 text-[13px] font-semibold text-muted" onClick={() => saveDate("")}>
                지우기
              </button>
            )}
          </div>
          {!dateOk && <p className="mt-1 text-[13px] text-accent">오늘이나 그 전 날짜로 골라줘.</p>}
        </div>
        <div className="flex items-center gap-3 px-4 py-3.5">
          <span id="hide-dday" className="flex-1 text-[15px] font-semibold">
            D+ 대신 &lsquo;며칠째&rsquo;로 보기
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={state.hideDday}
            aria-labelledby="hide-dday"
            className="switch"
            onClick={() => updateState((s) => updateProfile(s, today, { hideDday: !s.hideDday }))}
          />
        </div>
        <div className="flex items-center gap-3 px-4 py-3">
          <span className="flex-1 text-[15px] font-semibold">화면</span>
          <div className="flex rounded-full bg-surface-2 p-1" role="radiogroup" aria-label="화면 테마">
            {(
              [
                { id: "dawn", label: "아침", Icon: Sun },
                { id: "night", label: "밤", Icon: Moon },
              ] as const
            ).map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={state.theme === id}
                onClick={() => updateState((s) => updateProfile(s, today, { theme: id }))}
                className={`flex items-center gap-1 rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-colors ${
                  state.theme === id ? "bg-surface text-fg shadow-sm" : "text-muted"
                }`}
              >
                <Icon className="size-3.5" aria-hidden="true" /> {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-start gap-2.5 px-1 text-[13px] leading-relaxed text-muted">
        <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
        <p>모든 기록은 이 브라우저에만 있어. 서버로 보내지 않고, 편지 내용은 아예 저장하지 않아.</p>
      </div>

      <div className="mt-8">
        <SupportNote />
      </div>

      <div className="mt-6">
        {confirmReset ? (
          <div className="card px-4 py-4">
            <p className="text-[15px] font-semibold">모든 기록을 지울까? 되돌릴 수 없어.</p>
            <div className="mt-3 flex gap-2">
              <button type="button" className="btn btn-ghost flex-1" onClick={() => setConfirmReset(false)}>
                아니
              </button>
              <button type="button" className="btn btn-danger flex-1" onClick={() => saveState(null)}>
                다 지우기
              </button>
            </div>
          </div>
        ) : (
          <button type="button" className="flex w-full items-center justify-between px-1 py-2 text-[14px] text-muted" onClick={() => setConfirmReset(true)}>
            기록 모두 지우고 처음부터
            <ChevronRight className="size-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </main>
  );
}
