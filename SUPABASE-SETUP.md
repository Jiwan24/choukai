# Setup Supabase untuk Choukai Time

Aplikasi ini sekarang menggunakan Supabase untuk database dan storage agar bisa berjalan di Vercel dengan fitur upload tetap berfungsi.

## Langkah Setup

### 1. Buat Project Supabase

1. Buka https://supabase.com dan sign up / login
2. Klik "New Project"
3. Isi:
   - Name: `choukai-time` (atau nama lain)
   - Database Password: (simpan password ini)
   - Region: pilih yang terdekat (Southeast Asia - Singapore)
4. Klik "Create new project" dan tunggu ~2 menit

### 2. Setup Database

1. Setelah project ready, buka **SQL Editor** di sidebar kiri
2. Klik "New query"
3. Copy-paste seluruh isi file `supabase-setup.sql` ke editor
4. Klik "Run" atau tekan `Ctrl+Enter`
5. Tunggu hingga muncul "Success. No rows returned"

### 3. Setup Storage Buckets

1. Buka **Storage** di sidebar kiri
2. Klik "New bucket"
3. Isi:
   - Name: `audio`
   - Public bucket: **✓ YES** (centang)
4. Klik "Create bucket"
5. Ulangi untuk bucket kedua:
   - Name: `covers`
   - Public bucket: **✓ YES** (centang)

### 4. Get API Keys

1. Buka **Settings** > **API** di sidebar
2. Copy nilai berikut:
   - **Project URL** (seperti: `https://xxxxx.supabase.co`)
   - **anon public** key (panjang, mulai dengan `eyJ...`)

### 5. Setup Environment Variables

**Untuk Local Development:**

1. Copy file `.env.local.example` menjadi `.env.local`:
   ```bash
   cp .env.local.example .env.local
   ```

2. Edit `.env.local` dan isi dengan nilai dari Supabase:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxxxx...
   ADMIN_PASSWORD=choukai2026
   AUTH_SECRET=change-this-secret
   ```

**Untuk Vercel Deployment:**

1. Buka project di Vercel Dashboard
2. Pergi ke **Settings** > **Environment Variables**
3. Tambahkan 4 environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL` = URL dari Supabase
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = anon key dari Supabase
   - `ADMIN_PASSWORD` = password admin Anda
   - `AUTH_SECRET` = secret random untuk auth (buat string random panjang)

### 6. Migrate Data (Opsional)

Jika Anda punya data di file `data/materi.json`, Anda bisa migrate secara manual:

1. Buka file `data/materi.json`
2. Buka **Table Editor** di Supabase > pilih table `materi`
3. Klik "Insert" > "Insert row"
4. Copy data dari JSON ke form
5. Atau gunakan SQL Editor untuk bulk insert

Contoh bulk insert:
```sql
INSERT INTO materi (id, title, level, category, transcript, translation)
VALUES
  ('m1', 'Judul 1', 'N5', 'daily', 'Teks bahasa Jepang', 'Terjemahan'),
  ('m2', 'Judul 2', 'N4', 'business', 'Teks 2', 'Terjemahan 2');
```

### 7. Test Local

```bash
npm run dev
```

Buka http://localhost:3000 dan coba:
1. Buka halaman materi
2. Login ke admin dengan password: `choukai2026`
3. Tambah materi baru
4. Upload audio dan cover

### 8. Deploy ke Vercel

```bash
git add .
git commit -m "Setup Supabase integration"
git push origin main
```

Vercel akan otomatis deploy. Pastikan environment variables sudah diset di Vercel Dashboard.

## Troubleshooting

### Error: Missing Supabase environment variables
- Pastikan `.env.local` sudah dibuat dan diisi dengan benar
- Restart dev server setelah membuat `.env.local`

### Error: relation "materi" does not exist
- Jalankan SQL setup script di Supabase SQL Editor

### Upload gagal: "The resource already exists"
- Bucket sudah ada. Cek di Storage apakah bucket `audio` dan `covers` sudah dibuat
- Pastikan bucket di-set sebagai PUBLIC

### Upload gagal: "new row violates row-level security policy"
- Policy RLS belum diset dengan benar
- Jalankan ulang SQL setup script

### Audio/Cover tidak muncul setelah upload
- Pastikan bucket di-set sebagai PUBLIC (bukan private)
- Cek di Storage browser apakah file terupload
- Buka URL langsung di browser untuk test

## Security Notes

⚠️ **PENTING untuk Production:**

1. **Ganti ADMIN_PASSWORD** - jangan pakai `choukai2026` di production
2. **Ganti AUTH_SECRET** - gunakan string random yang panjang
3. **Review RLS Policies** - policy "Allow anonymous write access" hanya untuk development
4. **Enable Supabase Auth** (opsional) - untuk sistem autentikasi yang lebih robust

## Free Tier Limits

Supabase Free Tier:
- Database: 500 MB
- Storage: 1 GB
- Bandwidth: 2 GB/month
- API Requests: unlimited (dengan rate limit)

Cukup untuk aplikasi development dan small-scale production.
