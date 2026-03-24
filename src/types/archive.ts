export type AppLocale = "en" | "th";

export const SUPPORTED_LOCALES: AppLocale[] = ["en", "th"];

export type ArchiveVisibility = "public" | "private";
export type ArchiveType =
  | "video_archive"
  | "audio_archive"
  | "document_archive"
  | "web_capture_archive"
  | "mixed_archive";

export type MediaType =
  | "image"
  | "audio"
  | "video"
  | "pdf"
  | "web_capture"
  | "file";

export type LocalizedText = {
  en: string;
  th: string;
};

export type ArchiveMetadata = {
  id: string;
  type: ArchiveType;
  title: LocalizedText;
  description: LocalizedText;
  category: string;
  searchableFields: string[];
  parent?: string | null;
};

export type ArchiveItemMetadata = {
  id: string;
  archiveId: string;
  title: LocalizedText;
  description: LocalizedText;
  tags: string[];
  mediaType: MediaType;
  filePath: string;
  mimeType: string;
  visibility: ArchiveVisibility;
  createdAt: string;
};

export type ArchiveWithItems = {
  archive: ArchiveMetadata;
  items: ArchiveItemMetadata[];
};

export type SearchResult = {
  item: ArchiveItemMetadata;
  archive: ArchiveMetadata;
  score: number;
};
