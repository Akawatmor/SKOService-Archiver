import { promises as fs, Dirent } from "node:fs";
import path from "node:path";
import yaml from "js-yaml";

import type {
  AppLocale,
  ArchiveItemMetadata,
  ArchiveMetadata,
  ArchiveWithItems,
  SearchResult,
} from "@/types/archive";

const ARCHIVE_ROOT = path.join(process.cwd(), "archives");
const MASTER_INDEX_PATH = path.join(process.cwd(), "master_index.yaml");

type MasterIndexEntry = {
  schema?: string;
  path?: string;
  node_config?: unknown;
  metadata?: Record<string, unknown>;
  lyrics?: unknown;
};

function normalizeSegment(segment: string): string {
  return segment
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[\\/:*?"<>|]/g, "_");
}

function buildArchiveId(segments: string[]): string {
  return segments.map(normalizeSegment).filter(Boolean).join("__");
}

function mediaFromSchema(
  schema: string | undefined,
  metadata: Record<string, unknown>
): { mediaType: ArchiveItemMetadata["mediaType"]; filePath: string; mimeType: string } {
  const mvFiles = Array.isArray(metadata.mv_files)
    ? metadata.mv_files.filter((entry): entry is string => typeof entry === "string")
    : [];

  if (schema === "music_video") {
    const filePath = mvFiles[0] ?? String(metadata.primary_audio ?? "/media");
    return {
      mediaType: mvFiles.length > 0 ? "video" : "audio",
      filePath,
      mimeType: mvFiles.length > 0 ? "video/mp4" : "audio/mpeg",
    };
  }

  if (schema === "study_material") {
    if (typeof metadata.slide === "string") {
      return { mediaType: "pdf", filePath: metadata.slide, mimeType: "application/pdf" };
    }
    if (typeof metadata.audio_record === "string") {
      return { mediaType: "audio", filePath: metadata.audio_record, mimeType: "audio/mpeg" };
    }
  }

  return { mediaType: "file", filePath: "/file", mimeType: "application/octet-stream" };
}

function buildItemFromEntry(entry: MasterIndexEntry, archiveId: string, index: number): ArchiveItemMetadata {
  const metadata = entry.metadata ?? {};
  const titleRaw = typeof metadata.title === "string" ? metadata.title : `Item ${index + 1}`;
  const notesRaw = typeof metadata.notes === "string" ? metadata.notes : "";
  const media = mediaFromSchema(entry.schema, metadata);

  const tags = Object.entries(metadata)
    .filter(([, value]) => typeof value === "string" || typeof value === "number")
    .slice(0, 6)
    .map(([key, value]) => `${key}:${String(value)}`);

  return {
    id: `yaml-${index + 1}`,
    archiveId,
    title: { en: titleRaw, th: titleRaw },
    description: {
      en: notesRaw || `${entry.schema ?? "archive"} record from YAML index`,
      th: notesRaw || `${entry.schema ?? "archive"} record from YAML index`,
    },
    tags: [entry.schema ?? "yaml", ...tags],
    mediaType: media.mediaType,
    filePath: media.filePath,
    mimeType: media.mimeType,
    visibility: "public",
    createdAt:
      typeof metadata.study_date === "string" && metadata.study_date
        ? metadata.study_date
        : new Date().toISOString(),
  };
}

async function loadCollectionsFromMasterIndex(): Promise<ArchiveWithItems[] | null> {
  let yamlContent: string;
  try {
    yamlContent = await fs.readFile(MASTER_INDEX_PATH, "utf8");
  } catch {
    return null;
  }

  const parsed = yaml.load(yamlContent);
  if (!Array.isArray(parsed)) {
    return null;
  }

  const entries = parsed as MasterIndexEntry[];
  if (entries.length === 0) {
    return [];
  }

  const archivesMap = new Map<string, ArchiveWithItems>();

  for (let entryIndex = 0; entryIndex < entries.length; entryIndex += 1) {
    const entry = entries[entryIndex];
    if (!entry.path || typeof entry.path !== "string") {
      continue;
    }

    const segments = entry.path.split("/").filter(Boolean);
    if (segments.length === 0) {
      continue;
    }

    const hasDetailTail = segments[segments.length - 1].startsWith("_");
    const nodeSegments = hasDetailTail ? segments.slice(0, -1) : segments;

    for (let i = 0; i < nodeSegments.length; i += 1) {
      const prefix = nodeSegments.slice(0, i + 1);
      const id = buildArchiveId(prefix);
      if (archivesMap.has(id)) {
        continue;
      }

      const parentId = i === 0 ? null : buildArchiveId(nodeSegments.slice(0, i));
      const label = nodeSegments[i];
      const metadataKeys = Object.keys(entry.metadata ?? {});
      const type: ArchiveMetadata["type"] =
        entry.schema === "music_video"
          ? "video_archive"
          : entry.schema === "study_material"
            ? "document_archive"
            : "mixed_archive";

      archivesMap.set(id, {
        archive: {
          id,
          type,
          title: { en: label, th: label },
          description: {
            en: `Node from YAML path: ${prefix.join("/")}`,
            th: `Node from YAML path: ${prefix.join("/")}`,
          },
          category: label,
          searchableFields: metadataKeys.length > 0 ? metadataKeys : ["title", "description", "tags"],
          parent: parentId,
        },
        items: [],
      });
    }

    const targetArchiveId = buildArchiveId(nodeSegments);
    const targetArchive = archivesMap.get(targetArchiveId);
    if (!targetArchive) {
      continue;
    }

    targetArchive.items.push(buildItemFromEntry(entry, targetArchiveId, entryIndex));
  }

  for (const collection of archivesMap.values()) {
    collection.items.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  }

  return Array.from(archivesMap.values());
}

async function readJsonFile<T>(filePath: string): Promise<T | null> {
  try {
    const content = await fs.readFile(filePath, "utf8");
    return JSON.parse(content) as T;
  } catch {
    return null;
  }
}

async function readArchiveDirectory(archiveDir: string): Promise<ArchiveWithItems | null> {
  const archiveFile = path.join(archiveDir, "metadata.json");
  const archive = await readJsonFile<ArchiveMetadata>(archiveFile);

  if (!archive) {
    return null;
  }

  const itemsDir = path.join(archiveDir, "items");

  let itemFolders: string[] = [];
  try {
    const entries = await fs.readdir(itemsDir, { withFileTypes: true });
    itemFolders = entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name);
  } catch {
    itemFolders = [];
  }

  const items: ArchiveItemMetadata[] = [];

  for (const folder of itemFolders) {
    const itemMetaPath = path.join(itemsDir, folder, "item.json");
    const item = await readJsonFile<ArchiveItemMetadata>(itemMetaPath);
    if (item) {
      items.push(item);
    }
  }

  return {
    archive,
    items: items.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)),
  };
}

async function findArchiveDirectoriesRecursive(rootDir: string): Promise<string[]> {
  const result: string[] = [];

  async function walk(dir: string): Promise<void> {
    let entries: Dirent[] = [];
    try {
      entries = await fs.readdir(dir, { withFileTypes: true });
    } catch {
      return;
    }

    const hasMetadata = entries.some((entry) => entry.isFile() && entry.name === "metadata.json");
    if (hasMetadata) {
      result.push(dir);
    }

    for (const entry of entries) {
      if (!entry.isDirectory()) {
        continue;
      }
      await walk(path.join(dir, entry.name));
    }
  }

  await walk(rootDir);
  return result;
}

export async function getArchiveCollections(): Promise<ArchiveWithItems[]> {
  const fromYaml = await loadCollectionsFromMasterIndex();
  if (fromYaml) {
    return fromYaml;
  }

  const directories = await findArchiveDirectoriesRecursive(ARCHIVE_ROOT);
  const collections = await Promise.all(directories.map(readArchiveDirectory));
  return collections.filter((value): value is ArchiveWithItems => value !== null);
}

export async function getArchiveById(archiveId: string): Promise<ArchiveWithItems | null> {
  const collections = await getArchiveCollections();
  return collections.find((collection) => collection.archive.id === archiveId) ?? null;
}

export async function getItemById(
  archiveId: string,
  itemId: string
): Promise<{ archive: ArchiveMetadata; item: ArchiveItemMetadata } | null> {
  const collection = await getArchiveById(archiveId);
  if (!collection) {
    return null;
  }

  const item = collection.items.find((entry) => entry.id === itemId);
  if (!item) {
    return null;
  }

  return { archive: collection.archive, item };
}

function scoreQuery(input: string, candidates: string[]): number {
  if (!input) {
    return 0;
  }

  const normalized = input.toLocaleLowerCase();
  let score = 0;

  for (const candidate of candidates) {
    const value = candidate.toLocaleLowerCase();
    if (value === normalized) {
      score += 24;
      continue;
    }

    if (value.startsWith(normalized)) {
      score += 15;
      continue;
    }

    if (value.includes(normalized)) {
      score += 8;
    }
  }

  return score;
}

export async function searchArchiveItems(
  query: string,
  locale: AppLocale,
  includePrivate = false
): Promise<SearchResult[]> {
  const collections = await getArchiveCollections();
  const trimmed = query.trim();

  if (!trimmed) {
    return [];
  }

  const matches: SearchResult[] = [];

  for (const collection of collections) {
    for (const item of collection.items) {
      if (!includePrivate && item.visibility !== "public") {
        continue;
      }

      const localizedTitle = item.title[locale] ?? item.title.en;
      const localizedDescription = item.description[locale] ?? item.description.en;
      const score = scoreQuery(trimmed, [
        localizedTitle,
        localizedDescription,
        ...item.tags,
        collection.archive.category,
      ]);

      if (score > 0) {
        matches.push({ item, archive: collection.archive, score });
      }
    }
  }

  return matches.sort((a, b) => b.score - a.score).slice(0, 40);
}

export async function getLatestItems(limit = 12): Promise<
  Array<{ archive: ArchiveMetadata; item: ArchiveItemMetadata }>
> {
  const collections = await getArchiveCollections();
  const list = collections.flatMap((collection) =>
    collection.items.map((item) => ({ archive: collection.archive, item }))
  );

  return list
    .sort((a, b) => (a.item.createdAt < b.item.createdAt ? 1 : -1))
    .slice(0, limit);
}
