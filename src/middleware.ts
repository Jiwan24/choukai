import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Middleware berjalan di Edge runtime — pakai Web Crypto, bukan modul Node.
// Nilai token harus SAMA dengan yang dihasilkan src/lib/auth.ts.

const AUTH_COOKIE = "choukai_admin";
const SESSION_MESSAGE = "choukai-admin-session";
const DEFAULT_SECRET = "choukai-time-dev-secret-change-me";

const enc = new TextEncoder();

async function expectedToken(): Promise<string> {
  const secret = process.env.AUTH_SECRET || DEFAULT_SECRET;
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(SESSION_MESSAGE));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function middleware(req: NextRequest) {
  const token = req.cookies.get(AUTH_COOKIE)?.value;
  const ok = token ? safeEqual(token, await expectedToken()) : false;
  if (ok) return NextResponse.next();

  // API yang dilindungi mengembalikan 401, bukan redirect HTML.
  if (req.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "tidak terautentikasi" }, { status: 401 });
  }

  const url = req.nextUrl.clone();
  const target = url.pathname + url.search;
  url.pathname = "/login";
  url.search = `?next=${encodeURIComponent(target)}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/admin/:path*", "/api/materi/:path*", "/api/audio/:path*"],
};
