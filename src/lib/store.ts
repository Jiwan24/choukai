import fs from "fs/promises";
import path from "path";
import type { Materi } from "./types";

// Penyimpanan berbasis file JSON sederhana — mudah diedit manual
// dan tidak butuh database eksternal. Semua mutasi ditulis atomik.

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "materi.json");

async function ensureDataDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

export async function readMateri(): Promise<Materi[]> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Materi[]) : [];
  } catch {
    return [];
  }
}

export async function writeMateri(items: Materi[]): Promise<void> {
  await ensureDataDir();
  const tmp = DATA_FILE + ".tmp";
  await fs.writeFile(tmp, JSON.stringify(items, null, 2), "utf-8");
  await fs.rename(tmp, DATA_FILE);
}

export async function getMateri(id: string): Promise<Materi | undefined> {
  const items = await readMateri();
  return items.find((m) => m.id === id);
}

export async function saveMateri(materi: Materi): Promise<Materi> {
  const items = await readMateri();
  const idx = items.findIndex((m) => m.id === materi.id);
  const now = new Date().toISOString();
  if (idx >= 0) {
    items[idx] = { ...materi, updatedAt: now };
  } else {
    items.push({ ...materi, createdAt: now, updatedAt: now });
  }
  await writeMateri(items);
  return idx >= 0 ? items[idx] : items[items.length - 1];
}

export async function deleteMateri(id: string): Promise<boolean> {
  const items = await readMateri();
  const next = items.filter((m) => m.id !== id);
  if (next.length === items.length) return false;
  await writeMateri(next);
  return true;
}
