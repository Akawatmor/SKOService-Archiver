import type { ArchiveItemMetadata } from "@/types/archive";
import { Music, FileText, Globe, File } from "lucide-react";

type Props = {
  item: ArchiveItemMetadata;
  className?: string;
  isThumbnail?: boolean;
};

export function PreviewRenderer({ item, className, isThumbnail = false }: Props) {
  const thumbClass = className ?? "h-full w-full";

  if (item.mediaType === "image") {
    return (
      <img
        src={item.filePath}
        alt={item.title.en}
        className={className ?? "h-48 w-full rounded-lg object-cover"}
        loading="lazy"
      />
    );
  }

  if (item.mediaType === "audio") {
    if (isThumbnail) {
      return (
        <div className={`flex items-center justify-center bg-surface-2 ${thumbClass}`}>
          <Music className="size-8 text-foreground/15" />
        </div>
      );
    }
    return <audio className={className ?? "w-full"} controls preload="metadata" src={item.filePath} />;
  }

  if (item.mediaType === "video") {
    if (isThumbnail) {
      return (
        <video 
          className={className ?? "h-48 w-full rounded-lg bg-black object-cover"} 
          preload="metadata" 
          muted 
          playsInline 
          src={item.filePath} 
        />
      );
    }
    return (
      <video className={className ?? "h-48 w-full rounded-lg bg-black object-cover"} controls preload="metadata" src={item.filePath} />
    );
  }

  if (item.mediaType === "pdf") {
    if (isThumbnail) {
      return (
        <div className={`flex items-center justify-center bg-surface-2 ${thumbClass}`}>
          <FileText className="size-8 text-foreground/15" />
        </div>
      );
    }
    return (
      <iframe
        src={item.filePath}
        title={item.title.en}
        className={className ?? "h-64 w-full rounded-lg border border-white/[0.06]"}
      />
    );
  }

  if (item.mediaType === "web_capture") {
    if (isThumbnail) {
      return (
        <div className={`flex items-center justify-center bg-surface-2 ${thumbClass}`}>
          <Globe className="size-8 text-foreground/15" />
        </div>
      );
    }
    return (
      <iframe
        src={item.filePath}
        title={item.title.en}
        sandbox="allow-same-origin"
        className={className ?? "h-64 w-full rounded-lg border border-white/[0.06]"}
      />
    );
  }

  if (isThumbnail) {
    return (
      <div className={`flex items-center justify-center bg-surface-2 ${thumbClass}`}>
        <File className="size-8 text-foreground/15" />
      </div>
    );
  }

  return (
    <div className={className ?? "flex h-32 items-center justify-center rounded-lg border border-dashed border-white/10"}>
      <a href={item.filePath} target="_blank" rel="noreferrer" className="text-sm text-foreground/60 hover:text-foreground">
        Open file
      </a>
    </div>
  );
}
