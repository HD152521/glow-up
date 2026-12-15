"use client";

import { useId, useState } from "react";
import { ChevronLeft, Lock } from "lucide-react";

import { daysBetween, isDayKey } from "@/lib/date";
import { NICKNAME_MAX } from "@/lib/state";
import { SupportNote } from "./SupportNote";

interface Props {
  today: string;
  notice: string | null;
  onStart: (opts: { nickname: string; breakupDay: string | null }) => void;
}

export function Onboarding({ today, notice, onStart }: Props) {
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [nickname, setNickname] = useState("");
  const [date, setDate] = useState(today);
  const [skipDate, setSkipDate] = useState(false);
  const nickId = useId();
  const dateId = useId();

  const dateOk = skipDate || (isDayKey(date) && daysBetween(date, today) >= 0);
  const days = !skipDate && dateOk ? daysBetween(date, today) : null;

  if (step === 0) {
    return (
      <main className="hero relative flex min-h-dvh flex-col overflow-hidden px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1.5rem,env(safe-area-inset-top))]">
        <span className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-white/20 blur-3xl" aria-hidden="true" />
        <span className="pointer-events-none absolute -bottom-32 -left-20 size-80 rounded-full bg-white/10 blur-3xl" aria-hidden="true" />
        <div className="relative mx-auto flex w-full max-w-md flex-1 flex-col">
          {notice && (
            <p role="alert" className="glass rounded-2xl px-4 py-3 text-[14px] font-semibold">
              {notice}
            </p>
          )}
          <div className="flex flex-1 flex-col justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icon.svg" alt="" width={88} height={88} className="float size-[88px] rounded-[26px] shadow-2xl shadow-black/20" />
            <p className="mt-8 text-[15px] font-semibold text-white/85">이별 후 글로우업 다이어리</p>
            <h1 className="mt-1 text-[52px] font-black leading-[1.05] tracking-[-0.045em]">다시, 나</h1>
            <p className="mt-5 text-[18px] font-medium leading-relaxed text-white/90">
              헤어졌구나. 고생 많았어.
              <br />
              오늘부터 아주 작은 것부터,
              <br />
              천천히 다시 나로 돌아가 보자.
            </p>
            <ul className="mt-8 space-y-2.5 text-[15px] font-medium text-white/90">
              <li>✅ 하루 3개, 작은 회복 미션</li>
              <li>💌 보내지 않고 날려버리는 편지</li>
              <li>📵 연락하고 싶을 때 10분 버티기</li>
            </ul>
          </div>
          <button type="button" className="btn btn-white min-h-14 w-full rounded-[20px] text-[17px] shadow-xl shadow-black/10" onClick={() => setStep(1)}>
            시작하기
          </button>
          <p className="mt-4 flex items-center justify-center gap-1.5 text-[12px] text-white/80">
            <Lock className="size-3" aria-hidden="true" /> 기록은 이 브라우저에만 저장돼. 어디에도 안 보내.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(0.75rem,env(safe-area-inset-top))]">
      <div className="flex h-12 items-center justify-between">
        <button type="button" className="icon-btn -ml-3" aria-label="뒤로" onClick={() => setStep(step === 2 ? 1 : 0)}>
          <ChevronLeft className="size-6" aria-hidden="true" />
        </button>
        <div className="flex gap-1.5" aria-label={`${step}/2 단계`}>
          {[1, 2].map((n) => (
            <span key={n} className={`h-1.5 w-6 rounded-full ${n <= step ? "grad-fill" : "bg-track"}`} />
          ))}
        </div>
        <span className="w-11" />
      </div>

      {step === 1 ? (
        <form
          className="fade-up flex flex-1 flex-col"
          onSubmit={(e) => {
            e.preventDefault();
            setStep(2);
          }}
        >
          <label htmlFor={nickId} className="mt-8 block text-[28px] font-extrabold leading-snug tracking-[-0.03em]">
            뭐라고 불러줄까?
          </label>
          <p className="mt-2 text-[15px] text-muted">닉네임도 좋아. 비워둬도 괜찮아.</p>
          <input
            id={nickId}
            className="mt-8 w-full border-b-2 border-line bg-transparent pb-3 text-[24px] font-bold outline-none transition-colors placeholder:text-muted/60 focus:border-accent"
            value={nickname}
            maxLength={NICKNAME_MAX}
            onChange={(e) => setNickname(e.target.value)}
            placeholder="예: 용감한 고양이"
            autoComplete="nickname"
            autoFocus
          />
          <div className="mt-auto pt-8">
            <button type="submit" className="btn btn-grad min-h-14 w-full rounded-[20px] text-[17px]">
              {nickname.trim() ? "다음" : "그냥 넘어갈래"}
            </button>
          </div>
        </form>
      ) : (
        <form
          className="fade-up flex flex-1 flex-col"
          onSubmit={(e) => {
            e.preventDefault();
            if (dateOk) onStart({ nickname, breakupDay: skipDate ? null : date });
          }}
        >
          <label htmlFor={dateId} className="mt-8 block text-[28px] font-extrabold leading-snug tracking-[-0.03em]">
            {nickname.trim() ? `${nickname.trim()}, ` : ""}언제 헤어졌어?
          </label>
          <p className="mt-2 text-[15px] text-muted">그날부터 하루하루 같이 세어줄게.</p>
          <input
            id={dateId}
            type="date"
            className="mt-8 w-full border-b-2 border-line bg-transparent pb-3 text-[24px] font-bold outline-none transition-colors focus:border-accent disabled:opacity-30"
            value={date}
            max={today}
            disabled={skipDate}
            onChange={(e) => setDate(e.target.value)}
            aria-invalid={!dateOk}
          />
          <p className="mt-3 min-h-6 text-[15px] font-semibold text-accent">
            {!dateOk
              ? "오늘이나 그 전 날짜로 골라줘."
              : days === null
                ? ""
                : days === 0
                  ? "오늘이구나. 여기 온 것만으로도 대단해."
                  : `벌써 ${days}일 버텼네. 잘하고 있어.`}
          </p>
          <label className="mt-4 flex cursor-pointer items-center gap-3 rounded-2xl bg-surface-2 px-4 py-3.5 text-[15px]">
            <input type="checkbox" className="size-5 accent-[var(--accent)]" checked={skipDate} onChange={(e) => setSkipDate(e.target.checked)} />
            날짜는 떠올리고 싶지 않아
          </label>
          <div className="mt-auto space-y-4 pt-8">
            <button type="submit" className="btn btn-grad min-h-14 w-full rounded-[20px] text-[17px]" disabled={!dateOk}>
              글로우업 시작하기
            </button>
            <SupportNote compact />
          </div>
        </form>
      )}
    </main>
  );
}
