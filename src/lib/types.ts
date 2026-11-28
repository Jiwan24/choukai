// Tipe data inti untuk materi choukai.

export interface QuestionOption {
  /** Label pilihan: A, B, C, D */
  label: string;
  /** Isi pilihan dalam bahasa Jepang tanpa kanji */
  teks: string;
}

export interface Question {
  id: string;
  /** Pertanyaan dalam bahasa Jepang tanpa kanji */
  teks: string;
  options: QuestionOption[];
  /** Label pilihan yang benar, contoh: "B" */
  kunci: string;
  /** Kunci jawaban dengan huruf hiragana (tanpa kanji) */
  jawaban: string;
  /** Terjemahan Indonesia dari jawaban */
  jawabanId: string;
}

export interface NaskahLine {
  /** Nama pembicara, contoh: "質問者", "マイケル" */
  pembicara: string;
  /** Naskah asli dengan kanji */
  jp: string;
  /** Cara baca hiragana (opsional) */
  yomi?: string;
  /** Terjemahan bahasa Indonesia per kalimat */
  id: string;
}

export interface Bunpou {
  /** Pola tata bahasa, contoh: 〜をもらいました */
  pola: string;
  /** Penjelasan fungsi/penggunaan dalam bahasa Indonesia */
  penjelasan: string;
  /** Contoh dari naskah asli */
  contoh: string;
  /** Terjemahan Indonesia dari contoh */
  contohId: string;
}

export interface Kotoba {
  /** Kosakata asli (boleh kanji) */
  jp: string;
  /** Cara baca hiragana */
  baca: string;
  /** Arti bahasa Indonesia */
  arti: string;
  /** Contoh pemakaian dari naskah (opsional) */
  contoh?: string;
}

export interface Materi {
  id: string;
  /** Nomor bab, contoh: 3, 5, 7 */
  bab: number;
  /** Judul, contoh: わたしの いちにち */
  judul: string;
  /** Deskripsi singkat untuk kartu materi */
  deskripsi: string;
  /** Konteks cerita sebelum latihan */
  konteks: string;
  /** URL foto cover materi (relative ke server), diisi lewat upload atau manual. Null jika belum ada. */
  coverUrl: string | null;
  /** URL audio (relative ke server), diisi lewat upload atau manual. Null jika belum ada. */
  audioUrl: string | null;
  /** true jika naskah/soal masih draft dan perlu diisi */
  draft: boolean;
  questions: Question[];
  naskah: NaskahLine[];
  penjelasan: string;
  bunpou: Bunpou[];
  kotoba: Kotoba[];
  updatedAt: string;
  createdAt: string;
}

/** Payload untuk membuat/mengedit materi via API */
export type MateriInput = Omit<Materi, "id" | "updatedAt" | "createdAt"> & {
  id?: string;
};