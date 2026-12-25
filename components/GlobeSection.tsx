import React, { Suspense, useEffect, useRef, useState } from 'react';

const GlobeApps = React.lazy(() => import('./GlobeApps'));

const SECTION_GRADIENT =
  'linear-gradient(180deg, #f8fafc 0%, #dcecfb 12%, #a9d3f7 32%, #7cbcf2 54%, #a5d2f7 76%, #e3f0fc 92%, #f8fafc 100%)';

function GlobeShell({ loading }: { loading?: boolean }) {
  return (
    <section
      id="ecossistema"
      className="globe-shell relative isolate scroll-mt-20 overflow-visible md:scroll-mt-24"
      aria-label="Ecossistema de aplicativos"
      aria-busy={loading || undefined}
      style={{ background: SECTION_GRADIENT }}
    >
      <div className="flex h-full min-h-[360px] items-center justify-center">
        {loading ? (
          <p className="text-sm font-semibold text-slate-700">Carregando ecossistema…</p>
        ) : null}
      </div>
    </section>
  );
}

const GlobeSection: React.FC = () => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [shouldLoad, setShouldLoad] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.location.hash === '#ecossistema';
  });

  useEffect(() => {
    if (shouldLoad) return;
    const el = hostRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setShouldLoad(true);
      },
      { rootMargin: '480px 0px', threshold: 0.01 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [shouldLoad]);

  return (
    <div ref={hostRef}>
      {shouldLoad ? (
        <Suspense fallback={<GlobeShell loading />}>
          <GlobeApps />
        </Suspense>
      ) : (
        <GlobeShell />
      )}
    </div>
  );
};

export default GlobeSection;
