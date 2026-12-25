import React, { useEffect, useMemo, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { prefersReducedMotion } from '../utils/motion';

const Araucaria: React.FC<{ x: string; y: string; delay: number; scale?: number }> = ({
  x,
  y,
  delay,
  scale = 1,
}) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 0.28, scale }}
    transition={{ duration: 0.7, delay, ease: [0.23, 1, 0.32, 1] }}
    style={{ left: x, top: y, position: 'absolute' }}
    className="pointer-events-none"
  >
    <svg width="140" height="190" viewBox="0 0 150 250" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <rect x="72" y="100" width="5" height="150" fill="#94A3B8" rx="2" />
      <path d="M75 60 C30 80 10 50 5 40" stroke="#2563EB" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M75 65 C120 85 140 55 145 45" stroke="#2563EB" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M75 80 C40 100 25 80 20 70" stroke="#0EA5E9" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M75 85 C110 105 125 85 130 75" stroke="#0EA5E9" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="5" cy="40" r="3.5" fill="#059669" />
      <circle cx="145" cy="45" r="3.5" fill="#059669" />
    </svg>
  </motion.div>
);

const CableCar: React.FC = () => (
  <div className="cable-car absolute z-0 pointer-events-none opacity-30">
    <div className="relative">
      <div className="absolute top-0 w-[200vw] h-px bg-brand/20 -left-[100vw]" />
      <div className="w-8 h-8 bg-white border border-brand/25 rounded-lg flex items-center justify-center shadow-panel">
        <div className="w-1.5 h-1.5 bg-brand rounded-full" />
      </div>
      <div className="w-px h-5 bg-brand/20 mx-auto" />
    </div>
  </div>
);

const SoftParticle: React.FC = () => {
  const randomX = useMemo(() => Math.random() * 100, []);
  const randomDuration = useMemo(() => 18 + Math.random() * 20, []);
  const randomDelay = useMemo(() => Math.random() * 16, []);
  const angle = useMemo(() => 18 + Math.random() * 20, []);
  const headSize = useMemo(() => 2 + Math.random() * 2.5, []);
  const tailLen = useMemo(() => 12 + Math.random() * 22, []);

  return (
    <div
      className="absolute pointer-events-none"
      style={{ left: `${randomX}%`, transform: `rotate(${angle}deg)` }}
    >
      <div
        className="comet-fall"
        style={{
          animationDuration: `${randomDuration}s`,
          animationDelay: `${randomDelay}s`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <div
            style={{
              width: tailLen,
              height: headSize * 0.45,
              borderRadius: '999px 0 0 999px',
              background: 'linear-gradient(to right, transparent, rgba(37,99,235,0.12), rgba(14,165,233,0.35))',
              marginRight: -1,
            }}
          />
          <div
            style={{
              width: headSize,
              height: headSize,
              borderRadius: '50%',
              background: 'rgba(37,99,235,0.45)',
              flexShrink: 0,
            }}
          />
        </div>
      </div>
    </div>
  );
};

const AnimatedBackground: React.FC = () => {
  const [reduceMotion, setReduceMotion] = useState(prefersReducedMotion);
  const [coarse, setCoarse] = useState(false);
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 3000], [0, reduceMotion || coarse ? 0 : -220]);
  const y2 = useTransform(scrollY, [0, 3000], [0, reduceMotion || coarse ? 0 : -110]);

  useEffect(() => {
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pointerMq = window.matchMedia('(pointer: coarse)');
    const update = () => {
      setReduceMotion(motionMq.matches);
      setCoarse(pointerMq.matches);
    };
    update();
    motionMq.addEventListener('change', update);
    pointerMq.addEventListener('change', update);
    return () => {
      motionMq.removeEventListener('change', update);
      pointerMq.removeEventListener('change', update);
    };
  }, []);

  const particleCount = reduceMotion ? 0 : coarse ? 5 : 9;

  return (
    <div className="fixed inset-0 -z-10 bg-mist overflow-hidden pointer-events-none">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_-10%,#ffffff_0%,#F8FAFC_45%,#EEF2F7_100%)]" />
      <div className="absolute top-0 right-0 w-[55%] h-[40%] bg-brand-faint/70 blur-[110px] rounded-full" />
      <div className="absolute top-[30%] left-0 w-[40%] h-[30%] bg-sky-faint/60 blur-[100px] rounded-full" />
      <div className="absolute inset-0 bg-grid opacity-60" />

      {!reduceMotion && (
        <>
          <div className="data-stream" style={{ top: '16%', animationDuration: '8s' }} />
          <div className="data-stream" style={{ top: '42%', animationDuration: '11s', animationDelay: '2s' }} />
          <CableCar />
        </>
      )}

      {[...Array(particleCount)].map((_, i) => (
        <SoftParticle key={i} />
      ))}

      <motion.div style={{ y: y1 }} className="absolute bottom-0 left-0 w-full h-[50vh] opacity-30">
        <svg viewBox="0 0 1440 320" className="absolute bottom-0 w-full h-full" preserveAspectRatio="none" aria-hidden>
          <path fill="#93C5FD" d="M0,224L48,213.3C96,203,192,181,288,181.3C384,181,480,203,576,224C672,245,768,267,864,250.7C960,235,1056,181,1152,149.3C1248,117,1344,107,1392,101.3L1440,96L1440,320L0,320Z" />
        </svg>
      </motion.div>

      <motion.div style={{ y: y2 }} className="absolute bottom-0 left-0 w-full h-[36vh] opacity-25">
        <svg viewBox="0 0 1440 320" className="absolute bottom-0 w-full h-full" preserveAspectRatio="none" aria-hidden>
          <path fill="#38BDF8" d="M0,128L80,144C160,160,320,192,480,181.3C640,171,800,117,960,112C1120,107,1280,149,1360,170.7L1440,192L1440,320L0,320Z" />
        </svg>
      </motion.div>

      <Araucaria x="4%" y="12%" delay={0.08} scale={1} />
      <Araucaria x="88%" y="10%" delay={0.16} scale={1.15} />

      <div className="absolute bottom-0 left-0 w-full h-[12vh] bg-gradient-to-t from-mist to-transparent" />
    </div>
  );
};

export default AnimatedBackground;
