"use client";

import { href, LOCALE_COOKIE, type Locale, type PageName } from "@/i18n/config";

// Links to the same page in the other language and remembers the choice,
// so the home page stops redirecting by browser language.
export function LanguageSwitch({ lang, page, label, short }: { lang: Locale; page: PageName; label: string; short: string }) {
  const other: Locale = lang === "fr" ? "en" : "fr";
  return (
    <a
      href={href(page, other)}
      hrefLang={other}
      lang={other}
      aria-label={label}
      onClick={() => {
        document.cookie = `${LOCALE_COOKIE}=${other}; path=/; max-age=31536000; samesite=lax`;
      }}
      className="inline-flex h-8 min-w-10 items-center justify-center bg-brand-ink px-2 text-[14px] font-bold text-brand-paper"
    >
      {short}
    </a>
  );
}
