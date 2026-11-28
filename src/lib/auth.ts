import crypto from "crypto";

// Autentikasi admin sederhana berbasis cookie bertanda-tangan (HMAC).
// Kata sandi dibaca dari env ADMIN_PASSWORD, kunci tanda tangan dari
// AUTH_SECRET. Bila env tidak diisi, dipakai nilai bawaan untuk dev —
// WAJIB diganti sebelum dipakai di produksi.

export const AUTH_COOKIE = "choukai_admin";
export const SESSION_MAX_AGE = 60 * 60 * 12; // 12 jam

const SESSION_MESSAGE = "choukai-admin-session";
const DEFAULT_PASSWORD = "choukai2026";
const DEFAULT_SECRET = "choukai-time-dev-secret-change-me";

function adminPassword(): string {
  return process.env.ADMIN_PASSWORD || DEFAULT_PASSWORD;
}

function secret(): string {
  return process.env.AUTH_SECRET || DEFAULT_SECRET;
}

/** Bandingkan kata sandi dengan aman (constant-time). */
export function verifyPassword(input: string): boolean {
  const expected = Buffer.from(adminPassword());
  const given = Buffer.from(input ?? "");
  if (given.length !== expected.length) {
    // Tetap lakukan perbandingan agar waktu eksekusi tidak membocorkan panjang.
    crypto.timingSafeEqual(expected, expected);
    return false;
  }
  return crypto.timingSafeEqual(given, expected);
}

/** Token sesi = HMAC-SHA256(secret, pesan). Middleware menghitung nilai yang sama. */
export function sessionToken(): string {
  return crypto
    .createHmac("sha256", secret())
    .update(SESSION_MESSAGE)
    .digest("hex");
}
