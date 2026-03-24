import { NextResponse } from "next/server";

import { searchArchiveItems } from "@/lib/archive-store";
import { isLocale } from "@/lib/locales";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") ?? "";
  const localeRaw = searchParams.get("locale") ?? "en";
  const locale = isLocale(localeRaw) ? localeRaw : "en";

  const results = await searchArchiveItems(q, locale);
  return NextResponse.json({ query: q, locale, count: results.length, results });
}
