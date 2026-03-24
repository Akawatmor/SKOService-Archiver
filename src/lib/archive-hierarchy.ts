import { promises as fs } from "node:fs";
import path from "node:path";
import yaml from "js-yaml";
import type { ArchiveMetadata } from "@/types/archive";
import { getArchiveCollections } from "@/lib/archive-store";

export type ArchiveCategoryNode = {
  id: string;
  metadata: ArchiveMetadata;
  parent: string | null;
  children: ArchiveCategoryNode[];
  level: number;
};

export type ArchiveHierarchy = {
  roots: ArchiveCategoryNode[];
  allById: Map<string, ArchiveCategoryNode>;
};

function computeLevels(node: ArchiveCategoryNode, level: number): void {
  node.level = level;
  for (const child of node.children) {
    computeLevels(child, level + 1);
  }
}

function isDescendantOf(nodeId: string, ancestorId: string, allById: Map<string, ArchiveCategoryNode>): boolean {
  let current = allById.get(nodeId);
  while (current) {
    if (current.id === ancestorId) return true;
    if (!current.parent) break;
    current = allById.get(current.parent);
  }
  return false;
}

export async function buildArchiveHierarchy(): Promise<ArchiveHierarchy> {
  try {
    const configPath = path.join(process.cwd(), "config.yaml");
    const configData = await fs.readFile(configPath, "utf-8");
    const config = (yaml.load(configData) as {
      rootCategories: Array<{ id: string; displayOrder: number }>;
    }) ?? { rootCategories: [] };

    const collections = await getArchiveCollections();
    const allById = new Map<string, ArchiveCategoryNode>();

    for (const collection of collections) {
      allById.set(collection.archive.id, {
        id: collection.archive.id,
        metadata: collection.archive,
        parent: collection.archive.parent ?? null,
        children: [],
        level: 0,
      });
    }

    const roots: ArchiveCategoryNode[] = [];

    for (const node of allById.values()) {
      if (node.parent) {
        const parentNode = allById.get(node.parent);
        if (parentNode) {
          parentNode.children.push(node);
        } else {
          roots.push(node);
        }
      } else {
        roots.push(node);
      }
    }

    roots.sort((a, b) => {
      const aIdx = config.rootCategories.findIndex((rc) => rc.id === a.id);
      const bIdx = config.rootCategories.findIndex((rc) => rc.id === b.id);
      const aRank = aIdx === -1 ? Number.MAX_SAFE_INTEGER : aIdx;
      const bRank = bIdx === -1 ? Number.MAX_SAFE_INTEGER : bIdx;
      if (aRank !== bRank) {
        return aRank - bRank;
      }
      return a.metadata.title.en.localeCompare(b.metadata.title.en);
    });

    function sortChildren(node: ArchiveCategoryNode) {
      node.children.sort((a, b) => a.metadata.title.en.localeCompare(b.metadata.title.en));
      node.children.forEach(sortChildren);
    }

    roots.forEach(sortChildren);
    roots.forEach((root) => computeLevels(root, 0));

    return { roots, allById };
  } catch (error) {
    console.error("Failed to build archive hierarchy:", error);
    return { roots: [], allById: new Map() };
  }
}

export { isDescendantOf };

export function getBreadcrumb(
  archiveId: string,
  hierarchy: ArchiveHierarchy
): ArchiveCategoryNode[] {
  const breadcrumb: ArchiveCategoryNode[] = [];

  let current = hierarchy.allById.get(archiveId);
  while (current) {
    breadcrumb.unshift(current);
    if (!current.parent) {
      break;
    }
    current = hierarchy.allById.get(current.parent);
  }

  return breadcrumb;
}
