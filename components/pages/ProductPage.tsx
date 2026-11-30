import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/Badge";
import { DeviceIcon, Icon } from "@/components/Icons";
import { Name } from "@/components/Name";
import { CATEGORY_LABEL, formatNT, getProduct } from "@/lib/products";
import { href, localize, tr, ym, type Locale } from "@/lib/i18n";
import { deltaDir, deltaText, genChange, priceChanges, priceKindLabel } from "@/lib/price";
import { announcedLine, compute, daysBetween, overdueDays, pct, pctLabel, pendingTW, todayISO, VERDICT_META } from "@/lib/verdict";

export function productMetadata(slug: string, locale: Locale) {
  const raw = getProduct(slug);
  if (!raw) return {};
  const p = localize(raw, locale);
  const v = tr(locale, VERDICT_META[compute(raw).verdict].label);
  const path = `/product/${p.slug}`;
  return {
    title: locale === "en" ? `Should you buy the ${p.name} now? ${v}` : `${p.name} 現在買划算嗎？${v}`,
    description: p.summary,
    alternates: { canonical: href(locale, path), languages: { "zh-Hant": path, en: href("en", path) } },
    openGraph: { title: locale === "en" ? `${p.name}: buy now? ${v}` : `${p.name} 現在該買嗎？${v}`, description: p.summary, url: href(locale, path) },
  };
}

export function ProductPage({ slug, locale }: { slug: string; locale: Locale }) {
  const raw = getProduct(slug);
  if (!raw) notFound();
  const p = localize(raw, locale);
  const en = locale === "en";
  const t = (s: string) => tr(locale, s);
  const L = (path: string) => href(locale, path);
  const today = todayISO();
  const c = compute(p, today);
  const meta = VERDICT_META[c.verdict];
  const pending = pendingTW(p, today);
  const intervals = p.history.slice(0, -1).map((h, i) => ({ from: p.history[i + 1].gen, to: h.gen, days: daysBetween(p.history[i + 1].date, h.date) }));
  const maxDays = Math.max(...intervals.map((x) => x.days), c.days ?? 0, 1);

  return (
    <>
      <section className="hero">
        <div className="container">
          <nav className="crumbs"><Link href={L("/")}>{t("首頁")}</Link><span>/</span><Link href={L(`/?cat=${p.category}#all`)}>{t(CATEGORY_LABEL[p.category])}</Link><span>/</span><span className="cur"><Name text={p.name} /></span></nav>
          <div className="verdict-grid">
            <div className="verdict-main">
              <div className="verdict-row"><Badge v={c.verdict} size="lg" locale={locale} /><span className="mono muted">{en ? `Verdict updated ${today}` : `判定更新 ${today}`} · {t(c.overridden ? "編輯覆寫" : "自動判定")}</span></div>
              <h1><Name text={p.name} /></h1>
              {pending && (
                <div className="announced lg">
                  <Icon.info size={18} />
                  <span><strong>{t("新款已發表：")}</strong>{announcedLine(pending, locale)}{en ? `. The details below are for the ${p.name} currently sold in Taiwan.` : `。以下為台灣目前販售的 ${p.name} 資料。`}{pending.url ? <> {t("來源：")}<a href={pending.url} target="_blank" rel="noreferrer">{pending.source}</a></> : <> {t("來源：")}{pending.source}</>}</span>
                </div>
              )}
              <p className="lead">{en ? `Verdict for ${today}: ` : `${today} 判定：`}<strong style={{ color: meta.color }}>{t(meta.label)}</strong>{en ? ". " : "。"}{p.summary}</p>
              <ol className="reasons">{p.reasons.map((r, i) => <li key={i}><span className="num" style={{ background: meta.color }}>{i + 1}</span><span>{r}</span></li>)}</ol>
              {c.overridden && <div className="override"><strong>{t("覆寫理由：")}</strong>{p.override!.reason}{en ? ` (automatic verdict: "${t(VERDICT_META[c.auto].label)}")` : `（自動判定為「${VERDICT_META[c.auto].label}」）`}</div>}
            </div>
            <aside className="verdict-side">
              <div className="hero-art"><DeviceIcon kind={p.icon} size={112} /></div>
              <div className="side-stats">
                <div><div className="muted sm">{t("台灣開賣")}</div><div className="mono stat">{p.releasedTW}</div></div>
                <div><div className="muted sm">{t("已過天數")}</div><div className="mono stat">{c.days ?? "—"}</div></div>
                <div><div className="muted sm">{t("下一代預期")}</div><div className="mono stat">{p.next.expected ? ym(locale, p.next.expected) : t("未定")}</div></div>
              </div>
              <div className="meter">
                <div className="meter-label"><span>{t("週期進度")}</span><span className="mono">{c.progress === null ? t("首代，無歷代平均") : `${pctLabel(c.progress)}% / ${p.avgDays} ${t("天")}`}</span></div>
                <div className="track"><div className="fill" style={{ width: `${pct(c.progress)}%`, background: meta.color }} /></div>
                {overdueDays(c.days, p.avgDays) !== null && <div className="meter-note" style={{ color: meta.color }}>{en ? `${overdueDays(c.days, p.avgDays)} days past the average cycle` : `已超過平均週期 ${overdueDays(c.days, p.avgDays)} 天`}</div>}
                <div className="meter-scale"><span>{t("可以買")} ‹30%</span><span>{t("觀望")}</span><span>{t("小心")} ›75%</span></div>
              </div>
              {p.priceTW && (
                <div className="side-prices">
                  <div className="price-head"><span className="muted">{t("Apple 台灣官網價")}</span><span className="muted sm">{en ? `Checked ${p.priceTW.checked}` : `查價 ${p.priceTW.checked}`}</span></div>
                  <div className="price-main">{en && <span className="sm muted">From </span>}<span className="mono">{formatNT(p.priceTW.from)}</span>{!en && " 起"}<span className="muted sm">{en ? ` (${p.priceTW.config})` : `（${p.priceTW.config}）`}</span></div>
                  {(() => {
                    const g = genChange(p, locale);
                    if (g) return <div className="pgen"><span className="muted">{t("比上一代")}</span><span className={`pchg pchg-${deltaDir(g)} mono b`}>{deltaText(g, locale)}</span></div>;
                    if (!p.prev) return <div className="pgen"><span className="muted">{t("比上一代")}</span><span className="muted">{t("首代，無上一代")}</span></div>;
                    return null;
                  })()}
                  {genChange(p, locale)?.vsLabel && <div className="muted sm pgen-note">{t("以上市價比較：")}{genChange(p, locale)!.label} vs {genChange(p, locale)!.vsLabel}</div>}
                  {p.priceTW.variants?.map((v) => <div key={v.label}><span className="muted">{v.label}</span><span className="mono">{formatNT(v.price)}</span></div>)}
                </div>
              )}
              {p.priceHistory && p.priceHistory.length > 0 && (
                <div className="phist">
                  <div className="price-head"><span className="muted">{t("起價變化")}</span><span className="muted sm">{t("上市價取自 Apple 台灣新聞稿，10/03 起每日記錄")}</span></div>
                  {p.priceHistory.length === 1 && <div className="muted sm">{t(p.prev ? "記錄以來官網起價沒有變動。" : "首代產品，沒有上一代可比較；記錄以來官網起價沒有變動。")}</div>}
                  <ol>
                    {priceChanges(p, locale).slice().reverse().map((c) => (
                      <li key={c.date + c.label}>
                        <div className="phist-top"><span className={c.dateNote ? "muted sm" : "mono muted sm"}>{c.dateNote ?? c.date}</span><span className="phist-kind">{priceKindLabel(c.kind, locale)}</span><span className="mono b">{formatNT(c.price)}</span></div>
                        <div className="phist-sub"><span className="muted">{c.label}</span>{c.delta !== null && <span className={`pchg pchg-${deltaDir(c)} mono`}>{deltaText(c, locale)}</span>}</div>
                        {c.vsLabel && c.delta !== null && <div className="muted sm">{t("比較對象：")}{c.vsLabel}</div>}
                        {c.source && <a className="sm" href={c.source} target="_blank" rel="noreferrer">{t("來源：Apple 台灣新聞稿")}</a>}
                      </li>
                    ))}
                  </ol>
                  <a href={L("/updates#price")} className="phist-all sm">{t("看所有產品的價格變化 →")}</a>
                </div>
              )}
              {p.priceTW && <a href={p.priceTW.url} target="_blank" rel="noreferrer" className="btn btn-primary btn-block"><Icon.tag />{t("到 Apple 台灣官網購買")}</a>}
            </aside>
          </div>
        </div>
      </section>

      <div className="container stack">
        <section id="cycle">
          <h2 className="h-icon"><Icon.refresh size={24} /><span>{t("產品週期")}</span></h2>
          <div className="muted">{t("歷代更新間隔（天），以台灣開賣日計算")}</div>
          <div className="panel bars">
            {intervals.map((x) => (
              <div className="bar-row" key={x.to}><div className="muted"><Name text={x.from} /> → <Name text={x.to} /></div><div className="track track-lg"><div className="fill" style={{ width: `${Math.round((x.days / maxDays) * 100)}%`, background: "#8E8E89" }} /></div><div className="mono r">{x.days}</div></div>
            ))}
            <div className="bar-row bold"><div><Name text={p.name} /> → {t("現在")}</div><div className="track track-lg"><div className="fill" style={{ width: `${Math.round(((c.days ?? 0) / maxDays) * 100)}%`, background: meta.color }} /></div><div className="mono r" style={{ color: meta.color }}>{c.days ?? "—"}</div></div>
            {p.avgDays && <div className="panel-foot">{en ? `Historical average: ${p.avgDays} days (based on US launch dates, so Taiwan delays don't skew it)` : `歷代平均 ${p.avgDays} 天（以美國首發日計算，避免台灣延後上市造成失真）`}</div>}
          </div>
        </section>

        <section id="next">
          <h2 className="h-icon"><Icon.radar size={24} /><span>{t("下一代：")}<Name text={p.next.name} /></span></h2>
          <div className="muted">{p.next.expected ? (en ? `Expected ${ym(locale, p.next.expected)}` : `預期 ${p.next.expected.slice(0, 7)}`) : t("時間未定")} · {t("訊號依可信度分級，點開看原文")}</div>
          <div className="panel table">
            <div className="tr th"><div>{t("等級")}</div><div>{t("訊號")}</div><div>{t("來源")}</div><div>{t("日期")}</div></div>
            {p.signals.length === 0 && <div className="tr"><div><span className="grade-box dim">—</span></div><div className="muted">{t("目前沒有關於下一代的可靠消息。")}</div><div className="muted">—</div><div className="mono muted">—</div></div>}
            {p.signals.map((s, i) => (
              <div className="tr" key={i}><div><span className={`grade-box g-${s.grade}`}>{s.grade}</span></div><div>{s.text}</div><div className="muted">{s.source}</div><div className="mono muted">{s.date}</div></div>
            ))}
          </div>
        </section>


        <section className="two">
          <div>
            <h2 className="h-icon"><Icon.sliders size={24} /><span>{t("該買哪個規格")}</span></h2>
            <div className="panel advice">{p.specAdvice.map((a) => <div key={a.label}><span className="b">{a.label}</span><span>{a.text}</span></div>)}</div>
          </div>
          <div>
            <h2 className="h-icon"><Icon.history size={24} /><span>{t("歷代上市時間")}</span></h2>
            <div className="panel table t2log">
              {p.history.map((h) => <div className="tr" key={h.gen + h.date}><div className="mono muted">{h.date}</div><div><Name text={h.gen} /></div></div>)}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
