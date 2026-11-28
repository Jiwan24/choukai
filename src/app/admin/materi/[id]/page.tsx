'use client';

import React, { use, useEffect, useRef, useState, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { Materi, MateriInput, Question, NaskahLine, Bunpou, Kotoba } from '@/lib/types';
import ConfirmDialog from '../../components/ConfirmDialog';
import { coverFor } from '@/lib/covers';

type Params = Promise<{ id: string }>;

type FormState = MateriInput;

const EMPTY_FORM: FormState = {
  id: '',
  bab: 0,
  judul: '',
  deskripsi: '',
  konteks: '',
  coverUrl: null,
  audioUrl: null,
  draft: true,
  questions: [],
  naskah: [],
  penjelasan: '',
  bunpou: [],
  kotoba: [],
};

const MAKS_AUDIO = 25 * 1024 * 1024; // 25 MB (batas API)
const MAKS_COVER = 8 * 1024 * 1024; // 8 MB (batas API)

function uid(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

function buatSoal(): Question {
  return {
    id: uid('q'),
    teks: '',
    options: ['A', 'B', 'C', 'D'].map((label) => ({ label, teks: '' })),
    kunci: 'A',
    jawaban: '',
    jawabanId: '',
  };
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <label className="adm-field">
      <span className={`adm-label ${required ? 'adm-labelReq' : ''}`}>{label}</span>
      {children}
    </label>
  );
}

export default function MateriEditorPage({ params }: { params: Params }) {
  const { id } = use(params);
  const isNew = id === 'new';
  const router = useRouter();

  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [loading, setLoading] = useState(!isNew);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [audioBusy, setAudioBusy] = useState(false);
  const [audioMsg, setAudioMsg] = useState<{ ok: boolean; msg: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [coverBusy, setCoverBusy] = useState(false);
  const [coverMsg, setCoverMsg] = useState<{ ok: boolean; msg: string } | null>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  // Muat data saat edit
  useEffect(() => {
    if (isNew) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      setLoading(true);
      setLoadError(null);
      try {
        const res = await fetch(`/api/materi/${id}`, { cache: 'no-store' });
        if (!res.ok) throw new Error(res.status === 404 ? 'Materi tidak ditemukan.' : `Gagal memuat (${res.status}).`);
        const data: Materi = await res.json();
        if (!cancelled) {
          setForm({
            id: data.id,
            bab: data.bab,
            judul: data.judul,
            deskripsi: data.deskripsi,
            konteks: data.konteks,
            coverUrl: data.coverUrl ?? null,
            audioUrl: data.audioUrl,
            draft: data.draft,
            questions: data.questions,
            naskah: data.naskah,
            penjelasan: data.penjelasan,
            bunpou: data.bunpou,
            kotoba: data.kotoba,
          });
        }
      } catch (e) {
        if (!cancelled) setLoadError(e instanceof Error ? e.message : 'Terjadi kesalahan.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [id, isNew]);

  const setField = useCallback(<K extends keyof FormState,>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setStatus(null);
  }, []);

  const updateQuestion = useCallback((i: number, patch: Partial<Question>) => {
    setForm((f) => ({ ...f, questions: f.questions.map((q, idx) => (idx === i ? { ...q, ...patch } : q)) }));
    setStatus(null);
  }, []);
  const updateOption = useCallback((qi: number, oi: number, teks: string) => {
    setForm((f) => ({
      ...f,
      questions: f.questions.map((q, idx) =>
        idx === qi
          ? { ...q, options: q.options.map((o, j) => (j === oi ? { ...o, teks } : o)) }
          : q
      ),
    }));
    setStatus(null);
  }, []);

  const updateNaskah = useCallback((i: number, patch: Partial<NaskahLine>) => {
    setForm((f) => ({ ...f, naskah: f.naskah.map((n, idx) => (idx === i ? { ...n, ...patch } : n)) }));
    setStatus(null);
  }, []);
  const updateBunpou = useCallback((i: number, patch: Partial<Bunpou>) => {
    setForm((f) => ({ ...f, bunpou: f.bunpou.map((b, idx) => (idx === i ? { ...b, ...patch } : b)) }));
    setStatus(null);
  }, []);
  const updateKotoba = useCallback((i: number, patch: Partial<Kotoba>) => {
    setForm((f) => ({ ...f, kotoba: f.kotoba.map((k, idx) => (idx === i ? { ...k, ...patch } : k)) }));
    setStatus(null);
  }, []);

  const handleSave = useCallback(async () => {
    if (!form.judul.trim()) {
      setStatus({ ok: false, msg: 'Judul materi wajib diisi.' });
      return;
    }
    setSaving(true);
    setStatus(null);
    try {
      const payload = {
        ...form,
        bab: Number.isFinite(Number(form.bab)) ? Number(form.bab) : 0,
        judul: form.judul.trim(),
      };
      const res = await fetch(isNew ? '/api/materi' : `/api/materi/${id}`, {
        method: isNew ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(data?.error ?? `Gagal menyimpan (${res.status}).`);
      }
      const saved: Materi = data;
      if (isNew) {
        router.replace(`/admin/materi/${saved.id}`);
        return;
      }
      setStatus({ ok: true, msg: 'Perubahan tersimpan.' });
      setForm((f) => ({ ...f, audioUrl: saved.audioUrl, coverUrl: saved.coverUrl }));
    } catch (e) {
      setStatus({ ok: false, msg: e instanceof Error ? e.message : 'Gagal menyimpan.' });
    } finally {
      setSaving(false);
    }
  }, [form, isNew, id, router]);

  const handleDelete = useCallback(async () => {
    setDeleting(true);
    try {
      const res = await fetch(`/api/materi/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error(`Gagal menghapus (${res.status}).`);
      router.push('/admin/materi');
    } catch (e) {
      setStatus({ ok: false, msg: e instanceof Error ? e.message : 'Gagal menghapus.' });
      setDeleting(false);
      setDeleteOpen(false);
    }
  }, [id, router]);

  const handleAudioPick = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const ext = file.name.toLowerCase().slice(file.name.lastIndexOf('.'));
    if (!['.mp3', '.wav'].includes(ext)) {
      setAudioMsg({ ok: false, msg: 'Hanya file MP3 atau WAV.' });
      return;
    }
    if (file.size > MAKS_AUDIO) {
      setAudioMsg({ ok: false, msg: 'Ukuran file melebihi 25 MB.' });
      return;
    }
    setAudioBusy(true);
    setAudioMsg(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch(`/api/materi/${id}/audio`, { method: 'POST', body: fd });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error ?? `Gagal mengunggah (${res.status}).`);
      setForm((f) => ({ ...f, audioUrl: data.audioUrl }));
      setAudioMsg({ ok: true, msg: 'Audio berhasil diunggah.' });
    } catch (err) {
      setAudioMsg({ ok: false, msg: err instanceof Error ? err.message : 'Gagal mengunggah audio.' });
    } finally {
      setAudioBusy(false);
    }
  }, [id]);

  const handleAudioRemove = useCallback(async () => {
    setAudioBusy(true);
    setAudioMsg(null);
    try {
      const res = await fetch(`/api/materi/${id}/audio`, { method: 'DELETE' });
      if (!res.ok) throw new Error(`Gagal menghapus audio (${res.status}).`);
      setForm((f) => ({ ...f, audioUrl: null }));
      setAudioMsg({ ok: true, msg: 'Audio dihapus.' });
    } catch (err) {
      setAudioMsg({ ok: false, msg: err instanceof Error ? err.message : 'Gagal menghapus audio.' });
    } finally {
      setAudioBusy(false);
    }
  }, [id]);

  const handleCoverPick = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/avif', 'image/gif'].includes(file.type)) {
      setCoverMsg({ ok: false, msg: 'Format harus JPG, PNG, WEBP, atau AVIF.' });
      return;
    }
    if (file.size > MAKS_COVER) {
      setCoverMsg({ ok: false, msg: 'Ukuran file melebihi 8 MB.' });
      return;
    }
    setCoverBusy(true);
    setCoverMsg(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch(`/api/materi/${id}/cover`, { method: 'POST', body: fd });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error ?? `Gagal mengunggah (${res.status}).`);
      setForm((f) => ({ ...f, coverUrl: data.coverUrl }));
      setCoverMsg({ ok: true, msg: 'Foto cover berhasil diunggah.' });
    } catch (err) {
      setCoverMsg({ ok: false, msg: err instanceof Error ? err.message : 'Gagal mengunggah cover.' });
    } finally {
      setCoverBusy(false);
    }
  }, [id]);

  const handleCoverRemove = useCallback(async () => {
    setCoverBusy(true);
    setCoverMsg(null);
    try {
      const res = await fetch(`/api/materi/${id}/cover`, { method: 'DELETE' });
      if (!res.ok) throw new Error(`Gagal menghapus cover (${res.status}).`);
      setForm((f) => ({ ...f, coverUrl: null }));
      setCoverMsg({ ok: true, msg: 'Foto cover dihapus.' });
    } catch (err) {
      setCoverMsg({ ok: false, msg: err instanceof Error ? err.message : 'Gagal menghapus cover.' });
    } finally {
      setCoverBusy(false);
    }
  }, [id]);

  if (loading) {
    return (
      <div className="adm-empty">
        <div className="adm-emptyIcon">
          <span className="adm-spinner" aria-hidden="true" />
        </div>
        <div className="adm-emptyTitle">Memuat materi…</div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div>
        <div className="adm-breadcrumb">
          <Link href="/admin/materi" className="adm-crumbMuted">Manajemen Materi</Link>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--ink-faint)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6" />
          </svg>
          <span className="adm-crumbCurrent">Error</span>
        </div>
        <div className="adm-empty">
          <div className="adm-emptyIcon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>
          <div className="adm-emptyTitle">{loadError}</div>
          <Link href="/admin/materi" className="adm-btn adm-btnGhost" style={{ marginTop: 14 }}>
            Kembali ke daftar
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="adm-breadcrumb">
        <Link href="/admin/materi" className="adm-crumbMuted">Manajemen Materi</Link>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--ink-faint)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="9 18 15 12 9 6" />
        </svg>
        <span className="adm-crumbCurrent">{isNew ? 'Materi Baru' : 'Edit Materi'}</span>
      </div>

      <header className="adm-editorHead">
        <div>
          <h1 className="adm-title">{isNew ? 'Tambah Materi' : 'Edit Materi'}</h1>
          <p className="adm-sub">
            {isNew ? 'Isi informasi dan konten materi baru.' : `ID: ${id}`}
          </p>
        </div>
        <div className="adm-editorActions">
          <Link href="/admin/materi" className="adm-btn adm-btnGhost">Batal</Link>
          {!isNew && (
            <button type="button" className="adm-btn adm-btnDanger" onClick={() => setDeleteOpen(true)}>
              Hapus
            </button>
          )}
          <button type="button" className="adm-btn adm-btnPrimary" onClick={handleSave} disabled={saving}>
            {saving ? 'Menyimpan…' : 'Simpan'}
          </button>
        </div>
      </header>

      {status && (
        <div className={`adm-statusLine ${status.ok ? 'adm-okText' : 'adm-errText'}`} style={{ marginBottom: 14 }} role="status">
          {status.msg}
        </div>
      )}

      <div className="adm-form">
        {/* ── Informasi ── */}
        <section className="adm-fieldset">
          <div className="adm-fieldsetHead">
            <h2 className="adm-fieldsetTitle">Informasi Materi</h2>
            <span className="adm-fieldsetHint">Data dasar yang tampil di daftar materi</span>
          </div>

          <div className="adm-grid2" style={{ marginBottom: 14 }}>
            {isNew && (
              <Field label="ID Materi" required>
                <input
                  className="adm-text"
                  value={form.id ?? ''}
                  onChange={(e) => setField('id', e.target.value)}
                  placeholder="contoh: bab9-ryokou"
                />
              </Field>
            )}
            <Field label="Bab" required>
              <input
                className="adm-text"
                type="number"
                min={0}
                value={form.bab}
                onChange={(e) => setField('bab', Number(e.target.value))}
              />
            </Field>
          </div>

          <div className="adm-field" style={{ marginBottom: 14 }}>
            <Field label="Judul" required>
              <input
                className="adm-text"
                value={form.judul}
                onChange={(e) => setField('judul', e.target.value)}
                placeholder="例：たんじょうび"
              />
            </Field>
          </div>

          <div className="adm-field" style={{ marginBottom: 14 }}>
            <Field label="Deskripsi">
              <textarea
                className="adm-textarea"
                value={form.deskripsi}
                onChange={(e) => setField('deskripsi', e.target.value)}
                placeholder="Ringkasan singkat untuk kartu materi."
              />
            </Field>
          </div>

          <div className="adm-field" style={{ marginBottom: 14 }}>
            <Field label="Konteks">
              <textarea
                className="adm-textarea"
                value={form.konteks}
                onChange={(e) => setField('konteks', e.target.value)}
                placeholder="Konteks cerita sebelum latihan."
              />
            </Field>
          </div>

          <label className="adm-check">
            <input
              type="checkbox"
              checked={form.draft}
              onChange={(e) => setField('draft', e.target.checked)}
            />
            Simpan sebagai draf
          </label>
        </section>

        {/* ── Cover ── */}
        <section className="adm-fieldset">
          <div className="adm-fieldsetHead">
            <h2 className="adm-fieldsetTitle">Foto Cover</h2>
            <span className="adm-fieldsetHint">JPG, PNG, WEBP · maks. 8 MB</span>
          </div>

          {isNew ? (
            <p className="adm-fieldsetHint">Simpan materi terlebih dahulu, lalu unggah foto cover di halaman edit.</p>
          ) : (
            <>
              <div className="adm-coverPreview">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={coverFor({ id, coverUrl: form.coverUrl })} alt="Pratinjau cover materi" />
              </div>
              {!form.coverUrl && (
                <p className="adm-fieldsetHint" style={{ marginTop: 8 }}>
                  Belum ada cover khusus — pratinjau memakai gambar bawaan.
                </p>
              )}

              <div className="adm-audioRow">
                <button
                  type="button"
                  className="adm-btn adm-btnGhost"
                  onClick={() => coverInputRef.current?.click()}
                  disabled={coverBusy}
                >
                  {form.coverUrl ? 'Ganti Cover' : 'Unggah Cover'}
                </button>
                {form.coverUrl && (
                  <button type="button" className="adm-btn adm-btnDanger" onClick={handleCoverRemove} disabled={coverBusy}>
                    Hapus Cover
                  </button>
                )}
                {coverBusy && <span className="adm-spinner" aria-hidden="true" />}
                <input
                  ref={coverInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                  onChange={handleCoverPick}
                  style={{ display: 'none' }}
                />
              </div>

              {coverMsg && (
                <div className={coverMsg.ok ? 'adm-progress' : 'adm-progress adm-progressError'} style={{ marginTop: 12 }} role="status">
                  <div className="adm-progressRow">
                    <span className={`adm-resultIcon ${coverMsg.ok ? 'adm-resultOk' : 'adm-resultErr'}`} aria-hidden="true">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        {coverMsg.ok ? <polyline points="20 6 9 17 4 12" /> : <><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></>}
                      </svg>
                    </span>
                    <span>{coverMsg.msg}</span>
                  </div>
                </div>
              )}
            </>
          )}
        </section>

        {/* ── Audio ── */}
        <section className="adm-fieldset">
          <div className="adm-fieldsetHead">
            <h2 className="adm-fieldsetTitle">Audio</h2>
            <span className="adm-fieldsetHint">MP3 atau WAV · maks. 25 MB</span>
          </div>

          {isNew ? (
            <p className="adm-fieldsetHint">Simpan materi terlebih dahulu, lalu unggah audio di halaman edit.</p>
          ) : (
            <>
              {form.audioUrl ? (
                <div style={{ marginBottom: 12 }}>
                  <audio controls src={form.audioUrl} />
                  <div className="adm-fileChip" style={{ marginTop: 12 }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                      <path d="M9 18V5l12-2v13" />
                      <circle cx="6" cy="18" r="3" />
                      <circle cx="18" cy="16" r="3" />
                    </svg>
                    <span className="adm-fileChipName">{form.audioUrl}</span>
                  </div>
                </div>
              ) : (
                <p className="adm-fieldsetHint" style={{ marginBottom: 12 }}>Belum ada audio untuk materi ini.</p>
              )}

              <div className="adm-audioRow">
                <button
                  type="button"
                  className="adm-btn adm-btnGhost"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={audioBusy}
                >
                  {form.audioUrl ? 'Ganti Audio' : 'Unggah Audio'}
                </button>
                {form.audioUrl && (
                  <button type="button" className="adm-btn adm-btnDanger" onClick={handleAudioRemove} disabled={audioBusy}>
                    Hapus Audio
                  </button>
                )}
                {audioBusy && <span className="adm-spinner" aria-hidden="true" />}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".mp3,.wav,audio/mpeg,audio/wav"
                  onChange={handleAudioPick}
                  style={{ display: 'none' }}
                />
              </div>

              {audioMsg && (
                <div className={audioMsg.ok ? 'adm-progress' : 'adm-progress adm-progressError'} style={{ marginTop: 12 }} role="status">
                  <div className="adm-progressRow">
                    <span className={`adm-resultIcon ${audioMsg.ok ? 'adm-resultOk' : 'adm-resultErr'}`} aria-hidden="true">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        {audioMsg.ok ? <polyline points="20 6 9 17 4 12" /> : <><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></>}
                      </svg>
                    </span>
                    <span>{audioMsg.msg}</span>
                  </div>
                </div>
              )}
            </>
          )}
        </section>

        {/* ── Soal ── */}
        <section className="adm-fieldset">
          <div className="adm-fieldsetHead">
            <h2 className="adm-fieldsetTitle">Soal</h2>
            <button type="button" className="adm-btn adm-btnGhost" onClick={() => setForm((f) => ({ ...f, questions: [...f.questions, buatSoal()] }))}>
              + Tambah Soal
            </button>
          </div>

          {form.questions.length === 0 && <p className="adm-fieldsetHint">Belum ada soal.</p>}

          {form.questions.map((q, qi) => (
            <div key={q.id} className="adm-repeat">
              <div className="adm-repeatHead">
                <span className="adm-repeatIndex">Soal {qi + 1}</span>
                <button
                  type="button"
                  className="adm-btn adm-btnDanger"
                  onClick={() => setForm((f) => ({ ...f, questions: f.questions.filter((_, i) => i !== qi) }))}
                >
                  Hapus Soal
                </button>
              </div>

              <div className="adm-repeatBody">
                <Field label="Teks soal">
                  <input className="adm-text" value={q.teks} onChange={(e) => updateQuestion(qi, { teks: e.target.value })} />
                </Field>

                <div>
                  <span className="adm-label" style={{ display: 'block', marginBottom: 8 }}>Pilihan</span>
                  <div className="adm-repeatBody">
                    {q.options.map((opt, oi) => (
                      <div key={opt.label} className="adm-optGrid">
                        <span className="adm-optLabel">{opt.label}</span>
                        <input
                          className="adm-text adm-textXs"
                          value={opt.teks}
                          onChange={(e) => updateOption(qi, oi, e.target.value)}
                          placeholder={`Pilihan ${opt.label}`}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="adm-grid3">
                  <Field label="Kunci">
                    <select
                      className="adm-select"
                      value={q.kunci}
                      onChange={(e) => updateQuestion(qi, { kunci: e.target.value })}
                      style={{ width: '100%', padding: '10px 12px' }}
                    >
                      {q.options.map((o) => <option key={o.label} value={o.label}>{o.label}</option>)}
                    </select>
                  </Field>
                  <Field label="Jawaban (JP)">
                    <input className="adm-text" value={q.jawaban} onChange={(e) => updateQuestion(qi, { jawaban: e.target.value })} />
                  </Field>
                  <Field label="Jawaban (ID)">
                    <input className="adm-text" value={q.jawabanId} onChange={(e) => updateQuestion(qi, { jawabanId: e.target.value })} />
                  </Field>
                </div>
              </div>
            </div>
          ))}
        </section>

        {/* ── Naskah ── */}
        <section className="adm-fieldset">
          <div className="adm-fieldsetHead">
            <h2 className="adm-fieldsetTitle">Naskah</h2>
            <button
              type="button"
              className="adm-btn adm-btnGhost"
              onClick={() => setForm((f) => ({ ...f, naskah: [...f.naskah, { pembicara: '', jp: '', yomi: '', id: '' }] }))}
            >
              + Tambah Baris
            </button>
          </div>

          {form.naskah.length === 0 && <p className="adm-fieldsetHint">Belum ada naskah.</p>}

          {form.naskah.map((line, i) => (
            <div key={i} className="adm-repeat">
              <div className="adm-repeatHead">
                <span className="adm-repeatIndex">Baris {i + 1}</span>
                <button
                  type="button"
                  className="adm-btn adm-btnDanger"
                  onClick={() => setForm((f) => ({ ...f, naskah: f.naskah.filter((_, idx) => idx !== i) }))}
                >
                  Hapus
                </button>
              </div>
              <div className="adm-repeatBody">
                <Field label="Pembicara">
                  <input className="adm-text" value={line.pembicara} onChange={(e) => updateNaskah(i, { pembicara: e.target.value })} />
                </Field>
                <Field label="Kalimat Jepang">
                  <input className="adm-text" value={line.jp} onChange={(e) => updateNaskah(i, { jp: e.target.value })} />
                </Field>
                <div className="adm-grid2">
                  <Field label="Yomi (hiragana)">
                    <input className="adm-text" value={line.yomi ?? ''} onChange={(e) => updateNaskah(i, { yomi: e.target.value })} />
                  </Field>
                  <Field label="Terjemahan Indonesia">
                    <input className="adm-text" value={line.id} onChange={(e) => updateNaskah(i, { id: e.target.value })} />
                  </Field>
                </div>
              </div>
            </div>
          ))}
        </section>

        {/* ── Penjelasan ── */}
        <section className="adm-fieldset">
          <div className="adm-fieldsetHead">
            <h2 className="adm-fieldsetTitle">Penjelasan</h2>
          </div>
          <Field label="Ringkasan pembahasan">
            <textarea
              className="adm-textarea"
              style={{ minHeight: 120 }}
              value={form.penjelasan}
              onChange={(e) => setField('penjelasan', e.target.value)}
              placeholder="Penjelasan isi percakapan dalam bahasa Indonesia."
            />
          </Field>
        </section>

        {/* ── Bunpou ── */}
        <section className="adm-fieldset">
          <div className="adm-fieldsetHead">
            <h2 className="adm-fieldsetTitle">Bunpou</h2>
            <button
              type="button"
              className="adm-btn adm-btnGhost"
              onClick={() => setForm((f) => ({ ...f, bunpou: [...f.bunpou, { pola: '', penjelasan: '', contoh: '', contohId: '' }] }))}
            >
              + Tambah Pola
            </button>
          </div>

          {form.bunpou.length === 0 && <p className="adm-fieldsetHint">Belum ada catatan bunpou.</p>}

          {form.bunpou.map((b, i) => (
            <div key={i} className="adm-repeat">
              <div className="adm-repeatHead">
                <span className="adm-repeatIndex">Pola {i + 1}</span>
                <button
                  type="button"
                  className="adm-btn adm-btnDanger"
                  onClick={() => setForm((f) => ({ ...f, bunpou: f.bunpou.filter((_, idx) => idx !== i) }))}
                >
                  Hapus
                </button>
              </div>
              <div className="adm-repeatBody">
                <Field label="Pola">
                  <input className="adm-text" value={b.pola} onChange={(e) => updateBunpou(i, { pola: e.target.value })} />
                </Field>
                <Field label="Penjelasan">
                  <textarea className="adm-textarea" value={b.penjelasan} onChange={(e) => updateBunpou(i, { penjelasan: e.target.value })} />
                </Field>
                <div className="adm-grid2">
                  <Field label="Contoh (JP)">
                    <input className="adm-text" value={b.contoh} onChange={(e) => updateBunpou(i, { contoh: e.target.value })} />
                  </Field>
                  <Field label="Contoh (ID)">
                    <input className="adm-text" value={b.contohId} onChange={(e) => updateBunpou(i, { contohId: e.target.value })} />
                  </Field>
                </div>
              </div>
            </div>
          ))}
        </section>

        {/* ── Kotoba ── */}
        <section className="adm-fieldset">
          <div className="adm-fieldsetHead">
            <h2 className="adm-fieldsetTitle">Kotoba</h2>
            <button
              type="button"
              className="adm-btn adm-btnGhost"
              onClick={() => setForm((f) => ({ ...f, kotoba: [...f.kotoba, { jp: '', baca: '', arti: '', contoh: '' }] }))}
            >
              + Tambah Kosakata
            </button>
          </div>

          {form.kotoba.length === 0 && <p className="adm-fieldsetHint">Belum ada kosakata.</p>}

          {form.kotoba.map((k, i) => (
            <div key={i} className="adm-repeat">
              <div className="adm-repeatHead">
                <span className="adm-repeatIndex">Kosakata {i + 1}</span>
                <button
                  type="button"
                  className="adm-btn adm-btnDanger"
                  onClick={() => setForm((f) => ({ ...f, kotoba: f.kotoba.filter((_, idx) => idx !== i) }))}
                >
                  Hapus
                </button>
              </div>
              <div className="adm-repeatBody">
                <div className="adm-grid3">
                  <Field label="Kata (JP)">
                    <input className="adm-text" value={k.jp} onChange={(e) => updateKotoba(i, { jp: e.target.value })} />
                  </Field>
                  <Field label="Baca">
                    <input className="adm-text" value={k.baca} onChange={(e) => updateKotoba(i, { baca: e.target.value })} />
                  </Field>
                  <Field label="Arti">
                    <input className="adm-text" value={k.arti} onChange={(e) => updateKotoba(i, { arti: e.target.value })} />
                  </Field>
                </div>
                <Field label="Contoh pemakaian">
                  <input className="adm-text" value={k.contoh ?? ''} onChange={(e) => updateKotoba(i, { contoh: e.target.value })} />
                </Field>
              </div>
            </div>
          ))}
        </section>

        {/* ── Footer actions ── */}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', paddingTop: 4 }}>
          <Link href="/admin/materi" className="adm-btn adm-btnGhost">Batal</Link>
          <button type="button" className="adm-btn adm-btnPrimary" onClick={handleSave} disabled={saving}>
            {saving ? 'Menyimpan…' : 'Simpan'}
          </button>
        </div>
      </div>

      <ConfirmDialog
        isOpen={deleteOpen}
        title="Hapus Materi?"
        description={
          <>
            Materi <strong style={{ color: 'var(--ink)' }}>{form.judul}</strong> akan dihapus permanen
            beserta audio dan seluruh isinya.
          </>
        }
        confirmLabel="Hapus Materi"
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteOpen(false)}
      />
    </div>
  );
}
