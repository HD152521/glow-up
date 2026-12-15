"use client";

import { useEffect, useState } from "react";

import { URGE_IDEAS, URGE_SECONDS } from "@/lib/comfort";
import Dialog from "./Dialog";

type Phase = "intro" | "timer" | "finished" | "held" | "still";

interface Props {
  open: boolean;
  onClose: () => void;
  onHeld: () => void;
}

function fmt(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

/** 연락하고 싶을 때 누르는 버튼. 10분만 같이 버티고, 결과는 판단하지 않는다. */
export function UrgeDialog({ open, onClose, onHeld }: Props) {
  const [phase, setPhase] = useState<Phase>("intro");
  const [startedAt, setStartedAt] = useState(0);
  const [now, setNow] = useState(0);
  const [idea, setIdea] = useState(0);

  const remaining = phase === "timer" ? Math.max(0, URGE_SECONDS - Math.floor((now - startedAt) / 1000)) : URGE_SECONDS;

  useEffect(() => {
    if (phase !== "timer") return;
    const tick = () => {
      const t = Date.now();
      setNow(t);
      if (t - startedAt >= URGE_SECONDS * 1000) setPhase("finished");
    };
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [phase, startedAt]);

  // 20초마다 다른 할 거리
  useEffect(() => {
    if (phase !== "timer") return;
    const id = setInterval(() => setIdea((i) => i + 1), 20_000);
    return () => clearInterval(id);
  }, [phase]);

  const close = () => {
    setPhase("intro");
    onClose();
  };

  const start = () => {
    const t = Date.now();
    setStartedAt(t);
    setNow(t);
    setIdea(Math.floor(Math.random() * URGE_IDEAS.length));
    setPhase("timer");
  };

  const held = () => {
    onHeld();
    setPhase("held");
  };

  const pct = 1 - remaining / URGE_SECONDS;
  const R = 70;
  const C = 2 * Math.PI * R;

  return (
    <Dialog open={open} onClose={close} title="연락하고 싶어?" description="그 마음 당연해. 보내기 전에 딱 10분만 나랑 같이 있자.">
      {phase === "intro" && (
        <div className="py-2 text-center">
          <p className="text-6xl" aria-hidden="true">
            📱
          </p>
          <p className="mt-4 text-[16px] leading-relaxed">
            지금 보내고 싶은 그 메시지,
            <br />
            10분 뒤에도 보내고 싶으면 그때 다시 생각해보자.
          </p>
          <button type="button" className="btn btn-primary mt-6 w-full" onClick={start}>
            10분 버티기 시작
          </button>
        </div>
      )}

      {phase === "timer" && (
        <div className="text-center">
          <div className="relative mx-auto size-44">
            <svg viewBox="0 0 160 160" className="size-full -rotate-90" aria-hidden="true">
              <circle cx="80" cy="80" r={R} fill="none" stroke="var(--track)" strokeWidth="10" />
              <circle
                cx="80"
                cy="80"
                r={R}
                fill="none"
                stroke="var(--accent)"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={C}
                strokeDashoffset={C * (1 - pct)}
                style={{ transition: "stroke-dashoffset 1s linear" }}
              />
            </svg>
            <div className="absolute inset-0 grid place-items-center">
              <span className="tabular text-[38px] font-extrabold" role="timer" aria-live="off">
                {fmt(remaining)}
              </span>
            </div>
          </div>
          <div className="mt-5 rounded-2xl bg-surface-2 px-4 py-4">
            <p className="text-[12px] font-semibold text-muted">그동안 이거 해볼래?</p>
            <p key={idea} className="fade-up mt-1 text-[17px] font-bold">
              {URGE_IDEAS[idea % URGE_IDEAS.length]}
            </p>
            <button type="button" className="mt-2 text-[13px] font-semibold text-accent" onClick={() => setIdea((i) => i + 1)}>
              다른 거
            </button>
          </div>
          <button type="button" className="btn btn-soft mt-5 w-full" onClick={held}>
            마음이 좀 가라앉았어
          </button>
        </div>
      )}

      {phase === "finished" && (
        <div className="fade-up py-2 text-center">
          <p className="text-6xl" aria-hidden="true">
            🕊️
          </p>
          <p className="mt-4 text-[18px] font-bold">10분 버텼어. 진짜 대단하다.</p>
          <p className="mt-2 text-[15px] text-muted">지금은 어때?</p>
          <div className="mt-6 grid gap-2">
            <button type="button" className="btn btn-primary" onClick={held}>
              괜찮아졌어
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setPhase("still")}>
              아직도 연락하고 싶어
            </button>
          </div>
        </div>
      )}

      {phase === "held" && (
        <div className="fade-up py-2 text-center">
          <p className="text-6xl" aria-hidden="true">
            🏅
          </p>
          <p className="mt-4 text-[18px] font-bold">연락 참기 성공!</p>
          <p className="mt-2 text-[15px] leading-relaxed text-muted">오늘의 너를 지킨 거야. 이 마음은 또 올 수 있는데, 그때도 여기 있을게.</p>
          <button type="button" className="btn btn-primary mt-6 w-full" onClick={close}>
            고마워
          </button>
        </div>
      )}

      {phase === "still" && (
        <div className="fade-up py-2 text-center">
          <p className="text-6xl" aria-hidden="true">
            🫂
          </p>
          <p className="mt-4 text-[17px] font-bold">그럴 수 있어. 이상한 거 아니야.</p>
          <p className="mt-2 text-[15px] leading-relaxed text-muted">
            보내기 전에 하고 싶은 말을 &lsquo;안 보내는 편지&rsquo;에 먼저 써보거나, 친한 친구한테 털어놔 보는 건 어때?
            <br />
            어떤 선택을 해도 너는 괜찮은 사람이야.
          </p>
          <div className="mt-6 grid gap-2">
            <button type="button" className="btn btn-ghost" onClick={start}>
              10분 더 버텨볼래
            </button>
            <button type="button" className="btn btn-primary" onClick={close}>
              닫기
            </button>
          </div>
        </div>
      )}
    </Dialog>
  );
}
