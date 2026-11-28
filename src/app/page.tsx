import Link from 'next/link';
import Image from 'next/image';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { readMateri } from '@/lib/store';
import { seedMateri } from '@/lib/seed';
import { coverFor } from '@/lib/covers';
import styles from './page.module.css';

export const dynamic = 'force-dynamic';

const STEPS = [
  { k: 'きく', title: 'Dengarkan', desc: 'Putar audio percakapan.' },
  { k: 'こたえる', title: 'Jawab', desc: 'Pilih jawaban A, B, C, atau D.' },
  { k: 'もういちど', title: 'Ulangi', desc: 'Putar ulang sesering yang kamu mau.' },
  { k: 'まなぶ', title: 'Pelajari', desc: 'Buka naskah, bunpou, dan kotoba.' },
];

// A static sound strip — the subject of the site made visible.
const WAVE = [10, 16, 26, 40, 30, 52, 68, 46, 74, 88, 60, 42, 56, 80, 92, 66, 48, 34, 50, 64, 78, 54, 36, 22, 14];

export default async function HomePage() {
  let items = await readMateri();
  if (items.length === 0) items = seedMateri;

  // Hanya materi terbit (bukan draf) yang tampil untuk publik.
  const list = items.filter((m) => !m.draft).sort((a, b) => a.bab - b.bab);
  const babList = [...new Set(list.map((m) => m.bab))].sort((a, b) => a - b);

  return (
    <div className={styles.page}>
      <Navbar />

      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <h1 className={styles.heroTitle}>Choukai Time!</h1>
          <p className={styles.heroJp}>ちょうかいタイム</p>

          <div className={styles.wave} aria-hidden="true">
            {WAVE.map((h, i) => (
              <span key={i} className={styles.waveBar} style={{ height: `${h}%` }} />
            ))}
          </div>

          <p className={styles.heroLead}>
            Latihan mendengarkan bahasa Jepang untuk pemula. Dengarkan percakapan
            sehari-hari, jawab soal pilihan ganda, lalu pelajari naskah, tata bahasa,
            dan kosakatanya — tanpa tekanan dan tanpa skor.
          </p>

          <div className={styles.heroActions}>
            <Link href="/materi" className={styles.primaryBtn}>はじめる</Link>
            <span className={styles.heroNote}>
              {list.length} materi{babList.length > 0 ? ` dari Bab ${babList.join(', ')}` : ''}
            </span>
          </div>
        </div>

        <figure className={styles.heroFigure}>
          <Image
            src="/choukai-hero.png"
            alt="Ilustrasi seorang pelajar mendengarkan audio bahasa Jepang dengan headphone"
            width={1536}
            height={1024}
            priority
            className={styles.heroImage}
          />
        </figure>
      </section>

      <section className={styles.steps} aria-label="Alur latihan">
        <ol className={styles.stepsList}>
          {STEPS.map((s, i) => (
            <li key={s.title} className={styles.step}>
              <span className={styles.stepNum}>{String(i + 1).padStart(2, '0')}</span>
              <span className={styles.stepK}>{s.k}</span>
              <span className={styles.stepTitle}>{s.title}</span>
              <span className={styles.stepDesc}>{s.desc}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className={styles.materi}>
        <div className={styles.sectionHead}>
          <h2 className={styles.sectionTitle}>{list.length} materi latihan</h2>
          <Link href="/materi" className={styles.seeAll}>Lihat semua materi</Link>
        </div>

        <div className={styles.materiGrid}>
          {list.length === 0 ? (
            <p className={styles.heroLead}>
              Belum ada materi yang diterbitkan. Silakan kembali lagi nanti.
            </p>
          ) : (
            list.map((m) => (
              <Link key={m.id} href={`/materi/${m.id}`} className={styles.card}>
                <div className={styles.cardImage}>
                  <Image
                    src={coverFor(m)}
                    alt={m.judul}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    style={{ objectFit: 'cover' }}
                  />
                  <span className={styles.cardChapter}>第{m.bab}課</span>
                </div>
                <div className={styles.cardBody}>
                  <span className={styles.cardTitle}>{m.judul}</span>
                  <span className={styles.cardDesc}>{m.deskripsi || m.konteks}</span>
                </div>
              </Link>
            ))
          )}
        </div>
      </section>

      <section className={styles.quote}>
        <p className={styles.quoteJp}>よく きいて、こたえを えらびましょう。</p>
        <p className={styles.quoteId}>Dengarkan dengan baik, lalu pilih jawaban yang benar.</p>
      </section>

      <Footer />
    </div>
  );
}
