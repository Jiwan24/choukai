import { NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";
import { getMateri, saveMateri } from "@/lib/store";

type Params = { params: Promise<{ id: string }> };

const MAX_SIZE = 25 * 1024 * 1024; // 25 MB
const ALLOWED = new Set(["audio/mpeg", "audio/wav", "audio/x-wav", "audio/wave"]);

const AUDIO_DIR = path.join(process.cwd(), "public", "audio");

// POST /api/materi/[id]/audio — upload audio MP3/WAV untuk materi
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

  const type = file.type;
  const ext = /\.mp3$/i.test(file.name) ? ".mp3" : /\.wav$/i.test(file.name) ? ".wav" : null;
  if (!ALLOWED.has(type) && !ext) {
    return NextResponse.json(
      { error: "format tidak didukung. Gunakan MP3 atau WAV. Diterima: " + (type || file.name) },
      { status: 415 }
    );
  }
  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: "file terlalu besar (maks 25 MB)" }, { status: 413 });
  }

  const fileExt = type === "audio/mpeg" ? ".mp3" : type.startsWith("audio/wav") ? ".wav" : ext!;
  const safeName = `${id.replace(/[^a-zA-Z0-9-_]/g, "")}${fileExt}`;
  const destDir = path.join(AUDIO_DIR, safeName);

  await fs.mkdir(path.dirname(destDir), { recursive: true });
  const bytes = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(destDir, bytes);

  const audioUrl = `/audio/${safeName}`;
  const updated = await saveMateri({ ...materi, audioUrl, updatedAt: new Date().toISOString() });
  return NextResponse.json({ audioUrl, materi: updated }, { status: 201 });
}

// DELETE /api/materi/[id]/audio — hapus audio yang terhubung
export async function DELETE(_req: Request, { params }: Params) {
  const { id } = await params;
  const materi = await getMateri(id);
  if (!materi) {
    return NextResponse.json({ error: "materi tidak ditemukan" }, { status: 404 });
  }
  if (materi.audioUrl?.startsWith("/audio/")) {
    const filePath = path.join(process.cwd(), "public", materi.audioUrl);
    await fs.rm(filePath, { force: true });
  }
  const updated = await saveMateri({ ...materi, audioUrl: null, updatedAt: new Date().toISOString() });
  return NextResponse.json(updated);
}