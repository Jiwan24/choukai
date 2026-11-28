'use client';

import { useRef, useState, useCallback, useEffect } from 'react';
import styles from './AudioPlayer.module.css';

interface Props {
  audioUrl: string | null;
  materiJudul: string;
}

const SPEEDS = [0.75, 1, 1.25, 1.5];

function formatTime(s: number) {
  if (!isFinite(s)) return '0:00';
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, '0')}`;
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M8 5.5v13a1 1 0 0 0 1.53.85l10-6.5a1 1 0 0 0 0-1.7l-10-6.5A1 1 0 0 0 8 5.5Z" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <rect x="6" y="5" width="4" height="14" rx="1" />
      <rect x="14" y="5" width="4" height="14" rx="1" />
    </svg>
  );
}

function ReplayIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 12a9 9 0 1 0 3-6.7" />
      <path d="M3 4v5h5" />
    </svg>
  );
}

function SpeakerIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 5 6 9H3v6h3l5 4V5Z" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7" />
      <path d="M18.5 5.5a9 9 0 0 1 0 13" />
    </svg>
  );
}

const BARS = [26, 40, 58, 76, 52, 90, 68, 44, 60, 84, 96, 70, 48, 36, 56, 78, 88, 62, 40, 54, 72, 46, 30, 20];

export default function AudioPlayer({ audioUrl, materiJudul }: Props) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [speed, setSpeed] = useState(1);

  useEffect(() => {
    const a = audioRef.current;
    if (a) {
      a.volume = volume;
      a.playbackRate = speed;
    }
    // run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onTimeUpdate = useCallback(() => {
    const a = audioRef.current;
    if (!a) return;
    setCurrentTime(a.currentTime);
    setProgress(a.duration ? (a.currentTime / a.duration) * 100 : 0);
  }, []);

  const onLoadedMetadata = useCallback(() => {
    const a = audioRef.current;
    if (!a) return;
    setDuration(a.duration);
  }, []);

  const onEnded = useCallback(() => setPlaying(false), []);

  const togglePlay = useCallback(() => {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) {
      void a.play();
      setPlaying(true);
    } else {
      a.pause();
      setPlaying(false);
    }
  }, []);

  const handleSeek = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const a = audioRef.current;
    if (!a || !a.duration) return;
    const val = Number(e.target.value);
    a.currentTime = (val / 100) * a.duration;
    setProgress(val);
  }, []);

  const handleReplay = useCallback(() => {
    const a = audioRef.current;
    if (!a) return;
    a.currentTime = 0;
    void a.play();
    setPlaying(true);
  }, []);

  const handleVolumeChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    setVolume(val);
    if (audioRef.current) audioRef.current.volume = val;
  }, []);

  const handleSpeed = useCallback((s: number) => {
    setSpeed(s);
    if (audioRef.current) audioRef.current.playbackRate = s;
  }, []);

  if (!audioUrl) {
    return (
      <div className={styles.emptyState}>
        <div className={styles.emptyIcon} aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 18V5l12-2v13" />
            <circle cx="6" cy="18" r="3" />
            <circle cx="18" cy="16" r="3" />
          </svg>
        </div>
        <div>
          <div className={styles.emptyTitle}>Audio belum tersedia</div>
          <p className={styles.emptyDesc}>
            Berkas audio untuk materi ini belum diunggah. Pembahasan dan naskah tetap
            bisa dibuka di bawah, atau pilih materi lain yang sudah memiliki audio.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.player}>
      <audio
        ref={audioRef}
        src={audioUrl}
        onTimeUpdate={onTimeUpdate}
        onLoadedMetadata={onLoadedMetadata}
        onEnded={onEnded}
        preload="metadata"
      />

      <div className={styles.top}>
        <div className={styles.heading}>
          <div className={styles.title}>{materiJudul}</div>
          <div className={styles.sub}>Audio percakapan</div>
        </div>
        <span className={styles.status}>
          <span className={`${styles.dot} ${playing ? styles.dotLive : ''}`} aria-hidden="true" />
          {playing ? 'Memutar' : 'Siap diputar'}
        </span>
      </div>

      <div className={styles.waveform} aria-hidden="true">
        {BARS.map((h, i) => (
          <span
            key={i}
            className={`${styles.waveBar} ${playing ? styles.waveBarActive : ''}`}
            style={{
              height: `${h}%`,
              animation: playing
                ? `waveBar ${0.55 + (i % 4) * 0.14}s ease-in-out ${i * 0.05}s infinite alternate`
                : 'none',
            }}
          />
        ))}
      </div>

      <div className={styles.progressRow}>
        <span className={styles.time}>{formatTime(currentTime)}</span>
        <div className={styles.progressTrack}>
          <div className={styles.progressFill} style={{ width: `${progress}%` }} />
          <input
            type="range"
            min={0}
            max={100}
            step={0.1}
            value={progress}
            onChange={handleSeek}
            className={styles.progressInput}
            aria-label="Geser posisi audio"
          />
        </div>
        <span className={styles.time}>{formatTime(duration)}</span>
      </div>

      <div className={styles.controls}>
        <div className={styles.transport}>
          <button className={styles.replayBtn} onClick={handleReplay} aria-label="Putar ulang dari awal">
            <ReplayIcon />
            <span>Ulangi</span>
          </button>
          <button className={styles.playBtn} onClick={togglePlay} aria-label={playing ? 'Jeda audio' : 'Putar audio'}>
            {playing ? <PauseIcon /> : <PlayIcon />}
            <span>{playing ? 'Jeda' : 'Putar'}</span>
          </button>
        </div>

        <div className={styles.settings}>
          <label className={styles.volumeRow}>
            <SpeakerIcon />
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={volume}
              onChange={handleVolumeChange}
              className={styles.volumeSlider}
              aria-label="Volume"
            />
          </label>

          <div className={styles.speed} role="group" aria-label="Kecepatan putar">
            {SPEEDS.map((s) => (
              <button
                key={s}
                className={`${styles.speedBtn} ${speed === s ? styles.speedBtnActive : ''}`}
                onClick={() => handleSpeed(s)}
                aria-pressed={speed === s}
                aria-label={`Kecepatan ${s} kali`}
              >
                {s}×
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
