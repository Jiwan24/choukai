'use client';

import React, { useEffect, useState, useCallback, useMemo } from 'react';
import Link from 'next/link';
import type { Materi } from '@/lib/types';
import ConfirmDialog from '../components/ConfirmDialog';
import { coverFor } from '@/lib/covers';

type FilterType = 'all' | 'published' | 'draft';

const FILTERS: { label: string; value: FilterType }[] = [
  { label: 'Semua', value: 'all' },
  { label: 'Terbit', value: 'published' },
  { label: 'Draf', value: 'draft' },
];

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function MateriManagementPage() {
  const [items, setItems] = useState<Materi[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');
  const [deleteTarget, setDeleteTarget] = useState<Materi | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/materi', { cache: 'no-store' });
      if (!res.ok) throw new Error(`Gagal memuat data (${res.status})`);
      const data: Materi[] = await res.json();
      setItems(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Terjadi kesalahan');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const stats = useMemo(() => {
    const total = items.length;
    const published = items.filter((m) => !m.draft).length;
    const draft = total - published;
    const withAudio = items.filter((m) => m.audioUrl !== null).length;
    return { total, published, draft, withAudio };
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((m) => {
      const matchSearch =
        q.length === 0 ||
        m.judul.toLowerCase().includes(q) ||
        `bab ${m.bab}`.includes(q) ||
        String(m.bab).includes(q) ||
        m.deskripsi.toLowerCase().includes(q) ||
        m.konteks.toLowerCase().includes(q) ||
        m.kotoba.some((k) => `${k.jp} ${k.baca} ${k.arti}`.toLowerCase().includes(q)) ||
        m.bunpou.some((b) => b.pola.toLowerCase().includes(q));
      const matchFilter =
        filter === 'all' ||
        (filter === 'published' ? !m.draft : m.draft);
      return matchSearch && matchFilter;
    });
  }, [items, query, filter]);

  const handleConfirmDelete = useCallback(async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/materi/${deleteTarget.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error(`Gagal menghapus (${res.status})`);
      setItems((prev) => prev.filter((m) => m.id !== deleteTarget.id));
      setNotice(`Materi “${deleteTarget.judul}” dihapus.`);
      setDeleteTarget(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal menghapus materi');
    } finally {
      setDeleting(false);
    }
  }, [deleteTarget]);

  return (
    <div>
      <div className="adm-breadcrumb">
        <span className="adm-crumbMuted">Admin</span>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--ink-faint)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="9 18 15 12 9 6" />
        </svg>
        <span className="adm-crumbCurrent">Manajemen Materi</span>
      </div>

      <header className="adm-pageHead">
        <h1 className="adm-title">Manajemen Materi</h1>
        <p className="adm-sub">
          Tambah, ubah, dan hapus konten materi: judul, konteks, soal, naskah, bunpou, dan kotoba.
        </p>
      </header>

      <div className="adm-statGrid">
        <div className="adm-stat">
          <div className="adm-statIcon adm-iSky">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
            </svg>
          </div>
          <div>
            <div className="adm-statValue">{stats.total}</div>
            <div className="adm-statLabel">Total Materi</div>
          </div>
        </div>
        <div className="adm-stat">
          <div className="adm-statIcon adm-iOk">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 6L9 17l-5-5" />
            </svg>
          </div>
          <div>
            <div className="adm-statValue">{stats.published}</div>
            <div className="adm-statLabel">Terbit</div>
          </div>
        </div>
        <div className="adm-stat">
          <div className="adm-statIcon adm-iWarn">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z" />
            </svg>
          </div>
          <div>
            <div className="adm-statValue">{stats.draft}</div>
            <div className="adm-statLabel">Draf</div>
          </div>
        </div>
        <div className="adm-stat">
          <div className="adm-statIcon adm-iSakura">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 18V5l12-2v13" />
              <circle cx="6" cy="18" r="3" />
              <circle cx="18" cy="16" r="3" />
            </svg>
          </div>
          <div>
            <div className="adm-statValue">{stats.withAudio}</div>
            <div className="adm-statLabel">Punya Audio</div>
          </div>
        </div>
      </div>

      <div className="adm-searchWrap">
        <span className="adm-searchIcon">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </span>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari judul atau bab…"
          aria-label="Cari materi"
          className="adm-input"
        />
      </div>

      <div className="adm-chips" style={{ marginBottom: 18 }}>
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => setFilter(f.value)}
            className={`adm-chip ${filter === f.value ? 'adm-chipActive' : ''}`}
            aria-pressed={filter === f.value}
          >
            {f.label}
          </button>
        ))}
      </div>

      {notice && (
        <div className="adm-note" style={{ marginBottom: 16 }}>
          <p className="adm-noteBody">{notice}</p>
        </div>
      )}

      {error && (
        <div className="adm-inlineError" role="alert" style={{ marginBottom: 16 }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginTop: 1, flexShrink: 0 }}>
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <span>{error}</span>
        </div>
      )}

      <div className="adm-listHead">
        <span className="adm-count">
          Menampilkan {filtered.length} dari {items.length} materi
        </span>
        <Link href="/admin/materi/new" className="adm-btn adm-btnPrimary">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Tambah Materi
        </Link>
      </div>

      {loading ? (
        <div className="adm-empty">
          <div className="adm-emptyIcon">
            <span className="adm-spinner" aria-hidden="true" />
          </div>
          <div className="adm-emptyTitle">Memuat materi…</div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="adm-empty">
          <div className="adm-emptyIcon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </div>
          <div className="adm-emptyTitle">
            {items.length === 0 ? 'Belum ada materi' : 'Tidak ada materi ditemukan'}
          </div>
          <p className="adm-emptyDesc">
            {items.length === 0
              ? 'Mulai dengan menambahkan materi pertama.'
              : 'Coba ubah kata kunci atau filter.'}
          </p>
        </div>
      ) : (
        <div className="adm-listGrid">
          {filtered.map((m) => (
            <div key={m.id} className="adm-lesson">
              <div className="adm-lessonCover">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={coverFor(m)} alt="" />
              </div>
              <div className="adm-lessonHead">
                <span className="adm-badge adm-badgeSky">Bab {m.bab}</span>
                {m.draft ? (
                  <span className="adm-badge adm-badgeWarn">
                    <span className="adm-badgeDot" aria-hidden="true">○</span>
                    Draf
                  </span>
                ) : (
                  <span className="adm-badge adm-badgeOk">
                    <span className="adm-badgeDot" aria-hidden="true">●</span>
                    Terbit
                  </span>
                )}
                {m.audioUrl ? (
                  <span className="adm-badge adm-badgeOk">Audio ada</span>
                ) : (
                  <span className="adm-badge adm-badgeWarn">Tanpa audio</span>
                )}
              </div>

              <h3 className="adm-lessonTitle">{m.judul}</h3>
              <p className="adm-lessonDesc">{m.deskripsi || 'Belum ada deskripsi.'}</p>

              <div className="adm-fileChip">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                <span className="adm-fileChipName">Diperbarui {formatDate(m.updatedAt)}</span>
                <span className="adm-fileChipSize">{m.questions.length} soal</span>
              </div>

              <div className="adm-lessonActions">
                <Link href={`/admin/materi/${m.id}`} className="adm-btn adm-btnPrimary">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z" />
                  </svg>
                  Edit
                </Link>
                <button
                  type="button"
                  className="adm-btn adm-btnDanger"
                  onClick={() => setDeleteTarget(m)}
                  aria-label={`Hapus materi ${m.judul}`}
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6l-1 14H6L5 6" />
                    <path d="M10 11v6M14 11v6" />
                    <path d="M9 6V4h6v2" />
                  </svg>
                  Hapus
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={deleteTarget !== null}
        title="Hapus Materi?"
        description={
          <>
            Materi <strong style={{ color: 'var(--ink)' }}>{deleteTarget?.judul}</strong> beserta
            seluruh soal, naskah, bunpou, dan kotoba akan dihapus permanen. Tindakan ini tidak dapat dibatalkan.
          </>
        }
        confirmLabel="Hapus Materi"
        busy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
