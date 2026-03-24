import type { AppLocale } from "@/types/archive";

export const MESSAGES: Record<
  AppLocale,
  {
    appTitle: string;
    appTagline: string;
    navBrowse: string;
    navUpload: string;
    navAccount: string;
    searchPlaceholder: string;
    searchButton: string;
    categories: string;
    results: string;
    noResults: string;
    allArchives: string;
    publicLabel: string;
    privateLabel: string;
    latestItems: string;
  }
> = {
  en: {
    appTitle: "SArchive",
    appTagline: "Preserve media, documents, and captured web history in one place.",
    navBrowse: "Browse",
    navUpload: "Upload",
    navAccount: "Account",
    searchPlaceholder: "Search archive title, tags, or description...",
    searchButton: "Search",
    categories: "Categories",
    results: "Search Results",
    noResults: "No archive items found.",
    allArchives: "All Archives",
    publicLabel: "Public",
    privateLabel: "Private",
    latestItems: "Latest Items",
  },
  th: {
    appTitle: "SArchive",
    appTagline: "รวมไฟล์สื่อ เอกสาร และหน้าเว็บที่บันทึกไว้ในที่เดียว",
    navBrowse: "หน้าหลัก",
    navUpload: "อัปโหลด",
    navAccount: "บัญชีผู้ใช้",
    searchPlaceholder: "ค้นหาชื่อ archive, แท็ก หรือคำอธิบาย...",
    searchButton: "ค้นหา",
    categories: "หมวดหมู่",
    results: "ผลการค้นหา",
    noResults: "ไม่พบรายการที่ค้นหา",
    allArchives: "Archive ทั้งหมด",
    publicLabel: "สาธารณะ",
    privateLabel: "ส่วนตัว",
    latestItems: "รายการล่าสุด",
  },
};

export function localize(
  locale: AppLocale,
  text: {
    en: string;
    th: string;
  }
): string {
  return text[locale] ?? text.en;
}

export function isLocale(value: string): value is AppLocale {
  return value === "en" || value === "th";
}
