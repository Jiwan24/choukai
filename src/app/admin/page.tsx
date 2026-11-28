import Link from 'next/link';
import { readMateri } from '@/lib/store';
import { seedMateri } from '@/lib/seed';

export const dynamic = 'force-dynamic';

function StatIcon({ kind }: { kind: 'book' | 'audio' | 'warn' | 'draft' }) {
  if (kind === 'book') {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
      </svg>
    );
  }
  if (kind === 'audio') {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 18V5l12-2v13" />
        <circle cx="6" cy="18" r="3" />
        <circle cx="18" cy="16" r="3" />
      </svg>
    );
  }
  if (kind === 'draft') {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z" />
      </svg>
    );
  }
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}

export default async function AdminDashboardPage() {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Selamat pagi' : hour < 18 ? 'Selamat siang' : 'Selamat malam';

  let items = await readMateri();
  if (items.length === 0) items = seedMateri;

  const total = items.length;
  const withAudio = items.filter((m) => m.audioUrl !== null).length;
  const missingAudio = total - withAudio;
  const drafts = items.filter((m) => m.draft).length;

  const STAT_CARDS = [
    { label: 'Total Materi', value: total, description: 'Materi terdaftar', tone: 'adm-iSky', kind: 'book' as const },
    { label: 'Total Audio', value: withAudio, description: 'Materi punya audio', tone: 'adm-iOk', kind: 'audio' as const },
    { label: 'Belum Ada Audio', value: missingAudio, description: 'Perlu unggah audio', tone: 'adm-iWarn', kind: 'warn' as const },
    { label: 'Draf', value: drafts, description: 'Belum diterbitkan', tone: 'adm-iSakura', kind: 'draft' as const },
  ];

  return (
    <div>
      <header className="adm-pageHead">
        <h1 className="adm-title">{greeting}!</h1>
        <p className="adm-sub">
          Kelola konten Choukai Time di sini. Dari halaman ini Anda dapat mengatur materi dan audio pembelajaran.
        </p>
      </header>

      <div className="adm-statGrid">
        {STAT_CARDS.map((card) => (
          <div key={card.label} className="adm-stat">
            <div className={`adm-statIcon ${card.tone}`}>
              <StatIcon kind={card.kind} />
            </div>
            <div>
              <div className="adm-statValue">{card.value}</div>
              <div className="adm-statLabel">{card.label}</div>
              <div className="adm-statDesc">{card.description}</div>
            </div>
          </div>
        ))}
      </div>

      <section className="adm-card" style={{ marginBottom: 20 }}>
        <h2 className="adm-sectionLabel">Aksi Cepat</h2>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link href="/admin/materi/new" className="adm-btn adm-btnPrimary">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Tambah Materi
          </Link>
          <Link href="/admin/materi" className="adm-btn adm-btnGhost">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
            </svg>
            Manajemen Materi
          </Link>
        </div>
      </section>

      <div className="adm-note">
        <div className="adm-noteLabel">Tips</div>
        <p className="adm-noteBody">
          Buka <strong>Manajemen Materi</strong> untuk mengelola soal, naskah, bunpou, dan kotoba.
          Audio MP3/WAV dapat diunggah langsung dari halaman edit materi (maksimal 25 MB).
        </p>
      </div>
    </div>
  );
}
