'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { readAllProgress, type MateriProgress } from '@/lib/progress';
import styles from './page.module.css';

export interface MateriCardData {
  id: string;
  bab: number;
  judul: string;
  deskripsi: string;
  konteks: string;
  coverUrl: string;
  /** Teks gabungan untuk pencarian (judul, deskripsi, kotoba, bunpou). */
  searchText: string;
}

export default function MateriList({ items }: { items: MateriCardData[] }) {
  const [query, setQuery] = useState('');
  const [bab, setBab] = useState<number | 'all'>('all');
  const [progress, setProgress] = useState<Record<string, MateriProgress>>({});

  useEffect(() => {
    setProgress(readAllProgress());
  }, []);

  const babOptions = useMemo(
    () => [...new Set(items.map((i) => i.bab))].sort((a, b) => a - b),
    [items]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((it) => {
      const matchQuery =
        q.length === 0 ||
        it.judul.toLowerCase().includes(q) ||
        it.deskripsi.toLowerCase().includes(q) ||
        it.searchText.includes(q);
      const matchBab = bab === 'all' || it.bab === bab;
      return matchQuery && matchBab;
    });
  }, [items, query, bab]);

  return (
    <div>
      <div className={styles.toolbar}>
        <div className={styles.searchWrap}>
          <svg
            className={styles.searchIcon}
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="search"
            className={styles.searchInput}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari judul, kosakata, atau tata bahasa…"
            aria-label="Cari materi"
          />
        </div>

        <div className={styles.chips} role="group" aria-label="Filter bab">
          <button
            type="button"
            className={`${styles.chip} ${bab === 'all' ? styles.chipActive : ''}`}
            onClick={() => setBab('all')}
            aria-pressed={bab === 'all'}
          >
            Semua
          </button>
          {babOptions.map((b) => (
            <button
              key={b}
              type="button"
              className={`${styles.chip} ${bab === b ? styles.chipActive : ''}`}
              onClick={() => setBab(b)}
              aria-pressed={bab === b}
            >
              Bab {b}
            </button>
          ))}
        </div>
      </div>

      <p className={styles.resultCount}>
        Menampilkan {filtered.length} dari {items.length} materi
      </p>

      {filtered.length === 0 ? (
        <div className={styles.empty}>
          <p className={styles.emptyTitle}>Tidak ada materi yang cocok</p>
          <p className={styles.headerSub}>
            Coba kata kunci lain atau pilih bab yang berbeda.
          </p>
        </div>
      ) : (
        <ol className={styles.list}>
          {filtered.map((m, i) => {
            const p = progress[m.id];
            const done = p ? p.total > 0 && p.correct === p.total : false;
            return (
              <li key={m.id} className={styles.item}>
                <Link href={`/materi/${m.id}`} className={styles.row}>
                  <span className={styles.index}>{String(i + 1).padStart(2, '0')}</span>
                  <span className={styles.thumb}>
                    <Image
                      src={m.coverUrl}
                      alt=""
                      fill
                      sizes="108px"
                      style={{ objectFit: 'cover' }}
                    />
                  </span>
                  <span className={styles.body}>
                    <span className={styles.bab}>第{m.bab}課</span>
                    <span className={styles.title}>{m.judul}</span>
                    <span className={styles.desc}>{m.deskripsi || m.konteks}</span>
                    {p && (
                      <span
                        className={`${styles.progressPill} ${done ? styles.progressDone : ''}`}
                      >
                        {done ? '✓ Selesai' : `Skor ${p.correct}/${p.total}`}
                      </span>
                    )}
                  </span>
                  <span className={styles.go}>Latihan</span>
                </Link>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
