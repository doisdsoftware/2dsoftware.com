import React from 'react';

/** Barra de capítulos das seções que avançam com o scroll. */
const ChapterNav: React.FC<{
  items: { id: string; label: string }[];
  /** Capítulo atual; -1 quando nenhum começou. */
  index: number;
  onSelect: (i: number) => void;
  dark?: boolean;
  className?: string;
}> = ({ items, index, onSelect, dark, className = '' }) => (
  <div className={`flex gap-1 lg:gap-3 ${className}`}>
    {items.map((item, i) => {
      const current = i === index;
      const tone = dark
        ? current
          ? 'text-white'
          : 'text-slate-300 group-hover:text-white'
        : current
          ? 'text-ink'
          : 'text-slate-500 group-hover:text-ink';
      return (
        <button
          key={item.id}
          type="button"
          onClick={() => onSelect(i)}
          aria-label={`Ver ${item.label}`}
          aria-current={current ? 'step' : undefined}
          className="group min-h-[32px] flex-1 py-2 text-left"
        >
          <span className={`block h-[3px] overflow-hidden rounded-full ${dark ? 'bg-white/25' : 'bg-slate-300'}`}>
            <span
              className={`block h-full origin-left rounded-full transition-transform duration-500 ${dark ? 'bg-sky-400' : 'bg-brand'}`}
              style={{ transform: `scaleX(${i <= index ? 1 : 0})` }}
            />
          </span>
          <span className={`mt-2 hidden text-xs font-semibold lg:block ${tone}`}>{item.label}</span>
        </button>
      );
    })}
  </div>
);

export default ChapterNav;
