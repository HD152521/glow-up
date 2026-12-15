"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Download, Share2 } from "lucide-react";

import { buildCardContent, cardPalette, CARD_THEMES, type CardContent, type CardPalette, type CardTheme } from "@/lib/card";
import type { AppState, Stats } from "@/lib/state";
import Dialog from "./Dialog";

const W = 540;
const H = 675;
const SCALE = 2; // 1080 × 1350 (인스타 피드 4:5)
const EMOJI = `"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;

interface Props {
  open: boolean;
  onClose: () => void;
  state: AppState;
  stats: Stats;
  onToast: (msg: string) => void;
}

const noop = () => () => {};
let shareFiles: boolean | null = null;
function detectShareFiles() {
  if (shareFiles !== null) return shareFiles;
  try {
    const probe = new File([new Uint8Array([0])], "probe.png", { type: "image/png" });
    shareFiles = !!navigator.canShare && navigator.canShare({ files: [probe] });
  } catch {
    shareFiles = false;
  }
  return shareFiles;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function fitFont(ctx: CanvasRenderingContext2D, text: string, weight: number, max: number, min: number, width: number, family: string) {
  let size = max;
  while (size > min) {
    ctx.font = `${weight} ${size}px ${family}`;
    if (ctx.measureText(text).width <= width) break;
    size -= 2;
  }
  return size;
}

export function drawCard(canvas: HTMLCanvasElement, c: CardContent, p: CardPalette, emoji: string) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return false;
  canvas.width = W * SCALE;
  canvas.height = H * SCALE;
  ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  const family = getComputedStyle(document.body).fontFamily || "sans-serif";

  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, p.bg[0]);
  g.addColorStop(0.55, p.bg[1]);
  g.addColorStop(1, p.bg[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // 몽글몽글한 빛
  const blob = (x: number, y: number, r: number, a: number) => {
    const rg = ctx.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, `rgba(255,255,255,${a})`);
    rg.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, W, H);
  };
  blob(W * 0.85, H * 0.12, 220, 0.35);
  blob(W * 0.1, H * 0.8, 260, 0.22);

  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  const X = 44;

  ctx.fillStyle = p.sub;
  ctx.font = `700 19px ${family}`;
  ctx.fillText(c.kicker, X, 78);

  ctx.fillStyle = p.ink;
  const hs = fitFont(ctx, c.headline, 800, 76, 40, W - X * 2, family);
  ctx.font = `800 ${hs}px ${family}`;
  ctx.fillText(c.headline, X, 78 + 18 + hs);

  ctx.fillStyle = p.sub;
  ctx.font = `600 18px ${family}`;
  ctx.fillText(c.tagline, X, 78 + 18 + hs + 40);

  // 레벨
  const ly = 250;
  ctx.fillStyle = p.chip;
  roundRect(ctx, X, ly, W - X * 2, 120, 28);
  ctx.fill();
  ctx.fillStyle = "#000"; // 컬러 이모지가 반투명 색을 따라 흐려지지 않게
  ctx.font = `64px ${EMOJI}`;
  ctx.textBaseline = "middle";
  ctx.fillText(emoji, X + 24, ly + 62);
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = p.ink;
  const lvText = c.levelLine.replace(emoji, "").replace(/\s+/g, " ").trim();
  const [lvTag, ...rest] = lvText.split(" ");
  ctx.font = `800 18px ${family}`;
  ctx.fillStyle = p.sub;
  ctx.fillText(lvTag, X + 120, ly + 50);
  ctx.fillStyle = p.ink;
  const name = rest.join(" ");
  const ns = fitFont(ctx, name, 800, 30, 18, W - X * 2 - 140, family);
  ctx.font = `800 ${ns}px ${family}`;
  ctx.fillText(name, X + 120, ly + 88);

  // 통계 2×2
  const top = 400;
  const gap = 14;
  const cw = (W - X * 2 - gap) / 2;
  const ch = 92;
  c.stats.forEach((s, i) => {
    const x = X + (i % 2) * (cw + gap);
    const y = top + Math.floor(i / 2) * (ch + gap);
    ctx.fillStyle = p.chip;
    roundRect(ctx, x, y, cw, ch, 22);
    ctx.fill();
    ctx.fillStyle = p.sub;
    ctx.font = `600 15px ${family}`;
    ctx.fillText(s.label, x + 20, y + 34);
    ctx.fillStyle = p.ink;
    ctx.font = `800 30px ${family}`;
    ctx.fillText(s.value, x + 20, y + 72);
  });

  ctx.fillStyle = p.sub;
  ctx.font = `600 14px ${family}`;
  ctx.textAlign = "center";
  ctx.fillText(c.footer, W / 2, H - 34);
  return true;
}

function toBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b), "image/png"));
}

export function ShareDialog(props: Props) {
  return (
    <Dialog open={props.open} onClose={props.onClose} title="글로우업 카드" description="오늘까지의 회복 기록을 카드로. 메모나 편지 내용은 절대 안 들어가.">
      {/* 열 때마다 지금 설정으로 새로 시작 */}
      {props.open && <ShareBody {...props} />}
    </Dialog>
  );
}

function ShareBody({ open, state, stats, onToast }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [theme, setTheme] = useState<CardTheme>(state.theme === "night" ? "dawn" : "sunset");
  const [showDday, setShowDday] = useState(state.breakupDay !== null && !state.hideDday);
  const [busy, setBusy] = useState(false);
  const canShare = useSyncExternalStore(noop, detectShareFiles, () => false);
  const hasDday = stats.dday !== null;
  const content = buildCardContent(stats, { nickname: state.nickname, showDday: showDday && hasDday });
  const key = JSON.stringify(content) + theme;

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    const draw = () => {
      if (!cancelled && canvasRef.current) drawCard(canvasRef.current, content, cardPalette(theme), stats.level.emoji);
    };
    draw();
    // 웹폰트가 늦게 오면 한 번 더 그림
    document.fonts?.ready.then(draw).catch(() => undefined);
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, key]);

  const exportImage = async (mode: "download" | "share") => {
    const canvas = canvasRef.current;
    if (!canvas || busy) return;
    setBusy(true);
    try {
      const blob = await toBlob(canvas);
      if (!blob) throw new Error("blob");
      const file = new File([blob], "glow-up-card.png", { type: "image/png" });
      if (mode === "share" && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: "다시, 나", text: "#이별후글로우업 #다시나" });
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "glow-up-card.png";
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        onToast("카드 이미지를 저장했어");
      }
    } catch (e) {
      if (!(e instanceof DOMException && e.name === "AbortError")) onToast("이미지를 만들지 못했어. 다시 해볼래?");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <canvas
        ref={canvasRef}
        className="mx-auto block aspect-[4/5] w-full max-w-[22rem] rounded-3xl shadow-lg"
        role="img"
        aria-label={`${content.kicker}. ${content.headline}. ${content.levelLine}. ${content.stats.map((s) => `${s.label} ${s.value}`).join(", ")}`}
      />

      <div className="mt-5 flex justify-center gap-2" role="radiogroup" aria-label="카드 색">
        {CARD_THEMES.map((t) => (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={theme === t.id}
            onClick={() => setTheme(t.id)}
            className={`flex items-center gap-2 rounded-full border px-3.5 py-2 text-[13px] font-semibold ${theme === t.id ? "border-accent bg-accent-soft text-accent" : "border-line"}`}
          >
            <span className="size-4 rounded-full" style={{ background: `linear-gradient(135deg, ${t.bg.join(",")})` }} aria-hidden="true" />
            {t.label}
          </button>
        ))}
      </div>

      {hasDday && (
        <label className="mt-4 flex cursor-pointer items-center justify-center gap-2 text-[14px] text-muted">
          <input type="checkbox" className="size-4 accent-[var(--accent)]" checked={showDday} onChange={(e) => setShowDday(e.target.checked)} />
          카드에 이별 D+ 날짜 넣기
        </label>
      )}

      <div className="mt-5 grid gap-2">
        {canShare && (
          <button type="button" className="btn btn-primary" disabled={busy} onClick={() => exportImage("share")}>
            <Share2 className="size-4" aria-hidden="true" /> 공유하기
          </button>
        )}
        <button type="button" className={`btn ${canShare ? "btn-ghost" : "btn-primary"}`} disabled={busy} onClick={() => exportImage("download")}>
          <Download className="size-4" aria-hidden="true" /> 이미지 저장
        </button>
      </div>
    </>
  );
}
