'use client';

import React, { useEffect } from 'react';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  description: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmDialog({
  isOpen,
  title,
  description,
  confirmLabel = 'Hapus',
  cancelLabel = 'Batal',
  busy = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) onCancel();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isOpen, busy, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      className="adm-modalOverlay"
      style={{ animation: 'fadeIn 0.18s ease' }}
      onClick={(e) => { if (e.target === e.currentTarget && !busy) onCancel(); }}
    >
      <div
        className="adm-modal"
        style={{ maxWidth: 400, padding: '28px 24px', textAlign: 'center', animation: 'slideUp 0.2s ease' }}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="adm-confirm-title"
      >
        <div
          style={{
            width: 52,
            height: 52,
            borderRadius: '50%',
            background: '#FDF0F0',
            border: '1px solid #E7BDBD',
            color: 'var(--err)',
            display: 'grid',
            placeItems: 'center',
            margin: '0 auto 16px',
          }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
        </div>

        <h2 id="adm-confirm-title" className="adm-modalTitle" style={{ marginBottom: 8 }}>
          {title}
        </h2>
        <div style={{ fontSize: 14, color: 'var(--ink-soft)', lineHeight: 1.6, marginBottom: 24 }}>
          {description}
        </div>

        <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
          <button type="button" className="adm-btn adm-btnGhost" onClick={onCancel} disabled={busy} style={{ minWidth: 90 }}>
            {cancelLabel}
          </button>
          <button type="button" className="adm-btn adm-btnDangerSolid" onClick={onConfirm} disabled={busy} style={{ minWidth: 120 }}>
            {busy ? 'Memproses…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
