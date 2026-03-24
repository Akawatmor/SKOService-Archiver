import { notFound } from "next/navigation";
import Link from "next/link";
import {
  ArrowUpDown,
  FolderOpen,
  Library,
  Upload,
  UserRound,
  Search,
} from "lucide-react";

import { getArchiveCollections, getLatestItems, searchArchiveItems } from "@/lib/archive-store";
import { isLocale, localize, MESSAGES } from "@/lib/locales";
import { buildArchiveHierarchy, getBreadcrumb } from "@/lib/archive-hierarchy";
import type { AppLocale, ArchiveItemMetadata, ArchiveMetadata } from "@/types/archive";
import { ItemCard } from "@/components/item-card";
import { CategoryBreadcrumb } from "@/components/category-breadcrumb";
import { CategoryTree } from "@/components/category-tree";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string; collection?: string; media?: string; sort?: string }>;
};

export default async function LibraryPage({ params, searchParams }: PageProps) {
  const { locale: localeRaw } = await params;
  const { q: query = "", collection: collectionFilter = "", media = "", sort = "latest" } = await searchParams;

  if (!isLocale(localeRaw)) {
    notFound();
  }

  const locale: AppLocale = localeRaw;
  const dictionary = MESSAGES[locale];

  const hierarchy = await buildArchiveHierarchy();
  const breadcrumb = collectionFilter ? getBreadcrumb(collectionFilter, hierarchy) : [];
  const selectedNode = collectionFilter ? hierarchy.allById.get(collectionFilter) : undefined;

  const collections = await getArchiveCollections();
  const countsById = Object.fromEntries(
    collections.map((collection) => [collection.archive.id, collection.items.length])
  );
  const selectedCollection = collectionFilter
    ? collections.find((collection) => collection.archive.id === collectionFilter)
    : null;

  let results: Array<{ item: ArchiveItemMetadata; archive: ArchiveMetadata }>;

  if (query) {
    const searchMatches = await searchArchiveItems(query, locale, true);
    results = searchMatches.map((match) => ({ item: match.item, archive: match.archive }));

    if (collectionFilter) {
      results = results.filter((entry) => entry.archive.id === collectionFilter);
    }
  } else if (collectionFilter) {
    const collection = collections.find((entry) => entry.archive.id === collectionFilter);
    results = collection ? collection.items.map((item) => ({ item, archive: collection.archive })) : [];
  } else {
    results = await getLatestItems(24);
  }

  if (media) {
    results = results.filter((entry) => entry.item.mediaType === media);
  }

  if (sort === "title") {
    results = [...results].sort((a, b) =>
      localize(locale, a.item.title).localeCompare(localize(locale, b.item.title), locale)
    );
  } else {
    results = [...results].sort((a, b) => (a.item.createdAt < b.item.createdAt ? 1 : -1));
  }

  const mediaOptions = ["image", "audio", "video", "pdf", "web_capture", "file"];
  const sortOptions = [
    { value: "latest", label: locale === "en" ? "Latest" : "ล่าสุด" },
    { value: "title", label: locale === "en" ? "Title" : "ตามชื่อ" },
  ];

  return (
    <main className="min-h-screen bg-background">
      {/* Search Bar */}
      <div className="border-b border-white/[0.06] bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-4">
          <form className="flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <label htmlFor="library-search" className="sr-only">
                {dictionary.searchPlaceholder}
              </label>
              <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-foreground/30">
                <Search className="size-4" />
              </div>
              <input
                id="library-search"
                name="q"
                defaultValue={query}
                className="focus-ring h-10 w-full rounded-lg border border-white/[0.08] bg-background pl-9 pr-3 text-sm text-foreground transition-colors hover:border-white/15 placeholder:text-foreground/30"
                placeholder={dictionary.searchPlaceholder}
              />
            </div>
            {collectionFilter && <input type="hidden" name="collection" value={collectionFilter} />}
            {media && <input type="hidden" name="media" value={media} />}
            {sort && <input type="hidden" name="sort" value={sort} />}
            <button
              className="focus-ring h-10 shrink-0 rounded-lg bg-foreground px-5 text-sm font-medium text-background transition-colors hover:bg-foreground/90"
              type="submit"
            >
              {dictionary.searchButton}
            </button>
          </form>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[220px_1fr]">
          {/* Mobile Categories */}
          <div className="mb-2 block lg:hidden">
            <div className="scrollbar-hide flex gap-2 overflow-x-auto pb-2">
              <Link
                href={`/${locale}/library${query ? `?q=${query}` : ""}`}
                className={`chip shrink-0 ${!collectionFilter ? "bg-white/10 border-white/15" : ""}`}
              >
                {dictionary.allArchives}
              </Link>
              {hierarchy.roots.map((node) => (
                <Link
                  key={node.id}
                  href={`/${locale}/library?collection=${encodeURIComponent(node.id)}${query ? `&q=${query}` : ""}`}
                  className={`chip shrink-0 ${collectionFilter === node.id ? "bg-white/10 border-white/15" : ""}`}
                >
                  {localize(locale, node.metadata.title)}
                </Link>
              ))}
            </div>
          </div>

          {/* Desktop Sidebar */}
          <aside className="hidden lg:block">
            <div className="sticky top-6 rounded-xl border border-white/[0.06] bg-surface p-4">
              <h2 className="mb-3 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-foreground/40">
                <Library className="h-3.5 w-3.5" />
                {dictionary.categories}
              </h2>
              <div className="space-y-0.5">
                <Link
                  href={`/${locale}/library${query ? `?q=${query}` : ""}`}
                  className={`flex items-center gap-2 rounded-lg px-3 py-2 text-[13px] transition-colors ${!collectionFilter ? "bg-white/10 font-medium text-foreground" : "text-foreground/60 hover:bg-white/[0.04] hover:text-foreground"}`}
                >
                  {dictionary.allArchives}
                </Link>
                <CategoryTree
                  roots={hierarchy.roots}
                  locale={locale}
                  activeCollection={collectionFilter || undefined}
                  query={query || undefined}
                  media={media || undefined}
                  sort={sort || undefined}
                  countsById={countsById}
                  allById={hierarchy.allById}
                />
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <section>
            {/* Actions Row */}
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <Link
                href={`/${locale}/upload`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-surface px-3 py-2 text-[13px] font-medium text-foreground transition-colors hover:border-white/15"
              >
                <Upload className="h-3.5 w-3.5" />
                {dictionary.navUpload}
              </Link>
              <Link
                href={`/${locale}/account`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-surface px-3 py-2 text-[13px] font-medium text-foreground transition-colors hover:border-white/15"
              >
                <UserRound className="h-3.5 w-3.5" />
                {dictionary.navAccount}
              </Link>

              <div className="ml-auto flex items-center gap-1 text-[13px] text-foreground/50">
                <ArrowUpDown className="h-3.5 w-3.5" />
                {sortOptions.map((entry) => {
                  const params = new URLSearchParams({ sort: entry.value });
                  if (query) params.set("q", query);
                  if (collectionFilter) params.set("collection", collectionFilter);
                  if (media) params.set("media", media);

                  return (
                    <Link
                      key={entry.value}
                      href={`/${locale}/library?${params.toString()}`}
                      className={`rounded px-2 py-1 transition-colors ${sort === entry.value ? "bg-white/[0.06] text-foreground" : "hover:text-foreground"}`}
                    >
                      {entry.label}
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Header */}
            <div className="mb-4 flex items-center justify-between rounded-xl border border-white/[0.06] bg-surface px-4 py-3">
              <h1 className="text-lg font-medium text-foreground">
                {collectionFilter
                  ? selectedCollection
                    ? localize(locale, selectedCollection.archive.title)
                    : collectionFilter
                  : query
                    ? dictionary.results
                    : dictionary.latestItems}
              </h1>
              <span className="rounded-md bg-white/[0.06] px-2.5 py-1 text-[13px] tabular-nums text-foreground/60">
                {results.length} {locale === "en" ? "items" : "รายการ"}
              </span>
            </div>

            {/* Breadcrumb */}
            {breadcrumb.length > 0 && <CategoryBreadcrumb breadcrumb={breadcrumb} locale={locale} />}

            {/* Subcategories */}
            {selectedNode && selectedNode.children.length > 0 && (
              <div className="mb-4 rounded-xl border border-white/[0.06] bg-surface p-3">
                <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-foreground/40">
                  {locale === "en" ? "Subcategories" : "หมวดหมู่ย่อย"}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {selectedNode.children.map((child) => {
                    const params = new URLSearchParams({ collection: child.id });
                    if (query) params.set("q", query);
                    if (media) params.set("media", media);
                    if (sort) params.set("sort", sort);

                    return (
                      <Link
                        key={child.id}
                        href={`/${locale}/library?${params.toString()}`}
                        className="chip text-[12px]"
                      >
                        {localize(locale, child.metadata.title)}
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Media Filter */}
            <div className="mb-4 flex flex-wrap gap-1.5">
              <Link
                href={`/${locale}/library?${new URLSearchParams({ ...(query ? { q: query } : {}), ...(collectionFilter ? { collection: collectionFilter } : {}), ...(sort ? { sort } : {}) }).toString()}`}
                className={`chip text-[12px] ${media ? "" : "bg-white/[0.06] border-white/15"}`}
              >
                All
              </Link>
              {mediaOptions.map((entry) => {
                const params = new URLSearchParams({ media: entry });
                if (query) params.set("q", query);
                if (collectionFilter) params.set("collection", collectionFilter);
                if (sort) params.set("sort", sort);

                return (
                  <Link
                    key={entry}
                    href={`/${locale}/library?${params.toString()}`}
                    className={`chip text-[12px] ${media === entry ? "bg-white/[0.06] border-white/15" : ""}`}
                  >
                    {entry}
                  </Link>
                );
              })}
            </div>

            {/* Results */}
            {results.length === 0 ? (
              <div className="flex min-h-[50vh] flex-col items-center justify-center rounded-xl border border-white/[0.06] bg-surface p-8 text-center">
                <div className="mb-4 rounded-xl border border-white/[0.06] bg-surface-2 p-4">
                  <FolderOpen className="h-8 w-8 text-foreground/20" />
                </div>
                <h3 className="mb-1 text-lg font-medium text-foreground">{dictionary.noResults}</h3>
                <p className="mb-6 max-w-sm text-sm text-foreground/50">
                  {locale === "en"
                    ? "No items match your current filters."
                    : "ไม่พบรายการที่ตรงกับตัวกรองปัจจุบัน"}
                </p>
                {(query || collectionFilter) && (
                  <Link
                    href={`/${locale}/library`}
                    className="rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background transition-colors hover:bg-foreground/90"
                  >
                    {locale === "en" ? "Clear Filters" : "ล้างตัวกรอง"}
                  </Link>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {results.map(({ item, archive }) => (
                  <ItemCard key={item.id} item={item} archive={archive} locale={locale} />
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
