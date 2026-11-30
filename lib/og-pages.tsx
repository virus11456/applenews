import { DeviceIcon } from "@/components/Icons";
import { ogImage } from "@/lib/og";
import { getProduct } from "@/lib/products";
import { localize, tr, type Locale } from "@/lib/i18n";
import { compute, todayISO, VERDICT_META } from "@/lib/verdict";

export function homeOG(locale: Locale) {
  const en = locale === "en";
  return ogImage({
    brand: tr(locale, "買點"),
    eyebrow: en ? `Updated ${todayISO()}` : `${todayISO()} 更新`,
    title: en ? "Should you buy an iPhone, iPad or Mac now?" : "現在該買 iPhone、iPad、Mac 嗎？",
    sub: en
      ? "Daily buy-timing verdicts for every Apple product in Taiwan, based on product cycles and next-generation news."
      : "依產品週期與下一代消息，每天替 Apple 全系列判定：可以買、觀望、小心、先別買。",
  });
}

export function productOG(slug: string, locale: Locale) {
  const raw = getProduct(slug)!;
  const p = localize(raw, locale);
  const today = todayISO();
  const m = VERDICT_META[compute(raw, today).verdict];
  const en = locale === "en";
  return ogImage({
    brand: tr(locale, "買點"),
    eyebrow: en ? `Verdict ${today}` : `${today} 判定`,
    title: en ? `${p.name}: buy now?` : `${p.name} 現在該買嗎？`,
    sub: p.summary,
    badge: { label: tr(locale, m.label), color: m.color },
    icon: <DeviceIcon kind={raw.icon} size={170} />,
  });
}
