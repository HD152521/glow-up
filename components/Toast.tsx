"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** 화면 아래 잠깐 뜨는 한 줄 알림 */
export function useToast() {
  const [msg, setMsg] = useState<{ text: string; id: number } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const show = useCallback((text: string) => {
    if (timer.current) clearTimeout(timer.current);
    setMsg({ text, id: Date.now() });
    timer.current = setTimeout(() => setMsg(null), 2600);
  }, []);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  const node = (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-[max(1.5rem,env(safe-area-inset-bottom))] z-50 flex justify-center px-4">
      {msg && (
        <p key={msg.id} className="fade-up rounded-full bg-fg px-5 py-3 text-[14px] font-semibold text-bg shadow-lg">
          {msg.text}
        </p>
      )}
    </div>
  );
  return { show, node };
}
