import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { localize } from "@/lib/locales";
import type { ArchiveCategoryNode } from "@/lib/archive-hierarchy";
import type { AppLocale } from "@/types/archive";

type Props = {
  roots: ArchiveCategoryNode[];
  locale: AppLocale;
  activeCollection?: string;
  query?: string;
  media?: string;
  sort?: string;
  countsById: Record<string, number>;
  allById?: Map<string, ArchiveCategoryNode>;
};

function buildCategoryHref(
  locale: AppLocale,
  categoryId: string,
  query?: string,
  media?: string,
  sort?: string
): string {
  const params = new URLSearchParams({ collection: categoryId });
  if (query) params.set("q", query);
  if (media) params.set("media", media);
  if (sort) params.set("sort", sort);
  return `/${locale}/library?${params.toString()}`;
}

function isAncestorOf(
  nodeId: string,
  targetId: string | undefined,
  allById: Map<string, ArchiveCategoryNode>
): boolean {
  if (!targetId) return false;
  let current = allById.get(targetId);
  while (current) {
    if (current.parent === nodeId) return true;
    if (!current.parent) break;
    current = allById.get(current.parent);
  }
  return false;
}

function getTotalCount(node: ArchiveCategoryNode, countsById: Record<string, number>): number {
  let total = countsById[node.id] ?? 0;
  for (const child of node.children) {
    total += getTotalCount(child, countsById);
  }
  return total;
}

function CategoryNode({
  node,
  locale,
  activeCollection,
  query,
  media,
  sort,
  countsById,
  allById,
  depth,
}: {
  node: ArchiveCategoryNode;
  locale: AppLocale;
  activeCollection: string | undefined;
  query: string | undefined;
  media: string | undefined;
  sort: string | undefined;
  countsById: Record<string, number>;
  allById: Map<string, ArchiveCategoryNode>;
  depth: number;
}) {
  const hasChildren = node.children.length > 0;
  const isActive = activeCollection === node.id;
  const isAncestor = isAncestorOf(node.id, activeCollection, allById);
  const shouldExpand = isActive || isAncestor;
  const totalCount = getTotalCount(node, countsById);
  const href = buildCategoryHref(locale, node.id, query, media, sort);

  const paddingLeft = depth * 16;

  if (!hasChildren) {
    return (
      <Link
        key={node.id}
        href={href}
        className={`group flex items-center gap-2 rounded-lg px-3 py-2 text-[13px] transition-colors ${
          isActive
            ? "bg-white/10 font-medium text-foreground"
            : "text-foreground/60 hover:bg-white/[0.04] hover:text-foreground"
        }`}
        style={{ paddingLeft: `${paddingLeft + 12}px` }}
      >
        <span className="truncate flex-1">{localize(locale, node.metadata.title)}</span>
        {totalCount > 0 && (
          <span className="text-[11px] tabular-nums text-foreground/40">{totalCount}</span>
        )}
      </Link>
    );
  }

  return (
    <details key={node.id} open={shouldExpand} className="group/details">
      <summary
        className={`flex cursor-pointer list-none items-center gap-2 rounded-lg px-3 py-2 text-[13px] transition-colors ${
          isActive
            ? "bg-white/10 font-medium text-foreground"
            : "text-foreground/60 hover:bg-white/[0.04] hover:text-foreground"
        }`}
        style={{ paddingLeft: `${paddingLeft + 12}px` }}
      >
        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-foreground/40 transition-transform group-open/details:rotate-90" />
        <Link
          href={href}
          className="truncate flex-1 hover:text-foreground"
          onClick={(e) => e.stopPropagation()}
        >
          {localize(locale, node.metadata.title)}
        </Link>
        {totalCount > 0 && (
          <span className="text-[11px] tabular-nums text-foreground/40">{totalCount}</span>
        )}
      </summary>
      <div className="mt-0.5 border-l border-white/[0.06]" style={{ marginLeft: `${paddingLeft + 22}px` }}>
        {node.children.map((child) => (
          <CategoryNode
            key={child.id}
            node={child}
            locale={locale}
            activeCollection={activeCollection}
            query={query}
            media={media}
            sort={sort}
            countsById={countsById}
            allById={allById}
            depth={depth + 1}
          />
        ))}
      </div>
    </details>
  );
}

export function CategoryTree({
  roots,
  locale,
  activeCollection,
  query,
  media,
  sort,
  countsById,
  allById = new Map(),
}: Props) {
  return (
    <nav className="space-y-0.5">
      {roots.map((node) => (
        <CategoryNode
          key={node.id}
          node={node}
          locale={locale}
          activeCollection={activeCollection}
          query={query}
          media={media}
          sort={sort}
          countsById={countsById}
          allById={allById}
          depth={0}
        />
      ))}
    </nav>
  );
}
