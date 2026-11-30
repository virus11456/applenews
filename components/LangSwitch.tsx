"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Locale } from "@/lib/i18n";

/** 切換到另一種語言的同一頁 */
export function LangSwitch({ locale }: { locale: Locale }) {
  const path = usePathname() || "/";
  const target = locale === "en" ? path.replace(/^\/en(?=\/|$)/, "") || "/" : path === "/" ? "/en" : `/en${path}`;
  return (
    <Link href={target} className="lang-switch" hrefLang={locale === "en" ? "zh-Hant" : "en"} lang={locale === "en" ? "zh-Hant" : "en"}>
      {locale === "en" ? "中文" : "EN"}
    </Link>
  );
}
