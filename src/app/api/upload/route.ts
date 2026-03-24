import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";

import { NextResponse } from "next/server";

import type { ArchiveItemMetadata, MediaType } from "@/types/archive";

function mediaTypeFromMime(mimeType: string): MediaType {
  if (mimeType.startsWith("image/")) return "image";
  if (mimeType.startsWith("audio/")) return "audio";
  if (mimeType.startsWith("video/")) return "video";
  if (mimeType === "application/pdf") return "pdf";
  if (mimeType === "text/html") return "web_capture";
  return "file";
}

function extensionFromName(fileName: string): string {
  const ext = path.extname(fileName).trim().toLowerCase();
  return ext || ".bin";
}

export async function POST(request: Request) {
  try {
    const form = await request.formData();

    const archiveId = String(form.get("archiveId") ?? "").trim();
    const titleEn = String(form.get("titleEn") ?? "").trim();
    const titleTh = String(form.get("titleTh") ?? "").trim();
    const descriptionEn = String(form.get("descriptionEn") ?? "").trim();
    const descriptionTh = String(form.get("descriptionTh") ?? "").trim();
    const tagsRaw = String(form.get("tags") ?? "").trim();
    const visibility = String(form.get("visibility") ?? "public").trim() as "public" | "private";
    const file = form.get("file");

    if (!archiveId || !titleEn || !titleTh || !descriptionEn || !descriptionTh || !(file instanceof File)) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const id = randomUUID().slice(0, 12);
    const ext = extensionFromName(file.name);
    const archiveRoot = path.join(process.cwd(), "archives", archiveId, "items", id);
    const publicRoot = path.join(process.cwd(), "public", "uploads", archiveId);

    await fs.mkdir(archiveRoot, { recursive: true });
    await fs.mkdir(publicRoot, { recursive: true });

    const fileName = `${id}${ext}`;
    const diskFilePath = path.join(publicRoot, fileName);

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    await fs.writeFile(diskFilePath, buffer);

    const mimeType = file.type || "application/octet-stream";
    const mediaType = mediaTypeFromMime(mimeType);

    const item: ArchiveItemMetadata = {
      id,
      archiveId,
      title: { en: titleEn, th: titleTh },
      description: { en: descriptionEn, th: descriptionTh },
      tags: tagsRaw ? tagsRaw.split(",").map((entry) => entry.trim()).filter(Boolean) : [],
      mediaType,
      filePath: `/uploads/${archiveId}/${fileName}`,
      mimeType,
      visibility,
      createdAt: new Date().toISOString(),
    };

    await fs.writeFile(path.join(archiveRoot, "item.json"), JSON.stringify(item, null, 2), "utf8");

    return NextResponse.json({ message: "Archive item uploaded successfully", itemId: id });
  } catch (error) {
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
