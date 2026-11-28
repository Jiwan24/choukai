import { NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";

// Informasi audio tersimpan di /public/audio dan disajikan statis oleh Next.js.
// Endpoint ini berguna untuk mengecek daftar file audio yang tersedia.

export async function GET() {
  const dir = path.join(process.cwd(), "public", "audio");
  try {
    const entries = await fs.readdir(dir);
    const files = entries.filter((f) => /\.(mp3|wav)$/i.test(f));
    return NextResponse.json({
      files: files.map((f) => ({ name: f, url: `/audio/${f}` })),
    });
  } catch {
    return NextResponse.json({ files: [] });
  }
}