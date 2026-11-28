-- Setup script untuk Supabase Database
-- Jalankan di Supabase SQL Editor: https://app.supabase.com/project/_/sql

-- 1. Buat table materi
CREATE TABLE IF NOT EXISTS materi (
  id TEXT PRIMARY KEY,
  bab INTEGER NOT NULL DEFAULT 0,
  judul TEXT NOT NULL,
  deskripsi TEXT NOT NULL DEFAULT '',
  konteks TEXT NOT NULL DEFAULT '',
  cover_url TEXT,
  audio_url TEXT,
  draft BOOLEAN NOT NULL DEFAULT TRUE,
  questions JSONB NOT NULL DEFAULT '[]'::jsonb,
  naskah JSONB NOT NULL DEFAULT '[]'::jsonb,
  penjelasan TEXT NOT NULL DEFAULT '',
  bunpou JSONB NOT NULL DEFAULT '[]'::jsonb,
  kotoba JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Buat index untuk performa
CREATE INDEX IF NOT EXISTS idx_materi_bab ON materi(bab);
CREATE INDEX IF NOT EXISTS idx_materi_draft ON materi(draft);
CREATE INDEX IF NOT EXISTS idx_materi_created_at ON materi(created_at DESC);

-- 3. Enable Row Level Security (RLS)
ALTER TABLE materi ENABLE ROW LEVEL SECURITY;

-- 4. Policy: Allow public read access
CREATE POLICY "Allow public read access"
  ON materi
  FOR SELECT
  TO public
  USING (true);

-- 5. Policy: Allow authenticated insert/update/delete
-- (Untuk admin panel - bisa disesuaikan dengan auth sistem Anda)
CREATE POLICY "Allow authenticated write access"
  ON materi
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- 6. Policy: Allow anonymous write access (untuk development)
-- HAPUS POLICY INI DI PRODUCTION dan gunakan proper authentication
CREATE POLICY "Allow anonymous write access"
  ON materi
  FOR ALL
  TO anon
  USING (true)
  WITH CHECK (true);

-- CATATAN PENTING:
-- Setelah setup, buat 2 storage buckets di Supabase Dashboard:
-- 1. Bucket "audio" - set sebagai PUBLIC
-- 2. Bucket "covers" - set sebagai PUBLIC
-- 
-- Cara membuat bucket:
-- 1. Buka https://app.supabase.com/project/_/storage/buckets
-- 2. Klik "New bucket"
-- 3. Nama: "audio", Public bucket: YES
-- 4. Klik "New bucket" lagi
-- 5. Nama: "covers", Public bucket: YES
