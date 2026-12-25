import React from 'react';

/** Moldura de navegador com a captura real de um site. */
const BrowserFrame: React.FC<{
  domain: string;
  src: string;
  alt: string;
  eager?: boolean;
}> = ({ domain, src, alt, eager }) => (
  <div className="overflow-hidden rounded-xl border border-slate-300/70 bg-white shadow-lift sm:rounded-2xl">
    <div className="flex h-7 items-center gap-1.5 border-b border-line bg-slate-100 px-3 sm:h-9">
      <span className="h-2 w-2 shrink-0 rounded-full bg-slate-300" />
      <span className="h-2 w-2 shrink-0 rounded-full bg-slate-300" />
      <span className="h-2 w-2 shrink-0 rounded-full bg-slate-300" />
      <span className="ml-2 truncate rounded-md bg-white px-3 py-0.5 text-[10px] text-ink-muted sm:text-[11px]">
        {domain}
      </span>
    </div>
    <div className="aspect-[16/10] overflow-hidden bg-mist-deep">
      <img
        src={src}
        alt={alt}
        width={1200}
        height={750}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        className="portfolio-shot h-full w-full object-cover object-top"
      />
    </div>
  </div>
);

export const PhoneFrame: React.FC<{ src: string; alt: string; eager?: boolean; className?: string }> = ({
  src,
  alt,
  eager,
  className = '',
}) => (
  <div
    className={`overflow-hidden rounded-[14px] border-[4px] border-slate-900 bg-slate-900 shadow-lift sm:rounded-[22px] sm:border-[6px] ${className}`}
  >
    <img
      src={src}
      alt={alt}
      width={420}
      height={714}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      className="block w-full rounded-[10px] sm:rounded-[16px]"
    />
  </div>
);

export default BrowserFrame;
