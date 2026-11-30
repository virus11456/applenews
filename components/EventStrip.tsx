import Link from "next/link";
import { upcomingEvents } from "@/lib/events";
import { href, localizeEvent, shortDate, tr, type Locale } from "@/lib/i18n";
import { daysBetween } from "@/lib/verdict";
import { Icon } from "./Icons";

export function EventStrip({ today, locale = "zh" }: { today: string; locale?: Locale }) {
  const en = locale === "en";
  const t = (s: string) => tr(locale, s);
  const events = upcomingEvents(today).map((e) => localizeEvent(e, locale));
  if (events.length === 0) return null;
  return (
    <section className="events" aria-label={t("即將到來的發表會")}>
      <div className="container">
        <div className="events-head"><Icon.radar size={20} /><span>{t("即將到來的發表")}</span><span className="muted">{t("日期為美國時間，台灣開賣通常更晚")}</span></div>
        <div className="events-list">
          {events.map((e) => {
            const left = daysBetween(today, e.date);
            return (
              <div className="event" key={e.date}>
                <div className="event-when">
                  <div className="mono event-date">{shortDate(locale, e.date)}</div>
                  <div className="event-left">{left === 0 ? t("今天") : en ? `In ${left} day${left === 1 ? "" : "s"}` : `還有 ${left} 天`}</div>
                </div>
                <div className="event-body">
                  <div className="event-title">
                    <span>{e.title}</span>
                    <span className={`event-tag ${e.confirmed ? "on" : ""}`}>{t(e.confirmed ? "官方確認" : "媒體報導")}</span>
                  </div>
                  <div className="muted event-note">{e.note} · {t("來源：")}<a className="nowrap" href={e.url} target="_blank" rel="noopener noreferrer">{e.source}</a></div>
                  <div className="event-products">
                    {e.products.map((p) => <Link key={p.slug} href={href(locale, `/product/${p.slug}`)} className="event-chip">{p.label}</Link>)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <Link href={href(locale, "/updates")} className="events-more">{t("看所有最近消息")}<Icon.arrow size={16} /></Link>
      </div>
    </section>
  );
}
