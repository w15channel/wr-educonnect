import React, { useState } from 'react';
import { Gift, Share2, X } from 'lucide-react';
import ShareButtons from '@/components/share/ShareButtons';
import { absoluteUrl, OFFER_SHARE_TEXT, SITE_SHARE_TEXT } from '@/lib/shareLinks';

const G = '#d4b96a';

export default function ShareBalloons() {
  const [open, setOpen] = useState(null);
  const siteUrl = absoluteUrl('/');
  const offerUrl = absoluteUrl('/assinatura');

  const isOffer = open === 'ofertas';

  return (
    <div className="fixed bottom-24 right-6 z-[179] flex flex-col items-end gap-3 print:hidden">
      {open && (
        <div className="w-[268px] border p-4 shadow-2xl" style={{ background: '#101014', borderColor: `${G}28` }}>
          <div className="mb-3 flex items-start justify-between gap-2">
            <p className="text-[9.5px] font-light uppercase tracking-[0.2em]" style={{ color: G }}>
              {isOffer ? 'Compartilhar ofertas' : 'Compartilhar o site'}
            </p>
            <button type="button" onClick={() => setOpen(null)} aria-label="Fechar" className="text-white/30 transition-colors hover:text-white/70">
              <X size={14} />
            </button>
          </div>
          <ShareButtons url={isOffer ? offerUrl : siteUrl} text={isOffer ? OFFER_SHARE_TEXT : SITE_SHARE_TEXT} compact />
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen(isOffer ? null : 'ofertas')}
        aria-label="Compartilhar ofertas"
        title="Compartilhar ofertas"
        className="flex h-11 w-11 items-center justify-center rounded-full border shadow-xl transition-transform hover:scale-105"
        style={{ background: '#101014', borderColor: `${G}45`, color: G }}
      >
        <Gift size={17} />
      </button>

      <button
        type="button"
        onClick={() => setOpen(open === 'site' ? null : 'site')}
        aria-label="Compartilhar o site"
        title="Compartilhar o site"
        className="flex h-11 w-11 items-center justify-center rounded-full border shadow-xl transition-transform hover:scale-105"
        style={{ background: '#101014', borderColor: `${G}45`, color: G }}
      >
        <Share2 size={17} />
      </button>
    </div>
  );
}