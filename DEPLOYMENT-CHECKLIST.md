# ✅ Deployment Checklist - Choukai Time

## Status: Siap Deploy ke Vercel dengan Supabase

### ✅ Yang Sudah Dilakukan

1. **Integrasi Supabase**
   - ✅ Install `@supabase/supabase-js`
   - ✅ Buat Supabase client (`src/lib/supabase.ts`)
   - ✅ Update store.ts untuk pakai Supabase database
   - ✅ Update upload routes (audio & cover) untuk pakai Supabase Storage
   - ✅ Build berhasil tanpa error

2. **Documentation**
   - ✅ SUPABASE-SETUP.md (panduan lengkap setup Supabase)
   - ✅ supabase-setup.sql (SQL script untuk database)
   - ✅ .env.local.example (template environment variables)
   - ✅ Update README.md

3. **Git**
   - ✅ Commit semua perubahan
   - ✅ Push ke GitHub (https://github.com/Jiwan24/choukai.git)

---

## 📋 Langkah Selanjutnya (Yang Perlu Anda Lakukan)

### 1. Setup Supabase (15 menit)

Ikuti panduan di **SUPABASE-SETUP.md** step by step:

1. Buat akun & project di https://supabase.com (gratis)
2. Jalankan SQL script di SQL Editor
3. Buat 2 storage buckets: `audio` dan `covers` (set PUBLIC)
4. Copy API keys (URL & anon key)

### 2. Setup Environment Variables

**Untuk Local Development:**
```bash
# Copy template
cp .env.local.example .env.local

# Edit dan isi dengan Supabase credentials
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxxxx...
ADMIN_PASSWORD=choukai2026
AUTH_SECRET=change-this-secret
```

**Untuk Vercel:**
1. Buka Vercel Dashboard > Project Settings > Environment Variables
2. Tambahkan 4 variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `ADMIN_PASSWORD` (ganti dengan password yang kuat!)
   - `AUTH_SECRET` (string random panjang)

### 3. Test Local (Opsional tapi Recommended)

```bash
npm run dev
```

Buka http://localhost:3000 dan test:
- Login admin (`/login`) dengan password Anda
- Buat materi baru di `/admin`
- Upload audio dan cover
- Cek apakah file muncul di Supabase Storage

### 4. Deploy ke Vercel

Vercel otomatis deploy dari GitHub. Pastikan:
- ✅ Environment variables sudah diset di Vercel Dashboard
- ✅ Project sudah ter-connect ke GitHub repo
- ✅ Push terakhir berhasil (sudah ✅)

Vercel akan otomatis rebuild. Tunggu ~2-3 menit.

### 5. Test Production

Setelah deploy selesai:
1. Buka URL production Anda
2. Test login admin
3. Test upload audio/cover
4. Cek Supabase Storage browser untuk verifikasi file terupload

---

## ❓ Troubleshooting

### "Missing Supabase environment variables"
→ Pastikan env vars sudah diset (local: `.env.local`, Vercel: Dashboard)

### Upload gagal di Vercel
→ Cek apakah bucket `audio` dan `covers` sudah dibuat dan set sebagai PUBLIC

### Data tidak muncul
→ Pastikan SQL script sudah dijalankan di Supabase SQL Editor

### Audio/Cover upload tapi tidak muncul
→ Cek RLS policies di Supabase. Pastikan policy "Allow public read access" aktif

---

## 📊 Free Tier Limits

**Supabase Free Tier:**
- Database: 500 MB
- Storage: 1 GB
- Bandwidth: 2 GB/month
- ✅ Cukup untuk development & small production

**Vercel Free Tier:**
- 100 GB bandwidth/month
- Unlimited deployments
- ✅ Cukup untuk hobby projects

---

## 🔐 Security Checklist (Penting!)

Sebelum go live:

- [ ] Ganti `ADMIN_PASSWORD` dari default `choukai2026`
- [ ] Set `AUTH_SECRET` yang random dan panjang
- [ ] Review Supabase RLS policies (hapus "Allow anonymous write" di production)
- [ ] Enable Supabase Auth untuk sistem login yang lebih robust (opsional)

---

## 📞 Butuh Bantuan?

1. **Setup Supabase**: Lihat SUPABASE-SETUP.md
2. **Error di Local**: Cek console browser & terminal untuk error message
3. **Error di Vercel**: Cek Vercel Logs (Dashboard > Deployment > Logs)
4. **Supabase Issues**: Cek Supabase Dashboard > Logs

---

## 🎉 Fitur Yang Sekarang Berfungsi di Vercel

✅ Upload audio (MP3/WAV) - tersimpan di Supabase Storage  
✅ Upload cover image (JPG/PNG/WEBP) - tersimpan di Supabase Storage  
✅ Database materi - tersimpan di Supabase Postgres  
✅ Admin authentication  
✅ CRUD materi (Create, Read, Update, Delete)  
✅ Public access untuk user (listening practice)

Semua fitur akan bekerja dengan sempurna setelah Supabase di-setup! 🚀
