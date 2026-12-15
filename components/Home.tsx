"use client";

import { useState } from "react";
import { CloudSun, Sun, UserRound, type LucideIcon } from "lucide-react";

import { XP } from "@/lib/level";
import { computeStats, holdUrge, releaseLetter, type AppState } from "@/lib/state";
import { updateState, type StoreError } from "@/lib/store";
import { LetterDialog } from "./LetterDialog";
import { MeTab } from "./MeTab";
import { MoodTab } from "./MoodTab";
import { ShareDialog } from "./ShareDialog";
import { TodayTab } from "./TodayTab";
import { useToast } from "./Toast";
import { UrgeDialog } from "./UrgeDialog";

export type Tab = "today" | "mood" | "me";
export type Open = "letter" | "urge" | "share" | null;
export type Apply = (fn: (s: AppState) => AppState, xp: number | null) => void;

const TABS: { id: Tab; label: string; Icon: LucideIcon }[] = [
  { id: "today", label: "오늘", Icon: Sun },
  { id: "mood", label: "마음", Icon: CloudSun },
  { id: "me", label: "나", Icon: UserRound },
];

interface Props {
  state: AppState;
  today: string;
  storageError: StoreError;
}

export function Home({ state, today, storageError }: Props) {
  const [tab, setTab] = useState<Tab>("today");
  const [open, setOpen] = useState<Open>(null);
  const toast = useToast();
  const stats = computeStats(state, today);
  const close = () => setOpen(null);

  /** 상태를 바꾸고, 레벨이 오르면 축하 / 아니면 얻은 XP만 살짝 */
  const apply: Apply = (fn, xp) => {
    const next = fn(state);
    if (next === state) return;
    updateState(() => next);
    if (xp === null) return;
    const after = computeStats(next, today).level;
    if (after.level > stats.level.level) toast.show(`레벨 업! Lv.${after.level} ${after.emoji} ${after.name}`);
    else toast.show(`+${xp} XP`);
  };

  const go = (t: Tab) => {
    setTab(t);
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="mx-auto min-h-dvh max-w-md pb-[calc(6rem+env(safe-area-inset-bottom))]">
      {storageError === "unavailable" && (
        <p role="alert" className="bg-accent-soft px-5 py-2.5 text-center text-[13px] font-semibold text-accent">
          이 브라우저에선 저장이 안 돼서, 창을 닫으면 기록이 사라질 수 있어.
        </p>
      )}

      {tab === "today" && <TodayTab state={state} today={today} stats={stats} apply={apply} onOpen={setOpen} />}
      {tab === "mood" && <MoodTab key={today} state={state} today={today} apply={apply} />}
      {tab === "me" && <MeTab state={state} today={today} stats={stats} onOpen={setOpen} onToast={toast.show} />}

      <nav
        aria-label="메뉴"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line pb-[env(safe-area-inset-bottom)] backdrop-blur-xl"
        style={{ background: "var(--tabbar)" }}
      >
        <ul className="mx-auto grid max-w-md grid-cols-3">
          {TABS.map(({ id, label, Icon }) => {
            const active = tab === id;
            return (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => go(id)}
                  aria-current={active ? "page" : undefined}
                  className={`flex w-full flex-col items-center gap-1 pb-2.5 pt-2.5 text-[11px] font-semibold transition-colors ${active ? "text-fg" : "text-muted"}`}
                >
                  <span className={`grid h-8 w-14 place-items-center rounded-full transition-colors ${active ? "bg-accent-soft text-accent" : ""}`}>
                    <Icon className="size-[22px]" strokeWidth={active ? 2.4 : 1.9} aria-hidden="true" />
                  </span>
                  {label}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <LetterDialog open={open === "letter"} onClose={close} onReleased={() => apply((s) => releaseLetter(s, today), XP.letter)} />
      <UrgeDialog open={open === "urge"} onClose={close} onHeld={() => apply((s) => holdUrge(s, today), XP.urgeHeld)} />
      <ShareDialog open={open === "share"} onClose={close} state={state} stats={stats} onToast={toast.show} />
      {toast.node}
    </div>
  );
}
