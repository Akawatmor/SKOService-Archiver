"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import type { AppLocale } from "@/types/archive";

type Props = {
  locale: AppLocale;
  className?: string;
  variant?: "navbar" | "header";
};

export function LanguageSwitcher({ locale, className, variant = "navbar" }: Props) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Extract the current path without locale
  const pathWithoutLocale = pathname.replace(/^\/(en|th)/, "");
  const queryString = searchParams.toString();

  const getHref = (newLocale: string) => {
    const href = `/${newLocale}${pathWithoutLocale}`;
    return queryString ? `${href}?${queryString}` : href;
  };

  if (variant === "header") {
    return (
      <div className={cn("flex gap-2", className)}>
        {["en", "th"].map((l) => (
          <Link
            key={l}
            href={getHref(l)}
            className={cn(
              "chip focus-ring inline-flex items-center justify-center text-xs font-semibold transition-colors",
              locale === l
                ? "bg-foreground text-background border-foreground"
                : "hover:bg-surface"
            )}
          >
            {l === "en" ? "EN" : "TH"}
          </Link>
        ))}
      </div>
    );
  }

  return (
    <div className={cn("flex gap-2", className)}>
      {["en", "th"].map((l) => (
        <Link
          key={l}
          href={getHref(l)}
          className={cn(
            "text-xs font-semibold transition-colors px-2 py-1 rounded-md",
            locale === l
              ? "bg-foreground text-background"
              : "text-foreground/55 hover:text-foreground"
          )}
        >
          {l === "en" ? "EN" : "TH"}
        </Link>
      ))}
    </div>
  );
}
