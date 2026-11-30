import Link from "next/link";
import { href, tr, type Locale } from "@/lib/i18n";
import { HeaderCategoryLinks } from "./CategoryNav";
import { Icon } from "./Icons";
import { LangSwitch } from "./LangSwitch";

export function Header({ locale }: { locale: Locale }) {
  const t = (s: string) => tr(locale, s);
  return (
    <header className="site-header">
      <div className="container header-row">
        <Link href={href(locale, "/")} className="logo"><Icon.logo />{t("買點")}</Link>
        <nav className="nav">
          <HeaderCategoryLinks locale={locale} />
          <Link href={href(locale, "/#how")} className="nav-muted"><Icon.help />{t("判定方式")}</Link>
        </nav>
        <LangSwitch locale={locale} />
      </div>
    </header>
  );
}

export function Footer({ locale }: { locale: Locale }) {
  const t = (s: string) => tr(locale, s);
  return (
    <footer className="site-footer">
      <div className="container footer-row">
        <div className="footer-note">{t("本站為獨立資訊站，與 Apple Inc. 無關。Apple、iPhone、iPad、Mac 等為 Apple Inc. 之商標。傳聞內容皆為改寫摘要並附原文連結；價格以 Apple 台灣官網為準。產品圖為本站自繪示意圖，非官方圖片。")}</div>
        <div className="footer-links"><Link href={href(locale, "/updates")}>{t("最近消息")}</Link><Link href={href(locale, "/#how")}>{t("判定方式")}</Link><LangSwitch locale={locale} /></div>
      </div>
    </footer>
  );
}
