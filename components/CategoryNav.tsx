"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { CATEGORY_LABEL, type Category } from "@/lib/products";
import { tr, type Locale } from "@/lib/i18n";
import { CATEGORY_ICON } from "./Icons";

export const CATS = Object.keys(CATEGORY_LABEL) as Category[];
const CAT_ICON = CATEGORY_ICON;

function parseCat(v: string | null): Category | null {
  return v && (CATS as string[]).includes(v) ? (v as Category) : null;
}

function useCat(locale: Locale): Category | null {
  const pathname = usePathname();
  const cat = parseCat(useSearchParams().get("cat"));
  return pathname === (locale === "en" ? "/en" : "/") ? cat : null;
}

const href = (c: Category | null, locale: Locale) => {
  const base = locale === "en" ? "/en" : "/";
  return c ? `${base}?cat=${c}#all` : `${base}#all`;
};

/** 頂部選單的分類連結（桌機版） */
function HeaderLinks({ active, locale }: { active: Category | null; locale: Locale }) {
  return (
    <>
      {CATS.map((c) => {
        const I = CAT_ICON[c];
        return <Link key={c} href={href(c, locale)} scroll={false} className={active === c ? "active" : undefined} aria-current={active === c ? "page" : undefined}><I />{tr(locale, CATEGORY_LABEL[c])}</Link>;
      })}
    </>
  );
}

function HeaderLinksLive({ locale }: { locale: Locale }) {
  return <HeaderLinks active={useCat(locale)} locale={locale} />;
}

export function HeaderCategoryLinks({ locale }: { locale: Locale }) {
  return <Suspense fallback={<HeaderLinks active={null} locale={locale} />}><HeaderLinksLive locale={locale} /></Suspense>;
}

/** 首頁產品格：上方分類切換，只顯示所選分類的卡片 */
function FilterGrid({ active, locale, children }: { active: Category | null; locale: Locale; children: React.ReactNode }) {
  return (
    <>
      <div className="cat-tabs" role="tablist" aria-label={tr(locale, "產品分類")}>
        {[null, ...CATS].map((c) => {
          const I = c ? CAT_ICON[c] : null;
          const on = active === c;
          return <Link key={c ?? "all"} href={href(c, locale)} scroll={false} replace role="tab" aria-selected={on} className={on ? "cat-tab on" : "cat-tab"}>{I && <I size={16} />}{tr(locale, c ? CATEGORY_LABEL[c] : "全部")}</Link>;
        })}
      </div>
      <div className="grid" data-filter={active ?? "all"}>{children}</div>
    </>
  );
}

function FilterGridLive({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return <FilterGrid active={useCat(locale)} locale={locale}>{children}</FilterGrid>;
}

export function CategoryGrid({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return <Suspense fallback={<FilterGrid active={null} locale={locale}>{children}</FilterGrid>}><FilterGridLive locale={locale}>{children}</FilterGridLive></Suspense>;
}
