import type { Verdict } from "@/lib/products";
import { tr, type Locale } from "@/lib/i18n";
import { VERDICT_META } from "@/lib/verdict";
import { VerdictIcon } from "./Icons";

export function Badge({ v, size = "sm", locale = "zh" }: { v: Verdict; size?: "sm" | "lg"; locale?: Locale }) {
  const m = VERDICT_META[v];
  return (
    <span className={`badge badge-${size}`} style={{ background: m.color }}>
      <VerdictIcon v={v} size={size === "lg" ? 18 : 16} />
      {tr(locale, m.label)}
    </span>
  );
}
