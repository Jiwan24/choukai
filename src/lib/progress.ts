// Progres latihan per materi, disimpan di localStorage (tanpa database).

export interface MateriProgress {
  /** Jawaban terpilih per id soal, contoh: { q1: "B" } */
  answers: Record<string, string>;
  /** Jumlah jawaban benar */
  correct: number;
  /** Jumlah soal total saat disimpan */
  total: number;
  updatedAt: string;
}

const KEY = "choukai:progress:v1";

export function readAllProgress(): Record<string, MateriProgress> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as Record<string, MateriProgress>) : {};
  } catch {
    return {};
  }
}

export function readProgress(id: string): MateriProgress | null {
  return readAllProgress()[id] ?? null;
}

export function saveProgress(
  id: string,
  data: Omit<MateriProgress, "updatedAt">
): void {
  if (typeof window === "undefined") return;
  const all = readAllProgress();
  all[id] = { ...data, updatedAt: new Date().toISOString() };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    // localStorage penuh / diblokir — abaikan, progres hanya fitur tambahan.
  }
}

export function clearProgress(id: string): void {
  if (typeof window === "undefined") return;
  const all = readAllProgress();
  delete all[id];
  try {
    window.localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    // abaikan
  }
}
