import Link from "next/link";
import { CATEGORY_LABEL, formatNT, type Product } from "@/lib/products";
import { href, md, tr, ym, type Locale } from "@/lib/i18n";
import { deltaDir, deltaText, genChange, priceKindLabel, recentChange } from "@/lib/price";
import { announcedLine, compute, monthsBetween, overdueDays, pct, pctLabel, pendingTW, VERDICT_META } from "@/lib/verdict";
import { Badge } from "./Badge";
import { CATEGORY_ICON, DeviceIcon, Icon } from "./Icons";
import { Name } from "./Name";


/** 時間軸只顯示代別：「Mac Studio（M5 Max／M5 Ultra）」→「M5 Max／M5 Ultra」；沒有括號就顯示全名 */
function genLabel(gen: string): string {
  const m = gen.match(/（(.+)）$/) ?? gen.match(/ \((.+)\)$/);
  return m ? m[1] : gen;
}

/** p 已是對應語言的資料（localize 過） */
export function ProductCard({ p, today, locale = "zh" }: { p: Product; today: string; locale?: Locale }) {
  const en = locale === "en";
  const t = (s: string) => tr(locale, s);
  const c = compute(p, today);
  const rc = recentChange(p, today, 60, locale);
  const gc = genChange(p, locale);
  const meta = VERDICT_META[c.verdict];
  const CatIcon = CATEGORY_ICON[p.category];
  const pending = pendingTW(p, today);
  // 徽章旁寫給讀者看的一句理由：「可以買／觀望」用簡短的判定說明；
  // 「小心／先別買／即將開賣」用該產品的一句話結論（summary）說明原因。
  // 不寫「尚無訊號」「編輯覆寫」這類容易誤會的字。
  const hasSignal = p.next.grade === "A" || p.next.grade === "B";
  // 第一代（沒有歷代平均）也用 summary：「週期中段」這類說法對第一代不成立
  const status = c.verdict === "care" || c.verdict === "no" || c.verdict === "soon" || c.progress === null ? p.summary : t(meta.status);
  const over = overdueDays(c.days, p.avgDays);

  return (
    <article className="card" data-cat={p.category}>
      <div className="card-art"><DeviceIcon kind={p.icon} size={76} /></div>
      <div className="card-head">
        <span className="chip"><CatIcon size={14} />{t(CATEGORY_LABEL[p.category])}</span>
        <h3><Name text={p.name} /></h3>
        <div className="card-status">
          <Badge v={c.verdict} locale={locale} />
          {p.twAvailable ? <span className="muted">{status}</span> : <span className="warn"><Icon.info size={14} />{t("台灣尚未販售")}</span>}
        </div>
        {pending && <div className="announced"><Icon.info size={14} /><span><strong>{t("新款已發表：")}</strong>{announcedLine(pending, locale)}</span></div>}
      </div>
      <div className="tiles">
        <div className="tile">
          <div className="tile-label"><Icon.clock size={14} />{t("更新多久了")}</div>
          <div className="tile-value">{c.days === null ? t("未開賣") : <>{c.days}<span> {t("天")}</span></>}</div>
        </div>
        <div className="tile">
          <div className="tile-label"><Icon.refresh size={14} />{t("平均更新間隔")}</div>
          <div className="tile-value">{p.avgDays ?? t("首代")}{p.avgDays && <span> {t("天")}</span>}</div>
        </div>
      </div>
      {c.days !== null && <div className="meter">
        <div className="meter-label"><span>{t("週期進度")}</span><span className="mono">{c.progress === null ? t("首代") : `${pctLabel(c.progress)}%`}</span></div>
        <div className="track"><div className="fill" style={{ width: `${pct(c.progress)}%`, background: meta.color }} /></div>
        {c.progress === null && <div className="meter-note muted">{t("只有一代，無法計算週期")}</div>}
        {over !== null && <div className="meter-note" style={{ color: meta.color }}>{en ? `${over} days past the average cycle` : `已超過平均週期 ${over} 天`}</div>}
      </div>}
      <dl className="facts">
        {p.priceTW && <><dt><Icon.tag size={14} />{t("官網價")}</dt><dd>{en && "From "}<span className="mono b">{formatNT(p.priceTW.from)}</span>{!en && " 起"}</dd></>}
        {gc ? <><dt>{t("比上一代")}</dt><dd className={`pchg pchg-${deltaDir(gc)}`}><span className="mono">{deltaText(gc, locale)}</span></dd></> : !p.prev && p.priceTW ? <><dt>{t("比上一代")}</dt><dd className="muted">{t("首代，無上一代")}</dd></> : null}
        {rc && <><dt>{t("最近調價")}</dt><dd className={`pchg pchg-${deltaDir(rc)}`}><span className="mono">{deltaText(rc, locale)}</span> <span className="muted">{priceKindLabel(rc.kind, locale)} {md(locale, rc.date)}</span></dd></>}
        <dt>{t(c.days === null ? "預計開賣" : "本代上市")}</dt><dd className="mono">{p.releasedTW}</dd>
        <dt className="dt-top"><Icon.history size={14} />{t("歷代上市")}</dt>
        <dd>
          <ol className="gens">
            {p.history.map((h, i) => {
              const gap = i < p.history.length - 1 ? monthsBetween(p.history[i + 1].date, h.date) : null;
              return (
                <li key={h.gen} className={i === 0 ? "cur" : undefined}>
                  <span className="mono">{h.date.slice(0, 7)}</span>
                  <span>{genLabel(h.gen)}{gap !== null && <span className="gap">{en ? ` · ${gap} mo. later` : ` · 相隔 ${gap} 個月`}</span>}</span>
                </li>
              );
            })}
          </ol>
        </dd>
        {p.next.expected ? (<><dt>{t("下一代預期")}</dt><dd><span className="mono">{ym(locale, p.next.expected)}</span> · <Name text={p.next.name} /></dd></>)
          : hasSignal ? (<><dt>{t("下一代預期")}</dt><dd>{p.next.note}</dd></>) : null}
      </dl>
      <Link href={href(locale, `/product/${p.slug}`)} className="card-link">{t("查看完整判定與歷代")}<Icon.arrow size={16} /></Link>
    </article>
  );
}
