import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import type { AppLocale } from "@/types/archive";
import type { ArchiveCategoryNode } from "@/lib/archive-hierarchy";
import { localize } from "@/lib/locales";

type Props = {
  breadcrumb: ArchiveCategoryNode[];
  locale: AppLocale;
};

export function CategoryBreadcrumb({ breadcrumb, locale }: Props) {
  if (breadcrumb.length === 0) return null;

  return (
    <nav className="mb-4 flex flex-wrap items-center gap-1 text-[13px]">
      <Link 
        href={`/${locale}/library`}
        className="flex items-center gap-1 text-foreground/40 transition-colors hover:text-foreground"
      >
        <Home className="h-3.5 w-3.5" />
      </Link>
      {breadcrumb.map((node, index) => {
        const isLast = index === breadcrumb.length - 1;
        const href = `/${locale}/library?collection=${encodeURIComponent(node.id)}`;

        return (
          <div key={node.id} className="flex items-center gap-1">
            <ChevronRight className="h-3.5 w-3.5 text-foreground/25" />
            {isLast ? (
              <span className="font-medium text-foreground">{localize(locale, node.metadata.title)}</span>
            ) : (
              <Link href={href} className="text-foreground/50 transition-colors hover:text-foreground">
                {localize(locale, node.metadata.title)}
              </Link>
            )}
          </div>
        );
      })}
    </nav>
  );
}
