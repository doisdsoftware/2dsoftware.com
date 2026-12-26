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
  <div className={`gap-1 lg:gap-3 ${className}`}>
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

/** No celular: traços na vertical, na margem direita, que se enchem de cima para baixo como o scroll. */
export const ChapterRail: React.FC<{
  items: { id: string; label: string }[];
  index: number;
  onSelect: (i: number) => void;
  dark?: boolean;
}> = ({ items, index, onSelect, dark }) => (
  <div className="absolute right-0 top-1/2 z-10 flex -translate-y-1/2 flex-col lg:hidden">
    {items.map((item, i) => (
      <button
        key={item.id}
        type="button"
        onClick={() => onSelect(i)}
        aria-label={`Ver ${item.label}`}
        aria-current={i === index ? 'step' : undefined}
        className="flex h-11 w-6 justify-end py-[3px] pr-1.5"
      >
        <span className={`block h-full w-1 overflow-hidden rounded-full ${dark ? 'bg-white/30' : 'bg-slate-300'}`}>
          <span
            className={`block h-full origin-top rounded-full transition-transform duration-500 ${dark ? 'bg-sky-400' : 'bg-brand'}`}
            style={{ transform: `scaleY(${i <= index ? 1 : 0})` }}
          />
        </span>
      </button>
    ))}
  </div>
);

export default ChapterNav;
