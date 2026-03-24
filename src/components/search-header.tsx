import { Search } from "lucide-react";
import { useId } from "react";

import { MESSAGES } from "@/lib/locales";
import { cn } from "@/lib/utils";
import type { AppLocale } from "@/types/archive";
import { LanguageSwitcher } from "@/components/language-switcher";

type Props = {
  locale: AppLocale;
  initialQuery?: string;
  className?: string;
};

export function SearchHeader({ locale, initialQuery = "", className }: Props) { 
  const dictionary = MESSAGES[locale];
  const id = useId();

  return (
    <header className={cn("bg-surface border-b border-white/[0.06]", className)}>
      <div className="mx-auto max-w-5xl px-4 py-10 md:py-14">
        <div className="flex flex-col items-center text-center">
          <div className="mb-1 flex items-center gap-2">
            <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            <span className="text-xs font-medium uppercase tracking-wider text-foreground/50">
              Online
            </span>
          </div>
          
          <h1 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
            {dictionary.appTitle}
          </h1>
          
          <p className="mt-2 max-w-md text-sm text-foreground/50">
            {dictionary.appTagline}
          </p>

          <LanguageSwitcher locale={locale} variant="header" className="mt-4" />
        </div>

        <form 
          className="mx-auto mt-6 flex w-full max-w-2xl flex-col gap-2 sm:flex-row" 
          action={`/${locale}/library`}
        >
          <div className="relative flex-1">
            <label htmlFor={`search-${id}`} className="sr-only">
              {dictionary.searchPlaceholder}
            </label>
            <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-foreground/30">
              <Search className="size-4" />
            </div>
            <input
              id={`search-${id}`}
              name="q"
              defaultValue={initialQuery}
              className="focus-ring h-10 w-full rounded-lg border border-white/[0.08] bg-background pl-9 pr-3 text-sm text-foreground transition-colors hover:border-white/15 focus:border-white/20 placeholder:text-foreground/30 md:h-11"
              placeholder={dictionary.searchPlaceholder}
            />
          </div>
          <button
            className="focus-ring h-10 shrink-0 rounded-lg bg-foreground px-5 text-sm font-medium text-background transition-colors hover:bg-foreground/90 md:h-11"
            type="submit"
          >
            {dictionary.searchButton}
          </button>
        </form>
      </div>
    </header>
  );
}
