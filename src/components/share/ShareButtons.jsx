import React, { useState } from 'react';
import { Check, Copy, MessageCircle, Share2 } from 'lucide-react';
import { buildShareTargets } from '@/lib/shareLinks';

const G = '#d4b96a';

export default function ShareButtons({ url, text, compact = false }) {
  const [copied, setCopied] = useState(false);
  const targets = buildShareTargets(url, text);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${text} ${url}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // navegador sem permissão de área de transferência
    }
  };

  const nativeShare = async () => {
    if (!navigator.share) return;
    try {
      await navigator.share({ title: 'WR-EDU', text, url });
    } catch {
      // compartilhamento cancelado
    }
  };

  const base = 'inline-flex items-center justify-center gap-2 border text-[10px] font-light uppercase tracking-[0.16em] transition-colors';
  const size = compact ? 'px-2.5 py-2' : 'px-4 py-3';

  return (
    <div className={compact ? 'grid grid-cols-2 gap-2' : 'flex flex-wrap gap-2'}>
      <a href={targets.whatsapp} target="_blank" rel="noopener noreferrer" className={`${base} ${size}`} style={{ borderColor: `${G}30`, color: G }}>
        <MessageCircle size={12} /> WhatsApp
      </a>
      <a href={targets.facebook} target="_blank" rel="noopener noreferrer" className={`${base} ${size}`} style={{ borderColor: `${G}18`, color: 'rgba(255,255,255,0.55)' }}>
        Facebook
      </a>
      <a href={targets.telegram} target="_blank" rel="noopener noreferrer" className={`${base} ${size}`} style={{ borderColor: `${G}18`, color: 'rgba(255,255,255,0.55)' }}>
        Telegram
      </a>
      <a href={targets.x} target="_blank" rel="noopener noreferrer" className={`${base} ${size}`} style={{ borderColor: `${G}18`, color: 'rgba(255,255,255,0.55)' }}>
        X
      </a>
      <button type="button" onClick={copyLink} className={`${base} ${size}`} style={{ borderColor: `${G}18`, color: 'rgba(255,255,255,0.55)' }}>
        {copied ? <Check size={12} style={{ color: G }} /> : <Copy size={12} />} {copied ? 'Copiado' : 'Copiar'}
      </button>
      {!compact && typeof navigator !== 'undefined' && navigator.share && (
        <button type="button" onClick={nativeShare} className={`${base} ${size}`} style={{ borderColor: `${G}18`, color: 'rgba(255,255,255,0.55)' }}>
          <Share2 size={12} /> Mais
        </button>
      )}
    </div>
  );
}