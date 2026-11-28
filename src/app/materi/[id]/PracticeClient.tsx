'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Navbar from '../../../components/Navbar';
import Footer from '../../../components/Footer';
import AudioPlayer from '../../../components/AudioPlayer';
import type { Materi } from '../../../lib/types';
import { coverFor } from '../../../lib/covers';
import { clearProgress, readProgress, saveProgress } from '../../../lib/progress';
import styles from './page.module.css';

type TabKey = 'kunci' | 'naskah' | 'penjelasan' | 'bunpou' | 'kotoba';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'kunci',      label: 'Kunci jawaban' },
  { key: 'naskah',     label: 'Naskah' },
  { key: 'penjelasan', label: 'Penjelasan' },
  { key: 'bunpou',     label: '文法 Bunpou' },
  { key: 'kotoba',     label: '言葉 Kotoba' },
];

function speakerClass(index: number) {
  return index % 2 === 0 ? styles.speakerA : styles.speakerB;
}

export default function PracticeClient({ materi, babLabel }: { materi: Materi; babLabel: string }) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showExplanation, setShowExplanation] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>('kunci');
  const [restored, setRestored] = useState(false);

  const total = materi.questions.length;
  const answeredCount = materi.questions.filter((q) => answers[q.id]).length;
  const correctCount = materi.questions.filter((q) => answers[q.id] === q.kunci).length;
  const hasQuestions = total > 0;

  // Pulihkan jawaban yang tersimpan saat halaman dibuka kembali.
  useEffect(() => {
    const saved = readProgress(materi.id);
    if (saved && Object.keys(saved.answers ?? {}).length > 0) {
      setAnswers(saved.answers);
      setRestored(true);
    }
  }, [materi.id]);

  // Simpan progres setiap kali jawaban berubah.
  useEffect(() => {
    if (total === 0 || answeredCount === 0) return;
    saveProgress(materi.id, { answers, correct: correctCount, total });
  }, [answers, correctCount, total, answeredCount, materi.id]);

  const selectAnswer = useCallback((qId: string, label: string) => {
    setAnswers((prev) => ({ ...prev, [qId]: label }));
  }, []);

  const handleReveal = useCallback(() => {
    setShowExplanation(true);
    if (total > 0) {
      saveProgress(materi.id, { answers, correct: correctCount, total });
    }
    setTimeout(() => {
      document.getElementById('explanation-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  }, [answers, correctCount, total, materi.id]);

  const handleReset = useCallback(() => {
    clearProgress(materi.id);
    setAnswers({});
    setShowExplanation(false);
    setRestored(false);
    setActiveTab('kunci');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [materi.id]);

  return (
    <div className={styles.page}>
      <Navbar />

      <main className={styles.container}>
        <Link href="/materi" className={styles.back}>
          Kembali ke daftar materi
        </Link>

        <figure className={styles.cover}>
          <Image
            src={coverFor(materi)}
            alt=""
            fill
            sizes="(max-width: 820px) 100vw, 820px"
            style={{ objectFit: 'cover' }}
            priority
          />
        </figure>

        <header className={styles.header}>
          <span className={styles.babBadge}>{babLabel}</span>
          <h1 className={styles.title}>{materi.judul}</h1>
          <p className={styles.konteks}>{materi.konteks || materi.deskripsi}</p>
        </header>

        <section className={styles.block}>
          <h2 className={styles.sectionLabel}>Audio percakapan</h2>
          <AudioPlayer audioUrl={materi.audioUrl} materiJudul={materi.judul} />
        </section>

        <div className={styles.instruction}>
          <p className={styles.instrJp}>よく きいて、こたえを えらんでください。</p>
          <p className={styles.instrId}>Dengarkan dengan baik, lalu pilih jawaban yang benar.</p>
        </div>

        {restored && !showExplanation && (
          <p className={styles.restoredNote}>
            Melanjutkan latihan sebelumnya — jawabanmu sudah dipulihkan.
          </p>
        )}

        <section className={styles.block}>
          <h2 className={styles.sectionLabel}>Pertanyaan</h2>
          {hasQuestions && (
            <p className={styles.progressLine}>
              {answeredCount} dari {total} soal dijawab
            </p>
          )}

          {hasQuestions ? (
            materi.questions.map((q, qi) => (
              <div key={q.id} className={styles.questionCard}>
                <div className={styles.questionNum}>Soal {qi + 1}</div>
                <div className={styles.questionText} id={`q-${q.id}`}>{q.teks}</div>
                <div
                  className={styles.options}
                  role="radiogroup"
                  aria-labelledby={`q-${q.id}`}
                >
                  {q.options.map((opt) => {
                    const selected = answers[q.id] === opt.label;
                    const isCorrect = opt.label === q.kunci;
                    let stateClass = '';
                    if (showExplanation) {
                      if (isCorrect) stateClass = styles.optionCorrect;
                      else if (selected) stateClass = styles.optionWrong;
                    } else if (selected) {
                      stateClass = styles.optionSelected;
                    }
                    return (
                      <button
                        type="button"
                        key={opt.label}
                        className={`${styles.option} ${stateClass}`}
                        onClick={() => selectAnswer(q.id, opt.label)}
                        role="radio"
                        aria-checked={selected}
                      >
                        <span className={styles.optionLabel}>{opt.label}</span>
                        <span className={styles.optionText}>{opt.teks}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          ) : (
            <div className={styles.emptyQuestions}>
              <div className={styles.emptyQTitle}>Soal belum tersedia</div>
              <p className={styles.emptyQDesc}>
                Dengarkan audio dan nikmati percakapannya. Pembahasan tetap bisa dibuka di bawah.
              </p>
            </div>
          )}
        </section>

        {!showExplanation && (
          <div className={styles.ctaRow}>
            <button className={styles.ctaBtn} onClick={handleReveal}>
              こたえと かいせつ
            </button>
          </div>
        )}

        {showExplanation && (
          <section className={styles.explanation} id="explanation-section">
            <h2 className={styles.expTitle}>こたえと かいせつ</h2>

            {hasQuestions && (
              <div className={styles.scoreRow}>
                <div className={styles.scoreCard}>
                  <span className={styles.scoreValue}>{correctCount}</span>
                  <span className={styles.scoreTotal}>/ {total}</span>
                  <span className={styles.scoreLabel}>jawaban benar</span>
                </div>
                <button type="button" className={styles.resetBtn} onClick={handleReset}>
                  Ulangi latihan
                </button>
              </div>
            )}

            <div className={styles.tabs} role="tablist">
              {TABS.map((t) => (
                <button
                  key={t.key}
                  role="tab"
                  aria-selected={activeTab === t.key}
                  className={`${styles.tab} ${activeTab === t.key ? styles.tabActive : ''}`}
                  onClick={() => setActiveTab(t.key)}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {activeTab === 'kunci' && (
              <div>
                {hasQuestions ? (
                  materi.questions.map((q, qi) => (
                    <div key={q.id} className={styles.answerCard}>
                      <span className={styles.answerNum}>{qi + 1}</span>
                      <div>
                        <div className={styles.answerJp}>{q.jawaban}</div>
                        <div className={styles.answerTl}>{q.jawabanId}</div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className={styles.emptyTab}>Belum ada soal untuk materi ini.</div>
                )}
              </div>
            )}

            {activeTab === 'naskah' && (
              <div>
                {materi.naskah.length > 0 ? (
                  materi.naskah.map((line, i) => (
                    <div key={i} className={styles.transcriptLine}>
                      <span className={`${styles.speakerBadge} ${speakerClass(i)}`}>
                        {line.pembicara}
                      </span>
                      <div>
                        <div className={styles.lineJp}>{line.jp}</div>
                        {line.yomi && <div className={styles.lineYomi}>{line.yomi}</div>}
                        <div className={styles.lineId}>{line.id}</div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className={styles.emptyTab}>Naskah belum tersedia untuk materi ini.</div>
                )}
              </div>
            )}

            {activeTab === 'penjelasan' && (
              <div>
                {materi.penjelasan ? (
                  <p className={styles.penjelasanCard}>{materi.penjelasan}</p>
                ) : (
                  <div className={styles.emptyTab}>Penjelasan belum tersedia untuk materi ini.</div>
                )}
              </div>
            )}

            {activeTab === 'bunpou' && (
              <div>
                {materi.bunpou.length > 0 ? (
                  materi.bunpou.map((b, i) => (
                    <div key={i} className={styles.bunpouCard}>
                      <div className={styles.bunpouPola}>{b.pola}</div>
                      <p className={styles.bunpouPenjelasan}>{b.penjelasan}</p>
                      <div className={styles.bunpouContoh}>
                        <div className={styles.bunpouContohJp}>{b.contoh}</div>
                        <div className={styles.bunpouContohId}>{b.contohId}</div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className={styles.emptyTab}>Catatan bunpou belum tersedia untuk materi ini.</div>
                )}
              </div>
            )}

            {activeTab === 'kotoba' && (
              <div>
                {materi.kotoba.length > 0 ? (
                  <div className={styles.kotobaGrid}>
                    {materi.kotoba.map((k, i) => (
                      <div key={i} className={styles.kotobaCard}>
                        <div className={styles.kotobaJp}>{k.jp}</div>
                        <div className={styles.kotobaBaca}>{k.baca}</div>
                        <div className={styles.kotobaArti}>{k.arti}</div>
                        {k.contoh && <div className={styles.kotobaContoh}>{k.contoh}</div>}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className={styles.emptyTab}>Daftar kotoba belum tersedia untuk materi ini.</div>
                )}
              </div>
            )}
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
