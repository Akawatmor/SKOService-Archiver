import Link from "next/link";

import { MESSAGES } from "@/lib/locales";
import { cn } from "@/lib/utils";
import type { AppLocale } from "@/types/archive";
import { LanguageSwitcher } from "@/components/language-switcher";

type Props = {
  locale: AppLocale;
  className?: string;
};

export function TopNav({ locale, className }: Props) {
  const dictionary = MESSAGES[locale];

  const links = [
    { href: `/${locale}/library`, label: dictionary.navBrowse },
    { href: `/${locale}/upload`, label: dictionary.navUpload },
    { href: `/${locale}/account`, label: dictionary.navAccount },
  ];

  return (
    <nav className={cn("sticky top-0 z-40 border-b border-white/10 bg-background/90 backdrop-blur-lg", className)}>
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
        <Link href={`/${locale}`} className="inline-flex items-center gap-2 text-lg font-black tracking-tight text-foreground">
          SArchive
        </Link>

        <div className="flex items-center gap-3">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-lg px-3 py-1.5 text-sm font-semibold text-foreground/55 transition-all hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
          <div className="ml-auto flex gap-2 pl-3 border-l border-white/10">
            <LanguageSwitcher locale={locale} />
          </div>
        </div>
      </div>
    </nav>
  );
}
