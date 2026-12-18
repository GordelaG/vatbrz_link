import rawConfig from "../../links.config.json";
import type { Lang } from "./i18n";

export const ICON_NAMES = [
  "youtube",
  "chat",
  "discord",
  "globe",
  "facebook",
  "mail",
  "x",
  "instagram",
  "github",
  "twitch",
  "tiktok",
  "whatsapp",
  "telegram",
  "radar",
  "plane",
  "calendar",
  "book",
  "headset",
  "star",
  "link",
] as const;

export type LinkIconName = (typeof ICON_NAMES)[number];

const ICON_SET = new Set<string>(ICON_NAMES);

export type LocalizedText = Record<Lang, string>;
export type LinkHref = string | LocalizedText;

export interface LinkItemConfig {
  id: string;
  url: LinkHref;
  icon: string;
  featured?: boolean;
  enabled?: boolean;
  title: LocalizedText;
  subtitle?: LocalizedText;
}

export interface SocialItemConfig {
  id: string;
  url: LinkHref;
  icon: string;
  enabled?: boolean;
  label: LocalizedText;
}

export interface LinksConfig {
  links: LinkItemConfig[];
  socials: SocialItemConfig[];
}

export interface ResolvedLink {
  id: string;
  href: string;
  isMailto: boolean;
  icon: LinkIconName;
  featured: boolean;
  title: string;
  subtitle?: string;
}

export interface ResolvedSocialLink {
  id: string;
  href: string;
  isMailto: boolean;
  icon: LinkIconName;
  label: string;
}

export function isValidIconName(icon: string): icon is LinkIconName {
  return ICON_SET.has(icon);
}

export function safeHref(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol === "https:" ||
      parsed.protocol === "http:" ||
      parsed.protocol === "mailto:"
    ) {
      return parsed.href;
    }
    return null;
  } catch {
    return null;
  }
}

export function resolveLocalizedValue(value: LinkHref, lang: Lang): string {
  if (typeof value === "string") return value;
  return value[lang] ?? value["pt-br"];
}

export function getPrimaryLinks(
  lang: Lang,
  config: LinksConfig = rawConfig as LinksConfig,
): ResolvedLink[] {
  const items: ResolvedLink[] = [];
  for (const entry of config.links) {
    if (entry.enabled === false) continue;
    const href = safeHref(resolveLocalizedValue(entry.url, lang));
    if (!href) continue;
    const title = entry.title[lang]?.trim();
    if (!title) continue;
    const subtitle = entry.subtitle?.[lang]?.trim() || undefined;
    items.push({
      id: entry.id,
      href,
      isMailto: href.startsWith("mailto:"),
      icon: isValidIconName(entry.icon) ? entry.icon : "link",
      featured: Boolean(entry.featured),
      title,
      subtitle,
    });
  }
  return items;
}

export function getSocialLinks(
  lang: Lang,
  config: LinksConfig = rawConfig as LinksConfig,
): ResolvedSocialLink[] {
  const items: ResolvedSocialLink[] = [];
  for (const entry of config.socials) {
    if (entry.enabled === false) continue;
    const href = safeHref(resolveLocalizedValue(entry.url, lang));
    if (!href) continue;
    const label = entry.label[lang]?.trim();
    if (!label) continue;
    items.push({
      id: entry.id,
      href,
      isMailto: href.startsWith("mailto:"),
      icon: isValidIconName(entry.icon) ? entry.icon : "link",
      label,
    });
  }
  return items;
}
