import { notFound } from "next/navigation";

import { TopNav } from "@/components/top-nav";
import { isLocale } from "@/lib/locales";

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  return (
    <div>
      <TopNav locale={locale} />
      {children}
    </div>
  );
}
