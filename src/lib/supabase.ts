import { createClient } from "@supabase/supabase-js";

// Supabase client untuk storage (audio files) dan database (materi)
// Setup:
// 1. Buat project di https://supabase.com
// 2. Copy URL dan anon key ke .env.local
// 3. Buat table 'materi' dengan schema:
//    - id (text, primary key)
//    - title (text)
//    - level (text)
//    - category (text)
//    - audio_url (text, nullable)
//    - cover_url (text, nullable)
//    - transcript (text)
//    - translation (text)
//    - created_at (timestamp)
//    - updated_at (timestamp)
// 4. Buat storage bucket 'audio' (public)
// 5. Buat storage bucket 'covers' (public)

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

if (!supabaseUrl || !supabaseKey) {
  console.warn(
    "⚠️  Missing Supabase environment variables. " +
    "Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local. " +
    "See SUPABASE-SETUP.md for setup instructions."
  );
}

// Create a dummy client if env vars are missing (for build time)
export const supabase = supabaseUrl && supabaseKey 
  ? createClient(supabaseUrl, supabaseKey)
  : createClient("https://placeholder.supabase.co", "placeholder-key");
