'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import styles from './Navbar.module.css';

export default function Navbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  return (
    <header className={styles.navbar}>
      <div className={styles.inner}>
        <Link href="/" className={styles.logo} aria-label="Choukai Time! beranda">
          <span className={styles.logoMark} aria-hidden="true">聴</span>
          <span className={styles.logoText}>
            <span className={styles.logoTitle}>Choukai Time!</span>
            <span className={styles.logoSub}>ちょうかいタイム</span>
          </span>
        </Link>

        <nav className={styles.nav} aria-label="Navigasi utama">
          <Link href="/" className={`${styles.navLink} ${isActive('/') ? styles.navLinkActive : ''}`}>
            Beranda
          </Link>
          <Link href="/materi" className={`${styles.navLink} ${isActive('/materi') ? styles.navLinkActive : ''}`}>
            Materi
          </Link>
        </nav>

        <button
          className={styles.hamburger}
          aria-label="Buka menu navigasi"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
        >
          <span className={styles.hamburgerBar} />
          <span className={styles.hamburgerBar} />
          <span className={styles.hamburgerBar} />
        </button>
      </div>

      {menuOpen && (
        <div className={styles.mobileMenu}>
          <Link href="/" className={`${styles.mobileLink} ${isActive('/') ? styles.mobileLinkActive : ''}`} onClick={() => setMenuOpen(false)}>Beranda</Link>
          <Link href="/materi" className={`${styles.mobileLink} ${isActive('/materi') ? styles.mobileLinkActive : ''}`} onClick={() => setMenuOpen(false)}>Materi Pembelajaran</Link>
        </div>
      )}
    </header>
  );
}
