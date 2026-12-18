import Image from "next/image";
import Link from "next/link";
import FlightBackdrop from "@/components/FlightBackdrop";
import LinkIcon, { ArrowUpRightIcon } from "@/components/LinkIcon";
import { getDictionary } from "@/getDictionary";
import { assetPath } from "@/lib/base-path";
import { normalizeLang } from "@/lib/i18n";
import { getPrimaryLinks, getSocialLinks } from "@/lib/links";

export default async function LinksPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = normalizeLang(rawLang);
  const dict = await getDictionary(lang);
  const primaryLinks = getPrimaryLinks(lang);
  const socialLinks = getSocialLinks(lang);
  const otherLang = lang === "pt-br" ? "en" : "pt-br";

  return (
    <div className="page-shell">
      <FlightBackdrop />

      <Link
        href={`/${otherLang}/`}
        className="lang-toggle"
        aria-label={dict.nav.switchLanguageAria}
        title={dict.nav.switchLanguageAria}
      >
        <LinkIcon name="globe" size={16} />
        <span>{dict.nav.switchLanguageLabel}</span>
      </Link>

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
              className={
                item.featured ? "link-card link-card--featured" : "link-card"
              }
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

        {socialLinks.length > 0 && (
          <div
            className="socials-row"
            role="navigation"
            aria-label={dict.nav.socialsAria}
          >
            {socialLinks.map((social) => (
              <a
                key={social.id}
                className="social-link"
                href={social.href}
                target={social.isMailto ? undefined : "_blank"}
                rel={social.isMailto ? undefined : "noopener noreferrer"}
                aria-label={social.label}
                title={social.label}
              >
                <LinkIcon name={social.icon} size={24} />
              </a>
            ))}
          </div>
        )}

        <footer className="links-footer">
          {dict.footer.division}
          <br />
          {dict.footer.disclaimer}
        </footer>
      </main>
    </div>
  );
}
