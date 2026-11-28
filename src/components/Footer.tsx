import Link from 'next/link';
import styles from './Footer.module.css';

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.grid}>
          <div className={styles.brandCol}>
            <div className={styles.brand}>
              <span className={styles.mark} aria-hidden="true">聴</span>
              <div>
                <div className={styles.brandTitle}>Choukai Time!</div>
                <div className={styles.brandSub}>ちょうかいタイム</div>
              </div>
            </div>
            <p className={styles.desc}>
              Latihan mendengarkan bahasa Jepang untuk pemula. Dengarkan percakapan,
              pahami isinya, lalu pelajari kosakata dan tata bahasanya.
            </p>
          </div>

          <div>
            <div className={styles.colTitle}>Halaman</div>
            <div className={styles.links}>
              <Link href="/" className={styles.link}>Beranda</Link>
              <Link href="/materi" className={styles.link}>Materi Pembelajaran</Link>
            </div>
          </div>

          <div>
            <div className={styles.colTitle}>Tentang</div>
            <p className={styles.desc}>
              Dibuat untuk mendukung belajar mandiri melalui percakapan sehari-hari
              dari Bab 3, 5, dan 7.
            </p>
          </div>
        </div>

        <div className={styles.bottom}>
          <span>© {year} Choukai Time!</span>
          <span className={styles.bottomJp}>ちょうかいタイム</span>
        </div>
      </div>
    </footer>
  );
}
