import { NextResponse } from "next/server";
import { readMateri, writeMateri, saveMateri } from "@/lib/store";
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
export async function PUT(req: Request) {
  const body: unknown = await req.json();
  if (!Array.isArray(body)) {
    return NextResponse.json({ error: "harus berupa array materi" }, { status: 400 });
  }
  const now = new Date().toISOString();
  const items: Materi[] = (body as MateriInput[]).map((m, i) => ({
    ...m,
    id: m.id && m.id.trim().length > 0 ? m.id.trim() : `materi-${Date.now()}-${i}`,
    createdAt: (m as Partial<Materi>).createdAt ?? now,
    updatedAt: now,
  }));
  await writeMateri(items);
  return NextResponse.json(await readMateri());
}
