// 中英雙語：中文是唯一的資料來源（lib/products.ts、lib/events.ts、各頁面文字），
// 英文版用「中文原文 → 英文」對照表翻譯。查不到翻譯時退回中文，scripts/check-en.mjs 會列出缺漏。
import type { AppleEvent } from "./events";
import type { Product } from "./products";
import DATA_EN from "./i18n/en.json";
import { UI_EN } from "./i18n/ui";

export type Locale = "zh" | "en";
export const LOCALES: Locale[] = ["zh", "en"];

const DICT: Record<string, string> = { ...(DATA_EN as Record<string, string>), ...UI_EN };

/** 翻譯一段中文；中文版原樣回傳，英文版查不到時退回中文 */
export function tr(l: Locale, s: string): string {
  return l === "zh" ? s : (DICT[s] ?? s);
}

/** 站內路徑加上語言前綴：href("en", "/product/x") → "/en/product/x" */
export function href(l: Locale, path: string): string {
  if (l === "zh") return path;
  if (path === "/") return "/en";
  if (path.startsWith("/#") || path.startsWith("/?")) return `/en${path.slice(1)}`;
  return `/en${path}`;
}

/** 兩種語言的同一頁（hreflang 用） */
export function alternates(path: string) {
  return { canonical: path, languages: { "zh-Hant": path, en: href("en", path) } };
}

// 深層翻譯物件裡的所有字串（slug、網址、日期等不在對照表裡，會原樣保留）
function deep<T>(v: T, l: Locale): T {
  if (typeof v === "string") return tr(l, v) as T;
  if (Array.isArray(v)) return v.map((x) => deep(x, l)) as T;
  if (v && typeof v === "object") {
    const o: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v)) o[k] = k === "slug" || k === "url" || k === "icon" || k === "category" ? x : deep(x, l);
    return o as T;
  }
  return v;
}

const cache = new Map<string, Product>();
export function localize(p: Product, l: Locale): Product {
  if (l === "zh") return p;
  const hit = cache.get(p.slug);
  if (hit) return hit;
  const out = deep(p, l);
  cache.set(p.slug, out);
  return out;
}

export function localizeEvent(e: AppleEvent, l: Locale): AppleEvent {
  return l === "zh" ? e : deep(e, l);
}

/** 產品名稱去掉括號內的代別：「MacBook Pro（M5）」「MacBook Pro (M5)」→「MacBook Pro」 */
export const baseName = (name: string) => name.replace(/\s*[（(].*?[）)]/g, "");

const WD_ZH = ["日", "一", "二", "三", "四", "五", "六"];
const WD_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MON_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** 「11/6（五）」／「Fri, Nov 6」 */
export function shortDate(l: Locale, iso: string): string {
  const [, m, d] = iso.split("-").map(Number);
  const wd = new Date(`${iso}T00:00:00Z`).getUTCDay();
  return l === "zh" ? `${m}/${d}（${WD_ZH[wd]}）` : `${WD_EN[wd]}, ${MON_EN[m - 1]} ${d}`;
}

/** 「2026/11/6（五）」／「Fri, Nov 6, 2026」 */
export function longDate(l: Locale, iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const wd = new Date(`${iso}T00:00:00Z`).getUTCDay();
  return l === "zh" ? `${y}/${m}/${d}（${WD_ZH[wd]}）` : `${WD_EN[wd]}, ${MON_EN[m - 1]} ${d}, ${y}`;
}

/** 「11/6」／「Nov 6」 */
export function md(l: Locale, iso: string): string {
  const [, m, d] = iso.split("-").map(Number);
  return l === "zh" ? `${m}/${d}` : `${MON_EN[m - 1]} ${d}`;
}

/** 「2027-03」／「Mar 2027」 */
export function ym(l: Locale, iso: string): string {
  const [y, m] = iso.split("-").map(Number);
  return l === "zh" ? iso.slice(0, 7) : `${MON_EN[m - 1]} ${y}`;
}
