import { Phone } from "lucide-react";

/** 많이 힘들 때 기댈 수 있는 곳. 조용히, 하지만 늘 찾을 수 있게. */
export function SupportNote({ compact = false }: { compact?: boolean }) {
  const lines = [
    { tel: "109", label: "자살예방상담전화", num: "109" },
    { tel: "15770199", label: "정신건강 위기상담", num: "1577-0199" },
  ];
  if (compact) {
    return (
      <p className="text-center text-[12px] leading-relaxed text-muted">
        너무 힘들면 혼자 버티지 마. 자살예방상담전화{" "}
        <a href="tel:109" className="font-semibold underline underline-offset-2">
          109
        </a>{" "}
        · 정신건강 위기상담{" "}
        <a href="tel:15770199" className="font-semibold underline underline-offset-2">
          1577-0199
        </a>
      </p>
    );
  }
  return (
    <aside aria-labelledby="support-title">
      <h2 id="support-title" className="section-title px-1">
        너무 힘들면 혼자 버티지 마
      </h2>
      <p className="mt-1 px-1 text-[13px] text-muted">이야기를 들어줄 사람이 있어.</p>
      <ul className="card mt-3 divide-y divide-[var(--border)] overflow-hidden">
        {lines.map((l) => (
          <li key={l.tel}>
            <a href={`tel:${l.tel}`} className="flex items-center gap-3 px-4 py-3.5">
              <span className="grid size-9 place-items-center rounded-full bg-accent-soft text-accent">
                <Phone className="size-4" aria-hidden="true" />
              </span>
              <span className="flex-1 text-[15px] font-semibold">{l.label}</span>
              <span className="tabular text-[15px] font-bold text-accent">{l.num}</span>
            </a>
          </li>
        ))}
      </ul>
    </aside>
  );
}
