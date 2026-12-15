"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Lock } from "lucide-react";

import { RELEASE_STYLES, type ReleaseStyle } from "@/lib/comfort";
import Dialog from "./Dialog";

const LETTER_MAX = 3000;
const ANIM_MS = 1800;

interface Props {
  open: boolean;
  onClose: () => void;
  onReleased: () => void;
}

/**
 * 안 보내는 편지. 내용은 메모리에만 있다가 날려 보내면 바로 지운다.
 * 저장도, 전송도 하지 않는다.
 */
export function LetterDialog({ open, onClose, onReleased }: Props) {
  const [text, setText] = useState("");
  const [releasing, setReleasing] = useState<ReleaseStyle | null>(null);
  const [done, setDone] = useState<ReleaseStyle | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const textId = useId();

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const reset = () => {
    if (timer.current) clearTimeout(timer.current);
    setText("");
    setReleasing(null);
    setDone(null);
  };

  const close = () => {
    // 날리는 중에 닫으면 그대로 날려 보낸 걸로 친다
    if (releasing) onReleased();
    reset();
    onClose();
  };

  const release = (style: ReleaseStyle) => {
    if (!text.trim() || releasing) return;
    setReleasing(style);
    timer.current = setTimeout(() => {
      setText("");
      setReleasing(null);
      setDone(style);
      onReleased();
    }, ANIM_MS);
  };

  const doneInfo = RELEASE_STYLES.find((r) => r.id === done);

  return (
    <Dialog open={open} onClose={close} title="안 보내는 편지" description="하고 싶었던 말, 서운했던 말, 고마웠던 말. 여기 다 쓰고 날려버리자.">
      {doneInfo ? (
        <div className="fade-up py-6 text-center">
          <p className="text-6xl" aria-hidden="true">
            {doneInfo.emoji}
          </p>
          <p className="mt-4 text-[18px] font-bold">{doneInfo.done}</p>
          <p className="mt-2 text-[14px] text-muted">편지는 어디에도 남지 않았어. 마음이 조금은 가벼워졌길.</p>
          <div className="mt-6 flex justify-center gap-2">
            <button type="button" className="btn btn-ghost" onClick={() => setDone(null)}>
              한 통 더 쓰기
            </button>
            <button type="button" className="btn btn-primary" onClick={close}>
              닫기
            </button>
          </div>
        </div>
      ) : (
        <>
          <label htmlFor={textId} className="sr-only">
            편지 내용
          </label>
          <div className="relative">
            <textarea
              id={textId}
              value={text}
              maxLength={LETTER_MAX}
              disabled={releasing !== null}
              onChange={(e) => setText(e.target.value)}
              placeholder={"그동안 하고 싶었던 말을 편하게 써봐.\n누구한테도 보내지 않아."}
              rows={9}
              className={`field min-h-56 resize-none leading-relaxed ${
                releasing ? `release-${releasing}` : ""
              }`}
              style={{ backgroundImage: "repeating-linear-gradient(transparent 0 27px, var(--border) 27px 28px)", backgroundAttachment: "local", lineHeight: "28px" }}
            />
            <span className="tabular pointer-events-none absolute bottom-2 right-3 text-[11px] text-muted">
              {text.length}/{LETTER_MAX}
            </span>
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-[12px] text-muted">
            <Lock className="size-3" aria-hidden="true" /> 저장 안 되고, 날리면 바로 사라져.
          </p>
          <p className="mt-5 text-[14px] font-semibold">어떻게 보내줄까?</p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {RELEASE_STYLES.map((r) => (
              <button
                key={r.id}
                type="button"
                disabled={!text.trim() || releasing !== null}
                onClick={() => release(r.id)}
                className="flex flex-col items-center gap-1 rounded-2xl border border-line bg-surface-2 px-2 py-3 text-[12px] font-semibold transition-transform active:scale-95 disabled:opacity-40"
              >
                <span className="text-2xl" aria-hidden="true">
                  {r.emoji}
                </span>
                {r.label}
              </button>
            ))}
          </div>
        </>
      )}
    </Dialog>
  );
}
