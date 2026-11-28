import { NextResponse } from "next/server";
import { verifyPassword, sessionToken, AUTH_COOKIE, SESSION_MAX_AGE } from "@/lib/auth";

// POST /api/auth/login — verifikasi kata sandi lalu set cookie sesi.
export async function POST(req: Request) {
  let body: { password?: string } = {};
  try {
    body = await req.json();
  } catch {
    // biarkan body kosong
  }

  const password = typeof body.password === "string" ? body.password : "";

  if (!verifyPassword(password)) {
    return NextResponse.json({ error: "Kata sandi salah." }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(AUTH_COOKIE, sessionToken(), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
    secure: process.env.NODE_ENV === "production",
  });
  return res;
}
