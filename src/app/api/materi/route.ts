import { NextResponse } from "next/server";
import { readMateri, saveMateri, deleteMateri } from "@/lib/store";
import { seedMateri } from "@/lib/seed";
import type { MateriInput, Materi } from "@/lib/types";

// GET /api/materi — daftar semua materi (auto-seed jika data kosong)
export async function GET() {
  let items = await readMateri();
  if (items.length === 0) {
    for (const m of seedMateri) {
      await saveMateri(m);
    }
    items = await readMateri();
  }
  return NextResponse.json(items);
}

// POST /api/materi — buat materi baru
export async function POST(req: Request) {
  const body: MateriInput = await req.json();
  if (!body.judul || typeof body.judul !== "string") {
    return NextResponse.json({ error: "judul wajib diisi" }, { status: 400 });
  }
  const now = new Date().toISOString();
  const id =
    body.id && body.id.trim().length > 0
      ? body.id.trim()
      : `materi-${Date.now()}`;
  const materi = {
    bab: body.bab ?? 0,
    judul: body.judul,
    deskripsi: body.deskripsi ?? "",
    konteks: body.konteks ?? "",
    coverUrl: body.coverUrl ?? null,
    audioUrl: body.audioUrl ?? null,
    draft: body.draft ?? true,
    questions: body.questions ?? [],
    naskah: body.naskah ?? [],
    penjelasan: body.penjelasan ?? "",
    bunpou: body.bunpou ?? [],
    kotoba: body.kotoba ?? [],
    createdAt: now,
    updatedAt: now,
  };
  const saved = await saveMateri({ ...materi, id });
  return NextResponse.json(saved, { status: 201 });
}

// PUT /api/materi — replace seluruh daftar (untuk edit massal / import)
// Dengan Supabase, ini akan menghapus semua dan insert ulang
export async function PUT(req: Request) {
  const body: unknown = await req.json();
  if (!Array.isArray(body)) {
    return NextResponse.json({ error: "harus berupa array materi" }, { status: 400 });
  }

  // Hapus semua data existing
  const existing = await readMateri();
  for (const item of existing) {
    await deleteMateri(item.id);
  }

  // Insert semua data baru
  const now = new Date().toISOString();
  for (let i = 0; i < body.length; i++) {
    const m = body[i] as MateriInput;
    const materi: Materi = {
      ...m,
      id: m.id && m.id.trim().length > 0 ? m.id.trim() : `materi-${Date.now()}-${i}`,
      createdAt: (m as Partial<Materi>).createdAt ?? now,
      updatedAt: now,
    };
    await saveMateri(materi);
  }

  return NextResponse.json(await readMateri());
}
