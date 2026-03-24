import Link from "next/link";

import { getMediaIcon } from "@/components/icons";
import { PreviewRenderer } from "@/components/preview-renderer";
import { localize, MESSAGES } from "@/lib/locales";
import type { AppLocale, ArchiveItemMetadata, ArchiveMetadata } from "@/types/archive";
import { cn } from "@/lib/utils";
import { Lock, Globe } from "lucide-react";

type ItemCardProps = {
  locale: AppLocale;
  item: ArchiveItemMetadata;
  archive: ArchiveMetadata;
  className?: string;
};

export function ItemCard({ locale, item, archive, className }: ItemCardProps) {
  const dictionary = MESSAGES[locale];
  const Icon = getMediaIcon(item.mediaType);
  const isPrivate = item.visibility === "private";

  return (
    <article
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-xl border border-white/[0.06] bg-surface transition-all duration-200 hover:border-white/[0.12]",
        className
      )}
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface-2">
        <PreviewRenderer
          item={item}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          isThumbnail={true}
        />
        <div className="absolute left-2.5 top-2.5 flex items-center justify-center rounded-md border border-white/[0.08] bg-surface/90 p-1.5">
          <Icon className="size-3.5 text-foreground/50" />
        </div>
        <div className="absolute right-2.5 top-2.5 flex items-center gap-1 rounded-md border border-white/[0.08] bg-surface/90 px-2 py-1">
          {isPrivate ? (
            <>
              <Lock className="size-3 text-red-400/80" />
              <span className="text-[10px] font-medium text-red-400/80">{dictionary.privateLabel}</span>
            </>
          ) : (
            <>
              <Globe className="size-3 text-emerald-400/80" />
              <span className="text-[10px] font-medium text-emerald-400/80">{dictionary.publicLabel}</span>
            </>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <span className="text-[10px] font-medium uppercase tracking-wider text-foreground/40">
          {archive.category}
        </span>
        <h3 className="mt-1 line-clamp-1 text-[15px] font-medium text-foreground">
          <Link
            href={`/${locale}/archives/${archive.id}/${item.id}`}
            className="focus-ring outline-none"
          >
            <span className="absolute inset-0" />
            {localize(locale, item.title)}
          </Link>
        </h3>
        <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-foreground/50">
          {localize(locale, item.description)}
        </p>

        <div className="mt-auto pt-3">
          <div className="flex items-center justify-between">
            <div className="flex flex-wrap gap-1">
              {item.tags.slice(0, 2).map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center rounded bg-white/[0.04] px-1.5 py-0.5 text-[10px] font-medium text-foreground/45"
                >
                  {tag}
                </span>
              ))}
              {item.tags.length > 2 && (
                <span className="inline-flex items-center rounded bg-white/[0.04] px-1.5 py-0.5 text-[10px] font-medium text-foreground/35">
                  +{item.tags.length - 2}
                </span>
              )}
            </div>
            <span className="text-[11px] tabular-nums text-foreground/35">
              {new Date(item.createdAt).toLocaleDateString(locale === "th" ? "th-TH" : "en-US", {
                month: "short",
                day: "numeric",
              })}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
