'use client';

import { Suspense, useCallback, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import styles from './login.module.css';

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get('next') || '/admin';

  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (busy) return;
      setBusy(true);
      setError(null);
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password }),
        });
        if (!res.ok) {
          const data = await res.json().catch(() => null);
          throw new Error(data?.error ?? 'Kata sandi salah.');
        }
        const dest = next.startsWith('/') ? next : '/admin';
        router.replace(dest);
        router.refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal masuk.');
        setBusy(false);
      }
    },
    [password, next, router, busy]
  );

  return (
    <form className={styles.form} onSubmit={onSubmit}>
      <label className={styles.label} htmlFor="password">
        Kata sandi
      </label>
      <input
        id="password"
        type="password"
        className={styles.input}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="••••••••"
        autoComplete="current-password"
        autoFocus
        required
      />

      {error && (
        <div className={styles.error} role="alert">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <span>{error}</span>
        </div>
      )}

      <button type="submit" className={styles.submit} disabled={busy}>
        {busy ? 'Memeriksa…' : 'Masuk'}
      </button>
    </form>
  );
}

export default function LoginPage() {
  return (
    <main className={styles.page}>
      <div className={styles.card}>
        <div className={styles.brand}>
          <span className={styles.mark} aria-hidden="true">聴</span>
          <div>
            <div className={styles.brandTitle}>Choukai Time</div>
            <div className={styles.brandSub}>Panel Admin</div>
          </div>
        </div>

        <h1 className={styles.title}>Masuk</h1>
        <p className={styles.lead}>
          Masukkan kata sandi untuk mengelola materi.
        </p>

        <Suspense fallback={<div className={styles.formLoading} />}>
          <LoginForm />
        </Suspense>
      </div>
    </main>
  );
}
