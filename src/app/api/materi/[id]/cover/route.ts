import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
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

function extFrom(file: File): string | null {
  if (EXT_BY_TYPE[file.type]) return EXT_BY_TYPE[file.type];
  const m = /\.(jpe?g|png|webp|avif|gif)$/i.exec(file.name);
  return m ? `.${m[1].toLowerCase().replace("jpeg", "jpg")}` : null;
}

// POST /api/materi/[id]/cover — upload foto cover ke Supabase Storage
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

  // Hapus cover lama jika ada
  if (materi.coverUrl) {
    const oldPath = materi.coverUrl.split("/").pop();
    if (oldPath) {
      await supabase.storage.from("covers").remove([oldPath]);
    }
  }

  // Upload ke Supabase Storage
  const safeId = id.replace(/[^a-zA-Z0-9-_]/g, "");
  const safeName = `${safeId}_${Date.now()}${ext}`;
  const bytes = await file.arrayBuffer();

  const { data, error } = await supabase.storage
    .from("covers")
    .upload(safeName, bytes, {
      contentType: file.type,
      upsert: false,
    });

  if (error) {
    console.error("Supabase upload error:", error);
    return NextResponse.json(
      { error: "gagal upload file: " + error.message },
      { status: 500 }
    );
  }

  // Get public URL
  const { data: urlData } = supabase.storage.from("covers").getPublicUrl(data.path);
  const coverUrl = urlData.publicUrl;

  const updated = await saveMateri({ ...materi, coverUrl, updatedAt: new Date().toISOString() });
  return NextResponse.json({ coverUrl, materi: updated }, { status: 201 });
}

// DELETE /api/materi/[id]/cover — hapus foto cover dari Supabase Storage
export async function DELETE(_req: Request, { params }: Params) {
  const { id } = await params;
  const materi = await getMateri(id);
  if (!materi) {
    return NextResponse.json({ error: "materi tidak ditemukan" }, { status: 404 });
  }

  if (materi.coverUrl) {
    const fileName = materi.coverUrl.split("/").pop();
    if (fileName) {
      await supabase.storage.from("covers").remove([fileName]);
    }
  }

  const updated = await saveMateri({ ...materi, coverUrl: null, updatedAt: new Date().toISOString() });
  return NextResponse.json(updated);
}
