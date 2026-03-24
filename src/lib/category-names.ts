export const CATEGORY_SHORT_NAMES: Record<string, { en: string; th: string }> = {
  "document-study": {
    en: "Doc Study",
    th: "เอกสารศึกษา",
  },
  "mv-thai-90s": {
    en: "MV 90's",
    th: "ดนตรี 90",
  },
  "study-recordings": {
    en: "Recordings",
    th: "บันทึกเสียง",
  },
};

export function getCategoryShortName(
  archiveId: string,
  locale: "en" | "th"
): string {
  const shortName = CATEGORY_SHORT_NAMES[archiveId];
  return shortName ? shortName[locale] : archiveId;
}
