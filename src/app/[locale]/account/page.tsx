import { notFound } from "next/navigation";

import { isLocale, MESSAGES } from "@/lib/locales";
import type { AppLocale } from "@/types/archive";

export default async function AccountPage({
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

  return (
    <main className="page-shell">
      <section className="glass rounded-3xl p-6 md:p-8">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-accent-2">{dictionary.navAccount}</p>
        <h1 className="page-title mt-3">{locale === "en" ? "Account Center" : "ศูนย์จัดการบัญชี"}</h1>
        <p className="mt-3 max-w-2xl text-foreground/70">
          {locale === "en"
            ? "Create and manage your archive account. Role-based access (Admin, Curator, Uploader, Viewer) is ready to connect with a real auth provider in the next step."
            : "สร้างและจัดการบัญชีสำหรับระบบคลังข้อมูล โดยรองรับบทบาท Admin, Curator, Uploader และ Viewer พร้อมต่อกับระบบยืนยันตัวตนจริงในขั้นถัดไป"}
        </p>
      </section>

      <section className="mt-6 grid gap-4 md:grid-cols-2">
        <article className="glass rounded-2xl p-5">
          <h2 className="text-lg font-bold">{locale === "en" ? "Create Account" : "สร้างบัญชี"}</h2>
          <div className="mt-4 grid gap-3">
            <input className="focus-ring rounded-xl border border-white/10 bg-black/40 px-4 py-3" placeholder={locale === "en" ? "Email" : "อีเมล"} />
            <input className="focus-ring rounded-xl border border-white/10 bg-black/40 px-4 py-3" placeholder={locale === "en" ? "Display Name" : "ชื่อที่แสดง"} />
            <input type="password" className="focus-ring rounded-xl border border-white/10 bg-black/40 px-4 py-3" placeholder={locale === "en" ? "Password" : "รหัสผ่าน"} />
            <button className="rounded-xl bg-accent px-4 py-3 font-bold text-background">{locale === "en" ? "Create" : "สร้างบัญชี"}</button>
          </div>
        </article>

        <article className="glass rounded-2xl p-5">
          <h2 className="text-lg font-bold">{locale === "en" ? "Role Overview" : "ภาพรวมสิทธิ์"}</h2>
          <ul className="mt-4 grid gap-2 text-sm text-foreground/80">
            <li className="rounded-lg border border-white/10 bg-white/5 px-3 py-2">Admin - full control</li>
            <li className="rounded-lg border border-white/10 bg-white/5 px-3 py-2">Curator - manage assigned archives</li>
            <li className="rounded-lg border border-white/10 bg-white/5 px-3 py-2">Uploader - upload and edit own archive items</li>
            <li className="rounded-lg border border-white/10 bg-white/5 px-3 py-2">Viewer - read-only access</li>
          </ul>
        </article>
      </section>
    </main>
  );
}
