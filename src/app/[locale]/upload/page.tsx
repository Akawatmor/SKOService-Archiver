import { notFound } from "next/navigation";

import { UploadForm } from "@/components/upload-form";
import { getArchiveCollections } from "@/lib/archive-store";
import { isLocale, localize, MESSAGES } from "@/lib/locales";
import type { AppLocale } from "@/types/archive";

export default async function UploadPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: localeRaw } = await params;

  if (!isLocale(localeRaw)) {
    notFound();
  }

  const locale: AppLocale = localeRaw;
  const dictionary = MESSAGES[locale];

  const collections = await getArchiveCollections();
  const archives = collections.map((entry) => ({
    id: entry.archive.id,
    title: localize(locale, entry.archive.title),
  }));

  return (
    <main className="page-shell">
      <section className="glass rounded-3xl p-6 md:p-8">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-accent-2">{dictionary.navUpload}</p>
        <h1 className="page-title mt-3">{locale === "en" ? "Upload New Archive Item" : "เพิ่มรายการ Archive ใหม่"}</h1>
        <p className="mt-3 max-w-2xl text-foreground/70">
          {locale === "en"
            ? "Upload a file and generate metadata JSON automatically. This powers the archive directory scanner instantly."
            : "อัปโหลดไฟล์และสร้าง metadata JSON อัตโนมัติ เพื่อให้ระบบสแกนคลังข้อมูลได้ทันที"}  </p>
      </section>

      <section className="mt-6 glass rounded-2xl p-5">
        <UploadForm locale={locale} archives={archives} />
      </section>
    </main>
  );
}
