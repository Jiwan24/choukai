import { supabase } from "./supabase";
import type { Materi } from "./types";

// Penyimpanan menggunakan Supabase (Postgres database)
// Data materi disimpan di table 'materi'

type MateriRow = {
  id: string;
  bab: number;
  judul: string;
  deskripsi: string;
  konteks: string;
  cover_url: string | null;
  audio_url: string | null;
  draft: boolean;
  questions: any;
  naskah: any;
  penjelasan: string;
  bunpou: any;
  kotoba: any;
  created_at: string;
  updated_at: string;
};

function rowToMateri(row: MateriRow): Materi {
  return {
    id: row.id,
    bab: row.bab,
    judul: row.judul,
    deskripsi: row.deskripsi,
    konteks: row.konteks,
    coverUrl: row.cover_url,
    audioUrl: row.audio_url,
    draft: row.draft,
    questions: row.questions || [],
    naskah: row.naskah || [],
    penjelasan: row.penjelasan,
    bunpou: row.bunpou || [],
    kotoba: row.kotoba || [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function materiToRow(materi: Materi): Partial<MateriRow> {
  return {
    id: materi.id,
    bab: materi.bab,
    judul: materi.judul,
    deskripsi: materi.deskripsi,
    konteks: materi.konteks,
    cover_url: materi.coverUrl,
    audio_url: materi.audioUrl,
    draft: materi.draft,
    questions: materi.questions,
    naskah: materi.naskah,
    penjelasan: materi.penjelasan,
    bunpou: materi.bunpou,
    kotoba: materi.kotoba,
    updated_at: materi.updatedAt,
  };
}

export async function readMateri(): Promise<Materi[]> {
  const { data, error } = await supabase
    .from("materi")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error reading materi:", error);
    return [];
  }

  return (data as MateriRow[]).map(rowToMateri);
}

export async function getMateri(id: string): Promise<Materi | undefined> {
  const { data, error } = await supabase
    .from("materi")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !data) {
    return undefined;
  }

  return rowToMateri(data as MateriRow);
}

export async function saveMateri(materi: Materi): Promise<Materi> {
  const now = new Date().toISOString();
  const existing = await getMateri(materi.id);

  if (existing) {
    // Update existing
    const { data, error } = await supabase
      .from("materi")
      .update({ ...materiToRow(materi), updated_at: now })
      .eq("id", materi.id)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to update materi: ${error.message}`);
    }

    return rowToMateri(data as MateriRow);
  } else {
    // Insert new
    const { data, error } = await supabase
      .from("materi")
      .insert({
        ...materiToRow(materi),
        created_at: now,
        updated_at: now,
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to insert materi: ${error.message}`);
    }

    return rowToMateri(data as MateriRow);
  }
}

export async function deleteMateri(id: string): Promise<boolean> {
  const { error } = await supabase.from("materi").delete().eq("id", id);

  if (error) {
    console.error("Error deleting materi:", error);
    return false;
  }

  return true;
}
