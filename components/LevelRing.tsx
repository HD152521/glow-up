/** 레벨 진행률 링 + 가운데 이모지 */
export function LevelRing({ progress, emoji, size = 72, light = false }: { progress: number; emoji: string; size?: number; light?: boolean }) {
  const r = 30;
  const c = 2 * Math.PI * r;
  return (
    <span className="relative inline-grid shrink-0 place-items-center" style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 72 72" className="absolute inset-0 -rotate-90">
        <circle cx="36" cy="36" r={r} fill="none" stroke={light ? "rgba(255,255,255,0.28)" : "var(--track)"} strokeWidth="5" />
        <circle
          cx="36"
          cy="36"
          r={r}
          fill="none"
          stroke={light ? "#fff" : "var(--accent)"}
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - Math.max(0.03, progress))}
          style={{ transition: "stroke-dashoffset 0.8s ease" }}
        />
      </svg>
      <span key={emoji} className="pop" style={{ fontSize: size * 0.42 }}>
        {emoji}
      </span>
    </span>
  );
}
