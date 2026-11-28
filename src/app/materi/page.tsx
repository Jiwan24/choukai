import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { readMateri } from '@/lib/store';
import { seedMateri } from '@/lib/seed';
import { coverFor } from '@/lib/covers';
import MateriList, { type MateriCardData } from './MateriList';
import styles from './page.module.css';

export const dynamic = 'force-dynamic';

export default async function MateriPage() {
  let items = await readMateri();
  if (items.length === 0) items = seedMateri;

  // Hanya materi terbit (bukan draf) yang tampil untuk publik.
  const published = items.filter((m) => !m.draft).sort((a, b) => a.bab - b.bab);

  const cards: MateriCardData[] = published.map((m) => {
    const searchText = [
      m.judul,
      m.deskripsi,
      m.konteks,
      ...m.kotoba.map((k) => `${k.jp} ${k.baca} ${k.arti}`),
      ...m.bunpou.map((b) => b.pola),
    ]
      .join(' ')
      .toLowerCase();

    return {
      id: m.id,
      bab: m.bab,
      judul: m.judul,
      deskripsi: m.deskripsi,
      konteks: m.konteks,
      coverUrl: coverFor(m),
      searchText,
    };
  });

  return (
    <div className={styles.page}>
      <Navbar />

      <div className={styles.wrap}>
        <header className={styles.header}>
          <h1 className={styles.headerTitle}>Daftar Materi</h1>
          <p className={styles.headerSub}>
            {cards.length} percakapan pilihan. Pilih satu untuk mulai berlatih.
          </p>
        </header>

        <MateriList items={cards} />
      </div>

      <Footer />
    </div>
  );
}
