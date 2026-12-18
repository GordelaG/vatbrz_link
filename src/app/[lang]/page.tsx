import Image from "next/image";
import FlightBackdrop from "@/components/FlightBackdrop";
import LinkIcon, { ArrowUpRightIcon } from "@/components/LinkIcon";
import { getDictionary } from "@/getDictionary";
import { assetPath } from "@/lib/base-path";
import { normalizeLang } from "@/lib/i18n";
import { getPrimaryLinks } from "@/lib/links";

export default async function LinksPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = normalizeLang(rawLang);
  const dict = await getDictionary(lang);
  const primaryLinks = getPrimaryLinks(lang);
  const otherLang = lang === "pt-br" ? "en" : "pt-br";

  return (
    <div className="page-shell">
      <FlightBackdrop />

      <a
        href={assetPath(`/${otherLang}/`)}
        hrefLang={otherLang === "pt-br" ? "pt-BR" : "en"}
        className="lang-toggle"
        aria-label={dict.nav.switchLanguageAria}
        title={dict.nav.switchLanguageAria}
      >
        <LinkIcon name="globe" size={16} />
        <span>{dict.nav.switchLanguageLabel}</span>
      </a>

      <main id="main-content" className="links-main">
        <Image
          src={assetPath("/logos/vatbrz_logo.svg")}
          alt={dict.hero.logoAlt}
          width={220}
          height={73}
          priority
          className="brand-logo"
        />

        <header className="hero-header">
          <span className="hero-eyebrow">{dict.hero.eyebrow}</span>
          <h1 className="hero-title">
            {dict.hero.titlePrefix}{" "}
            <span className="hero-highlight">{dict.hero.titleEmphasis}</span>
          </h1>
          <p className="hero-description">{dict.hero.description}</p>
        </header>

        <nav aria-label={dict.nav.linksAria} className="links-nav">
          {primaryLinks.map((item) => (
            <a
              key={item.id}
              className="link-card"
              href={item.href}
              target={item.isMailto ? undefined : "_blank"}
              rel={item.isMailto ? undefined : "noopener noreferrer"}
            >
              <span className="link-icon-badge">
                <LinkIcon name={item.icon} size={24} />
              </span>
              <span className="link-text">
                <strong className="link-title">{item.title}</strong>
                {item.subtitle && (
                  <span className="link-subtitle">{item.subtitle}</span>
                )}
              </span>
              <ArrowUpRightIcon size={20} />
            </a>
          ))}
        </nav>

        <footer className="links-footer">
          {dict.footer.division}
          <br />
          {dict.footer.disclaimer}
        </footer>
      </main>
    </div>
  );
}
