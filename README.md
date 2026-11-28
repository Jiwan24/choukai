# Choukai Time!（ちょうかいタイム）

Aplikasi latihan listening bahasa Jepang. Stack: **Next.js 15 (App Router) + TypeScript + Supabase** untuk database dan storage.

## Setup & Menjalankan

### Quick Start (Local Development)

```bash
npm install
npm run dev     # http://localhost:3000
```

⚠️ **Untuk fitur upload audio/cover bekerja**, Anda perlu setup Supabase terlebih dahulu. Lihat **[SUPABASE-SETUP.md](./SUPABASE-SETUP.md)** untuk panduan lengkap.

### Deploy ke Vercel

Aplikasi ini siap deploy ke Vercel dengan fitur upload tetap berfungsi (menggunakan Supabase Storage).

1. Push code ke GitHub
2. Import project di Vercel
3. Setup Supabase (lihat SUPABASE-SETUP.md)
4. Tambahkan environment variables di Vercel Dashboard
5. Deploy

## Environment Variables

Buat file `.env.local` untuk development (copy dari `.env.local.example`):

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Admin Authentication
ADMIN_PASSWORD=choukai2026
AUTH_SECRET=change-this-secret-in-production
```

Lihat **[SUPABASE-SETUP.md](./SUPABASE-SETUP.md)** untuk cara mendapatkan Supabase credentials.

## Endpoint

> Selain `/api/health` dan `/api/auth/*`, semua endpoint **butuh login admin**. Permintaan tanpa cookie sesi yang valid dibalas `401`. Sertakan cookie hasil `POST /api/auth/login` (mis. `curl -b cookies.txt`).

| Method | Path | Fungsi |
|---|---|---|
| GET | `/api/health` | Cek status server + jumlah materi |
| GET | `/api/materi` | Daftar semua materi (auto-seed 4 materi jika kosong) |
| POST | `/api/materi` | Buat materi baru |
| PUT | `/api/materi` | Ganti seluruh daftar materi (import massal) |
| GET | `/api/materi/[id]` | Detail satu materi |
| PUT | `/api/materi/[id]` | Update sebagian/ seluruh field materi |
| DELETE | `/api/materi/[id]` | Hapus materi |
| POST | `/api/materi/[id]/audio` | Upload audio (multipart, field `file`, MP3/WAV, maks 25 MB) |
| DELETE | `/api/materi/[id]/audio` | Hapus audio materi |
| POST | `/api/materi/[id]/cover` | Upload foto cover (multipart, field `file`, JPG/PNG/WEBP/AVIF, maks 8 MB) |
| DELETE | `/api/materi/[id]/cover` | Hapus foto cover materi |
| GET | `/api/audio` | Daftar file audio di `public/audio` |
| POST | `/api/auth/login` | Masuk admin (body JSON `{ "password": "..." }`) |
| POST | `/api/auth/logout` | Keluar admin (hapus cookie sesi) |

## Struktur data materi

```jsonc
{
  "id": "bab7-tanjoubi",
  "bab": 7,
  "judul": "たんじょうび",
  "deskripsi": "...",          // untuk kartu materi
  "konteks": "...",            // konteks singkat di halaman latihan
  "coverUrl": "/covers/bab7-tanjoubi-1750000000000.png", // null = pakai gambar bawaan
  "audioUrl": "/audio/bab7-tanjoubi.mp3", // null jika belum ada
  "draft": false,              // true = naskah/soal belum lengkap
  "questions": [
    {
      "id": "q1",
      "teks": "マイケルさんの たんじょうびは いつですか。",
      "options": [
        { "label": "A", "teks": "9がつ 9にち" },
        { "label": "B", "teks": "9がつ 10にち" },
        { "label": "C", "teks": "8がつ 9にち" },
        { "label": "D", "teks": "10がつ 9にち" }
      ],
      "kunci": "A",                        // label jawaban benar
      "jawaban": "9がつ 9にちです。",       // bahasa Jepang tanpa kanji
      "jawabanId": "Ulang tahun Michael adalah 9 September."
    }
  ],
  "naskah": [
    {
      "pembicara": "質問者",
      "jp": "マイケルさんの誕生日はいつですか。",  // naskah asli (dengan kanji)
      "yomi": "マイケルさんの たんじょうびは いつですか。",
      "id": "Kapan ulang tahunmu, Michael?"
    }
  ],
  "penjelasan": "Penjelasan isi percakapan (bahasa Indonesia).",
  "bunpou": [
    {
      "pola": "〜を もらいました",
      "penjelasan": "Fungsi pola dalam bahasa Indonesia.",
      "contoh": "時計をもらいました。",
      "contohId": "Saya menerima jam tangan."
    }
  ],
  "kotoba": [
    { "jp": "時計", "baca": "とけい", "arti": "Jam tangan", "contoh": "とけいを もらいました。" }
  ],
  "createdAt": "...",
  "updatedAt": "..."
}
```

## Contoh pemakaian

Semua contoh di bawah butuh sesi admin. Simpan cookie dulu:

```bash
curl -c cookies.txt -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" -d "{\"password\":\"choukai2026\"}"
# lalu tambahkan -b cookies.txt pada setiap permintaan
```

Upload audio:

```bash
curl -X POST http://localhost:3000/api/materi/bab7-tanjoubi/audio \
  -F "file=@audio/tanjoubi.mp3"
```

Update kunci jawaban / soal:

```bash
curl -X PUT http://localhost:3000/api/materi/bab7-tanjoubi \
  -H "Content-Type: application/json" \
  -d "{\"questions\": [ ... ]}"
```

## Catatan status materi

- `bab7-tanjoubi` dan `bab7-vietnam-omiyage` — lengkap: naskah, terjemahan, 3 soal pilihan ganda, kunci jawaban, penjelasan, bunpou, kotoba.
- `bab3-watashi-no-ichinichi` dan `bab5-natsuyasumi` — **draft**: struktur & konteks sudah ada, tetapi `naskah`, `questions`, `bunpou`, `kotoba` masih kosong karena PDF *Kamishibai Bab 3/5* belum tersedia. Isi lewat `PUT /api/materi/[id]` setelah menyalin naskah asli, lalu set `"draft": false`.
- Semua materi belum punya audio (`audioUrl: null`) — unggah MP3/WAV via endpoint audio.

## Skor, progres & draf

- **Skor**: jumlah jawaban benar dihitung dan ditampilkan pada bagian pembahasan (jawaban benar disorot hijau, jawaban salah merah).
- **Progres**: jawaban terpilih + skor disimpan di `localStorage` peramban pengguna (kunci `choukai:progress:v1`). Tanpa akun, jadi progres tidak tersinkron antar perangkat. Tombol *Ulangi latihan* menghapusnya.
- **Draf**: materi ber-`draft: true` **tidak tampil** di beranda, `/materi`, maupun `/materi/[id]` (404). Hanya terlihat di panel admin.
- **Pencarian**: halaman `/materi` menyediakan pencarian (judul, kosakata, pola bunpou) dan filter per bab; panel admin punya pencarian + filter status.
