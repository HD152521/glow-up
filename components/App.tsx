"use client";

import { useEffect } from "react";

import { saveState, useAppState, useToday } from "@/lib/store";
import { createState } from "@/lib/state";
import { Home } from "./Home";
import { Onboarding } from "./Onboarding";
import { Skeleton } from "./Skeleton";

function useServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const register = () => {
      navigator.serviceWorker
        .register("/sw.js")
        .then(() => navigator.serviceWorker.ready)
        .then((reg) => {
          const urls = performance
            .getEntriesByType("resource")
            .map((e) => e.name)
            .filter((u) => u.startsWith(location.origin) && u.includes("/_next/static/"));
          reg.active?.postMessage({ type: "precache", urls });
        })
        .catch(() => undefined);
    };
    if (document.readyState === "complete") register();
    else {
      window.addEventListener("load", register, { once: true });
      return () => window.removeEventListener("load", register);
    }
  }, []);
}

export function App() {
  const store = useAppState();
  const today = useToday();
  useServiceWorker();

  if (store === null || !today) return <Skeleton />;

  if (!store.value) {
    return (
      <Onboarding
        today={today}
        notice={
          store.error === "corrupt"
            ? "저장된 기록을 읽지 못했어. 미안하지만 처음부터 다시 시작해줘."
            : store.error === "unavailable"
              ? "이 브라우저에선 저장이 안 돼서, 창을 닫으면 기록이 사라질 수 있어."
              : null
        }
        onStart={(opts) => saveState(createState(today, opts))}
      />
    );
  }

  return <Home state={store.value} today={today} storageError={store.error} />;
}
