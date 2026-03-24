"use client";

import { useState } from "react";

type UploadOption = {
  id: string;
  title: string;
};

type Props = {
  locale: "en" | "th";
  archives: UploadOption[];
};

export function UploadForm({ locale, archives }: Props) {
  const [status, setStatus] = useState<string>("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);

    setStatus(locale === "en" ? "Uploading..." : "กำลังอัปโหลด...");

    const response = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });

    const payload = (await response.json()) as { message?: string; error?: string };

    if (!response.ok) {
      setStatus(payload.error ?? "Upload failed");
      return;
    }

    setStatus(payload.message ?? (locale === "en" ? "Upload success" : "อัปโหลดสำเร็จ"));
    form.reset();
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-3">
      <select name="archiveId" required className="focus-ring rounded-xl border border-white/10 bg-black/40 px-4 py-3">
        {archives.map((archive) => (
          <option key={archive.id} value={archive.id}>
            {archive.title}
          </option>
        ))}
      </select>

      <input name="titleEn" required className="focus-ring rounded-xl border border-white/10 bg-black/40 px-4 py-3" placeholder={locale === "en" ? "Title (EN)" : "ชื่อเรื่อง (อังกฤษ)"} />
      <input name="titleTh" required className="focus-ring rounded-xl border border-white/10 bg-black/40 px-4 py-3" placeholder={locale === "en" ? "Title (TH)" : "ชื่อเรื่อง (ไทย)"} />
      <textarea name="descriptionEn" required className="focus-ring min-h-24 rounded-xl border border-white/10 bg-black/40 px-4 py-3" placeholder={locale === "en" ? "Description (EN)" : "คำอธิบาย (อังกฤษ)"} />
      <textarea name="descriptionTh" required className="focus-ring min-h-24 rounded-xl border border-white/10 bg-black/40 px-4 py-3" placeholder={locale === "en" ? "Description (TH)" : "คำอธิบาย (ไทย)"} />
      <input name="tags" className="focus-ring rounded-xl border border-white/10 bg-black/40 px-4 py-3" placeholder={locale === "en" ? "tags (comma separated)" : "แท็ก (คั่นด้วย ,)"} />
      <select name="visibility" className="focus-ring rounded-xl border border-white/10 bg-black/40 px-4 py-3">
        <option value="public">public</option>
        <option value="private">private</option>
      </select>
      <input type="file" name="file" required className="focus-ring rounded-xl border border-white/10 bg-black/40 px-4 py-3" />

      <button type="submit" className="rounded-xl bg-accent px-4 py-3 font-bold text-background">
        {locale === "en" ? "Upload Archive Item" : "อัปโหลดรายการ Archive"}
      </button>

      {status ? <p className="text-sm text-foreground/70">{status}</p> : null}
    </form>
  );
}
