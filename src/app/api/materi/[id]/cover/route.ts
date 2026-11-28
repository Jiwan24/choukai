import { NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";
import { getMateri, saveMateri } from "@/lib/store";

type Params = { params: Promise<{ id: string }> };

const MAX_SIZE = 8 * 1024 * 1024; // 8 MB

const EXT_BY_TYPE: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
  "image/gif": ".gif",
};

const COVER_DIR = path.join(process.cwd(), "public", "covers");

function extFrom(file: File): string | null {
  if (EXT_BY_TYPE[file.type]) return EXT_BY_TYPE[file.type];
  const m = /\.(jpe?g|png|webp|avif|gif)$/i.exec(file.name);
  return m ? `.${m[1].toLowerCase().replace("jpeg", "jpg")}` : null;
}

/** Hapus file cover lama (hanya di dalam public/covers). */
async function removeCoverFile(coverUrl: string | null) {
  if (!coverUrl?.startsWith("/covers/")) return;
  const filePath = path.join(process.cwd(), "public", coverUrl);
  await fs.rm(filePath, { force: true });
}

// POST /api/materi/[id]/cover — ungah foto cover untuk materi
// Body: multipart/form-data, field "file"
export async function POST(req: Request, { params }: Params) {
  const { id } = await params;
  const materi = await getMateri(id);
  if (!materi) {
    return NextResponse.json({ error: "materi tidak ditemukan" }, { status: 404 });
  }

  const contentType = req.headers.get("content-type") ?? "";
  if (!contentType.includes("multipart/form-data")) {
    return NextResponse.json(
      { error: "harus multipart/form-data dengan field 'file'" },
      { status: 415 }
    );
  }

  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "field 'file' wajib berupa file" }, { status: 400 });
  }

  const ext = extFrom(file);
  if (!ext) {
    return NextResponse.json(
      { error: "format tidak didukung. Gunakan JPG, PNG, WEBP, atau AVIF." },
      { status: 415 }
    );
  }
  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: "file terlalu besar (maks 8 MB)" }, { status: 413 });
  }

  const safeId = id.replace(/[^a-zA-Z0-9-_]/g, "");
  const safeName = `${safeId}-${Date.now()}${ext}`;

  await fs.mkdir(COVER_DIR, { recursive: true });
  const bytes = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(path.join(COVER_DIR, safeName), bytes);

  // Bersihkan cover lama bila berbeda
  if (materi.coverUrl && materi.coverUrl !== `/covers/${safeName}`) {
    await removeCoverFile(materi.coverUrl);
  }

  const coverUrl = `/covers/${safeName}`;
  const updated = await saveMateri({ ...materi, coverUrl, updatedAt: new Date().toISOString() });
  return NextResponse.json({ coverUrl, materi: updated }, { status: 201 });
}

// DELETE /api/materi/[id]/cover — hapus foto cover yang terhubung
export async function DELETE(_req: Request, { params }: Params) {
  const { id } = await params;
  const materi = await getMateri(id);
  if (!materi) {
    return NextResponse.json({ error: "materi tidak ditemukan" }, { status: 404 });
  }

  await removeCoverFile(materi.coverUrl);

  const updated = await saveMateri({ ...materi, coverUrl: null, updatedAt: new Date().toISOString() });
  return NextResponse.json(updated);
}
