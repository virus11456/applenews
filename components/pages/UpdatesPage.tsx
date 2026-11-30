import Link from "next/link";
import { Icon } from "@/components/Icons";
import UpdatesFilterSync from "@/components/UpdatesFilterSync";
import { CATEGORY_LABEL, formatNT, PRODUCTS } from "@/lib/products";
import { baseName, href, localize, longDate, tr, type Locale } from "@/lib/i18n";
import { deltaDir, deltaText, priceChanges } from "@/lib/price";

export function updatesMetadata(locale: Locale) {
  const en = locale === "en";
  return {
    title: en ? "Latest news: Apple rumors, announcements and Taiwan price changes" : "最近消息：Apple 新品傳聞、官方動態與台灣價格變化",
    description: en
      ? "The latest reliable news on upcoming iPhone, iPad, Mac, Apple Watch and AirPods models, plus Apple Taiwan price changes, sorted by date with credibility grades and sources."
      : "彙整 iPhone、iPad、Mac、Apple Watch、AirPods 等下一代的最新可靠消息與 Apple 台灣官網價格變化，依日期排列並標示可信度與來源。",
    alternates: { canonical: href(locale, "/updates"), languages: { "zh-Hant": "/updates", en: "/en/updates" } },
  };
}

export function UpdatesPage({ locale }: { locale: Locale }) {
  const en = locale === "en";
  const t = (s: string) => tr(locale, s);
  const LP = PRODUCTS.map((p) => localize(p, locale));
  const items = LP.flatMap((p) => p.signals.map((s) => ({ ...s, p })));
  // 同一則消息常同時影響多條產品線：合併成一則，列出所有相關產品
  const merged = new Map<string, { grade: string; text: string; source: string; date: string; ps: typeof LP }>();
  for (const it of items) {
    const key = it.date + it.text;
    const m = merged.get(key);
    if (m) m.ps.push(it.p);
    else merged.set(key, { grade: it.grade, text: it.text, source: it.source, date: it.date, ps: [it.p] });
  }
  const signals = [...merged.values()];
  // 價格變化：只放有確切日期的漲跌（新一代或官網調價），範圍跟消息一樣從最早一則消息起算
  const since = signals.reduce((m, x) => (x.date < m ? x.date : m), "9999");
  const prices = LP.flatMap((p) =>
    priceChanges(p, locale)
      .filter((c) => c.delta !== null && !c.dateNote && c.date >= since)
      .map((c) => ({ date: c.date, c, p })),
  );
  type Row = { date: string; signal?: (typeof signals)[number]; price?: (typeof prices)[number] };
  const rows: Row[] = [...prices.map((x): Row => ({ date: x.date, price: x })), ...signals.map((x): Row => ({ date: x.date, signal: x }))].sort(
    (a, b) => b.date.localeCompare(a.date) || (a.price ? -1 : 1) - (b.price ? -1 : 1) || (a.signal?.grade ?? "").localeCompare(b.signal?.grade ?? ""),
  );
  const byDate = new Map<string, Row[]>();
  for (const r of rows) byDate.set(r.date, [...(byDate.get(r.date) ?? []), r]);

  return (
    <section className="section">
      <div className="container updates">
        <div className="section-head">
          <h1 className="h-icon"><Icon.radar size={26} /><span>{t("最近消息")}</span></h1>
          <div className="muted">{t("A 官方或實證 · B 高信譽報導 · C 單一來源傳聞 · 價 台灣官網價格變化")}</div>
        </div>
        {/* 篩選用 radio + CSS，頁面仍是靜態產生；UpdatesFilterSync 讓 #price／#news 網址直接開到對應篩選 */}
        <input type="radio" name="upd-f" id="f-all" className="upd-radio" defaultChecked />
        <input type="radio" name="upd-f" id="f-price" className="upd-radio" />
        <input type="radio" name="upd-f" id="f-news" className="upd-radio" />
        <UpdatesFilterSync />
        <div className="upd-filter" role="group" aria-label={t("篩選")}>
          <label htmlFor="f-all">{t("全部")} <span className="mono">{rows.length}</span></label>
          <label htmlFor="f-price">{t("價格變化")} <span className="mono">{prices.length}</span></label>
          <label htmlFor="f-news">{t("消息")} <span className="mono">{signals.length}</span></label>
        </div>
        {[...byDate.entries()].map(([date, its]) => {
          const kinds = `${its.some((r) => r.price) ? " has-price" : ""}${its.some((r) => r.signal) ? " has-news" : ""}`;
          return (
            <div className={`upd-day${kinds}`} key={date}>
              <div className="mono upd-date">{longDate(locale, date)}</div>
              <div className="panel upd-list">
                {its.map((r, i) => {
                  if (r.price) {
                    const { c, p } = r.price;
                    const was = c.vs?.price ?? c.price - (c.delta ?? 0);
                    return (
                      <div className="upd upd-price" key={i}>
                        <span className="grade-box g-price">{t("價")}</span>
                        <div className="upd-body">
                          <div>
                            {baseName(p.name)} {t(c.kind === "adjust" ? "台灣官網調價" : "新一代台灣上市價")}{en ? ": " : "："}{formatNT(was)} → {formatNT(c.price)}{" "}
                            <span className={`pchg pchg-${deltaDir(c)} mono b`}>{deltaText(c, locale)}</span>
                          </div>
                          <div className="upd-meta">
                            <span className="muted">{c.kind === "adjust" ? (en ? `Was: ${c.label}` : `原價 ${c.label}`) : en ? `${c.label}; compared with ${c.vsLabel}` : `${c.label}，比較：${c.vsLabel}`}</span>
                            {c.source ? <a className="muted" href={c.source} target="_blank" rel="noreferrer">{t("Apple 台灣新聞稿")}</a> : <span className="muted">{t("Apple 台灣官網")}</span>}
                            <Link href={href(locale, `/product/${p.slug}`)} className="event-chip">{t(CATEGORY_LABEL[p.category])} · {baseName(p.name)}</Link>
                          </div>
                        </div>
                      </div>
                    );
                  }
                  const it = r.signal!;
                  return (
                    <div className="upd upd-news" key={i}>
                      <span className={`grade-box g-${it.grade}`}>{it.grade}</span>
                      <div className="upd-body">
                        <div>{it.text}</div>
                        <div className="upd-meta">
                          <span className="muted">{it.source}</span>
                          {it.ps.map((p) => <Link key={p.slug} href={href(locale, `/product/${p.slug}`)} className="event-chip">{t(CATEGORY_LABEL[p.category])} · {baseName(p.name)}</Link>)}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
