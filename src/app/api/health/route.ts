import { NextResponse } from "next/server";

// GET /api/health — cek server hidup dan jumlah materi
export async function GET() {
  const { readMateri } = await import("@/lib/store");
  const items = await readMateri();
  return NextResponse.json({
    ok: true,
    service: "choukai-time-api",
    totalMateri: items.length,
    waktu: new Date().toISOString(),
  });
}