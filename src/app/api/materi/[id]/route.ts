import { NextResponse } from "next/server";
import { getMateri, saveMateri, deleteMateri } from "@/lib/store";
import type { MateriInput } from "@/lib/types";

type Params = { params: Promise<{ id: string }> };

// GET /api/materi/[id] — detail materi
export async function GET(_req: Request, { params }: Params) {
  const { id } = await params;
  const materi = await getMateri(id);
  if (!materi) {
    return NextResponse.json({ error: "materi tidak ditemukan" }, { status: 404 });
  }
  return NextResponse.json(materi);
}

// PUT /api/materi/[id] — update materi
export async function PUT(req: Request, { params }: Params) {
  const { id } = await params;
  const existing = await getMateri(id);
  if (!existing) {
    return NextResponse.json({ error: "materi tidak ditemukan" }, { status: 404 });
  }
  const body: Partial<MateriInput> = await req.json();
  const updated = {
    ...existing,
    ...body,
    id, // id tidak boleh berubah via body
    updatedAt: new Date().toISOString(),
  };
  const saved = await saveMateri(updated);
  return NextResponse.json(saved);
}

// DELETE /api/materi/[id]
export async function DELETE(_req: Request, { params }: Params) {
  const { id } = await params;
  const ok = await deleteMateri(id);
  if (!ok) {
    return NextResponse.json({ error: "materi tidak ditemukan" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
