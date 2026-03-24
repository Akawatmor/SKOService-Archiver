import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";

import { PreviewRenderer } from "@/components/preview-renderer";
import { getItemById } from "@/lib/archive-store";
import { isLocale, localize, MESSAGES } from "@/lib/locales";
import type { AppLocale } from "@/types/archive";

type PageProps = {
  params: Promise<{ locale: string; archiveId: string; itemId: string }>;
};

export default async function ArchiveItemPage({ params }: PageProps) {
  const { locale: localeRaw, archiveId, itemId } = await params;

  if (!isLocale(localeRaw)) {
    notFound();
  }

  const locale: AppLocale = localeRaw;
  const dictionary = MESSAGES[locale];
  const result = await getItemById(archiveId, itemId);

  if (!result) {
    notFound();
  }

  if (result.item.visibility === "private") {
    return (
      <main className="min-h-screen bg-background">
        <div className="mx-auto max-w-3xl px-4 py-8">
          <div className="rounded-xl border border-white/[0.06] bg-surface p-6">
            <h1 className="text-xl font-medium text-foreground">Private Item</h1>
            <p className="mt-2 text-sm text-foreground/60">
              This record is private. Authentication required.
            </p>
            <Link 
              href={`/${locale}/library`} 
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-4xl px-4 py-6">
        {/* Back Link */}
        <Link 
          href={`/${locale}/library`}
          className="mb-4 inline-flex items-center gap-1.5 text-[13px] text-foreground/50 transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {dictionary.allArchives}
        </Link>

        <article className="rounded-xl border border-white/[0.06] bg-surface">
          {/* Header */}
          <div className="border-b border-white/[0.06] p-5">
            <span className="text-[11px] font-medium uppercase tracking-wider text-foreground/40">
              {result.archive.category}
            </span>
            <h1 className="mt-1 text-2xl font-medium tracking-tight text-foreground">
              {localize(locale, result.item.title)}
            </h1>
            {result.item.description && (
              <p className="mt-2 text-sm text-foreground/60">
                {localize(locale, result.item.description)}
              </p>
            )}
          </div>

          {/* Preview */}
          <div className="p-4">
            <PreviewRenderer 
              item={result.item} 
              className="h-[55vh] min-h-[300px] w-full rounded-lg border border-white/[0.06] bg-black/30 object-contain" 
            />
          </div>

          {/* Footer */}
          <div className="border-t border-white/[0.06] p-5">
            {/* Tags */}
            {result.item.tags.length > 0 && (
              <div className="mb-4 flex flex-wrap gap-1.5">
                {result.item.tags.map((tag) => (
                  <span key={tag} className="chip text-[12px]">
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-2">
              <Link 
                href={`/${locale}/library?collection=${encodeURIComponent(archiveId)}`}
                className="rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background transition-colors hover:bg-foreground/90"
              >
                View Collection
              </Link>
              <a 
                href={result.item.filePath} 
                target="_blank" 
                rel="noreferrer" 
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-surface-2 px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-white/15"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Open File
              </a>
            </div>
          </div>
        </article>
      </div>
    </main>
  );
}
