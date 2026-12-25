import React, { useState } from 'react';
import { hasValidConsent, persistConsent } from '../constants/consent';

const ConsentGate: React.FC = () => {
  const [open, setOpen] = useState(() => (typeof window !== 'undefined' ? !hasValidConsent() : true));

  if (!open) return null;

  const accept = () => {
    persistConsent();
    setOpen(false);
  };

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-[60] flex justify-center px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1 pointer-events-none md:justify-end md:px-5"
      aria-live="polite"
    >
      <aside
        role="complementary"
        aria-label="Informações de privacidade e termos"
        className="consent-enter pointer-events-auto w-full max-w-[min(100%,17.5rem)] rounded-xl border border-line bg-paper px-3 py-2.5 shadow-panel sm:max-w-xs"
      >
        <p className="text-[10px] leading-snug text-ink-muted sm:text-[11px] mb-0">
          Ao navegar, você concorda com o uso de dados conforme nossos{' '}
          <a
            href="/termos/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-brand underline decoration-brand/40 underline-offset-2 hover:text-brand-soft"
          >
            Termos
          </a>
          {' e '}
          <a
            href="/privacidade/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-brand underline decoration-brand/40 underline-offset-2 hover:text-brand-soft"
          >
            Privacidade
          </a>
          .
        </p>
        <button
          type="button"
          onClick={accept}
          className="pressable btn-accent mt-2 w-full rounded-lg py-1.5 text-center text-[11px] font-semibold sm:text-xs"
        >
          Aceitar e continuar
        </button>
      </aside>
    </div>
  );
};

export default ConsentGate;
