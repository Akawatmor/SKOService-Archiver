import { Globe, Languages, Lock, Play, FileText, LayoutTemplate, AudioLines, File } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import type { MediaType } from "@/types/archive";

export const Icons = {
  globe: Globe,
  locale: Languages,
  private: Lock,
  view: LayoutTemplate,
};

export function getMediaIcon(type: MediaType): LucideIcon {
  switch (type) {
    case "video":
      return Play;
    case "audio":
      return AudioLines;
    case "pdf":
      return FileText;
    case "web_capture":
      return Globe;
    default:
      return File;
  }
}
