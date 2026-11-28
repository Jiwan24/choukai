import type { Materi } from "./types";

// Foto cover default per materi (dipakai bila coverUrl belum diunggah).
// Bisa diganti kapan saja lewat editor materi di admin.

export const DEFAULT_COVER =
  "https://images.pexels.com/photos/37604267/pexels-photo-37604267.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940";

const COVER_BY_ID: Record<string, string> = {
  "bab3-watashi-no-ichinichi":
    "https://images.pexels.com/photos/32005277/pexels-photo-32005277.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  "bab5-natsuyasumi":
    "https://images.pexels.com/photos/1480490/pexels-photo-1480490.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  "bab7-tanjoubi":
    "https://images.pexels.com/photos/37604267/pexels-photo-37604267.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  "bab7-vietnam-omiyage":
    "https://images.pexels.com/photos/37604267/pexels-photo-37604267.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
};

/** URL cover yang dipakai: hasil unggahan admin, lalu peta bawaan, lalu default. */
export function coverFor(m: Pick<Materi, "id" | "coverUrl">): string {
  // Jika ada coverUrl dan valid (bukan string kosong atau 'null')
  if (m.coverUrl && m.coverUrl !== 'null' && m.coverUrl.trim() !== '') {
    return m.coverUrl;
  }
  
  // Fallback ke cover bawaan per ID, atau default
  return COVER_BY_ID[m.id] ?? DEFAULT_COVER;
}
