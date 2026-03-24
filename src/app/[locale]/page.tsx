import { notFound } from 'next/navigation';
import { isLocale, MESSAGES } from '@/lib/locales';
import type { AppLocale } from '@/types/archive';
import { SearchHeader } from '@/components/search-header';
import { ArrowRight, BookOpen, ShieldAlert, ShieldCheck } from 'lucide-react';
import Link from 'next/link';

export default async function ArchiveHomePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string }>;
}) {
  const { locale: localeRaw } = await params;
  const { q: query = '' } = await searchParams;

  if (!isLocale(localeRaw)) {
    notFound();
  }

  const locale: AppLocale = localeRaw;

  return (
    <div className="min-h-screen bg-background">
      <SearchHeader locale={locale} initialQuery={query} />

      <main className="mx-auto max-w-4xl px-4 py-8">
        {/* What is SArchive */}
        <section className="rounded-xl border border-white/[0.06] bg-surface p-5">
          <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
            <div className="flex-1">
              <h2 className="text-xl font-medium text-foreground">
                {locale === 'en' ? 'What is SArchive?' : 'SArchive คืออะไร?'}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-foreground/60">
                {locale === 'en'
                  ? 'A centralized archive for learning materials, videos, audio records, and documents. Store, search, and revisit knowledge in one place.'
                  : 'พื้นที่จัดเก็บข้อมูลการเรียนรู้ สำหรับวิดีโอ ไฟล์เสียง เอกสาร เพื่อค้นหาและย้อนกลับมาใช้ความรู้ได้ง่าย'}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <span className="chip text-[12px]">{locale === 'en' ? 'Learning Archive' : 'คลังความรู้'}</span>
                <span className="chip text-[12px]">{locale === 'en' ? 'Fast Search' : 'ค้นหาเร็ว'}</span>
                <span className="chip text-[12px]">{locale === 'en' ? 'Media Preview' : 'เปิดไฟล์ได้ทันที'}</span>
              </div>
            </div>

            <Link
              href={`/${locale}/library${query ? `?q=${encodeURIComponent(query)}` : ''}`}
              className="inline-flex items-center gap-2 rounded-lg bg-foreground px-4 py-2.5 text-sm font-medium text-background transition-colors hover:bg-foreground/90"
            >
              <BookOpen className="h-4 w-4" />
              {locale === 'en' ? 'Open Library' : 'เข้าสู่ Library'}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        {/* Terms of Use */}
        <section className="mt-4 rounded-xl border border-white/[0.06] bg-surface p-5">
          <h3 className="text-lg font-medium text-foreground">
            {locale === 'en' ? 'Terms of Use' : 'เงื่อนไขการใช้งาน'}
          </h3>
          <p className="mt-1 text-[13px] text-foreground/50">
            {locale === 'en'
              ? 'Please read before using this archive system.'
              : 'โปรดอ่านก่อนใช้งานระบบ'}
          </p>

          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <article className="rounded-lg border border-white/[0.06] bg-surface-2 p-4">
              <p className="mb-2 flex items-center gap-1.5 text-[13px] font-medium text-red-400">
                <ShieldAlert className="h-4 w-4" />
                {locale === 'en' ? 'Prohibited' : 'ข้อห้าม'}
              </p>
              <ul className="space-y-1 text-[13px] text-foreground/60">
                <li>• {locale === 'en' ? 'No commercial redistribution without permission' : 'ห้ามเผยแพร่เชิงพาณิชย์โดยไม่ได้รับอนุญาต'}</li>
                <li>• {locale === 'en' ? 'No copyrighted content uploads' : 'ห้ามอัปโหลดเนื้อหาละเมิดลิขสิทธิ์'}</li>
                <li>• {locale === 'en' ? 'No malicious files' : 'ห้ามอัปโหลดไฟล์อันตราย'}</li>
              </ul>
            </article>

            <article className="rounded-lg border border-white/[0.06] bg-surface-2 p-4">
              <p className="mb-2 flex items-center gap-1.5 text-[13px] font-medium text-emerald-400">
                <ShieldCheck className="h-4 w-4" />
                {locale === 'en' ? 'Allowed' : 'อนุญาต'}
              </p>
              <ul className="space-y-1 text-[13px] text-foreground/60">
                <li>• {locale === 'en' ? 'Use for study and research' : 'ใช้เพื่อการเรียนและวิจัย'}</li>
                <li>• {locale === 'en' ? 'Classify with clear metadata' : 'จัดหมวดหมู่พร้อม metadata ชัดเจน'}</li>
                <li>• {locale === 'en' ? 'Respect visibility settings' : 'เคารพการตั้งค่า public/private'}</li>
              </ul>
            </article>
          </div>

          <p className="mt-3 text-[12px] text-foreground/40">
            {locale === 'en'
              ? 'Terms may be updated. Continued use indicates acceptance.'
              : 'เงื่อนไขอาจมีการปรับปรุง การใช้งานต่อถือว่ายอมรับนโยบายล่าสุด'}
          </p>
        </section>
      </main>
    </div>
  );
}
