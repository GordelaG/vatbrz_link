import type { Metadata } from "next";
import { BASE_PATH, SITE_ORIGIN } from "@/lib/base-path";
import { fontVariables } from "@/lib/fonts";
import { getDictionarySync } from "@/lib/i18n";
import "./globals.css";

const defaultDict = getDictionarySync("pt-br");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: defaultDict.meta.title,
  description: defaultDict.meta.description,
};

const bootScript = `(function(){try{var base=${JSON.stringify(BASE_PATH)};var p=window.location.pathname;var rel=base&&p.indexOf(base)===0?p.slice(base.length):p;if(rel==='/en'||rel.indexOf('/en/')===0){document.documentElement.lang='en'}}catch(e){}})()`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className={fontVariables} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        {children}
      </body>
    </html>
  );
}
