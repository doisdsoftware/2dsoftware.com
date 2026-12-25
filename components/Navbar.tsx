import React, { useMemo, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { NAV_ITEMS } from '../constants';
import { handleInternalHashClick } from '../utils/scrollToHash';
import { MENU_TRANSITION } from '../utils/motion';
import { useActiveSection } from '../utils/useActiveSection';

const logoPngUrl = new URL('../logo/ChatGPT Image 14 de fev. de 2026, 19_14_24.png', import.meta.url).href;
const logoSvgUrl = new URL('../logo/logo.svg', import.meta.url).href;

const Navbar: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoSrc, setLogoSrc] = useState<string>(logoPngUrl);
  const sectionIds = useMemo(
    () => NAV_ITEMS.map((item) => item.href.replace('#', '')).filter(Boolean),
    []
  );
  const activeSection = useActiveSection(sectionIds);

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        setIsScrolled(window.scrollY > 20);
        ticking = false;
      });
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    let mounted = true;
    const img = new Image();
    img.src = logoPngUrl;
    img.onload = () => { if (mounted) setLogoSrc(logoPngUrl); };
    img.onerror = () => { if (mounted) setLogoSrc(logoSvgUrl); };
    return () => { mounted = false; };
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 pt-[env(safe-area-inset-top,0px)] ${
        mobileMenuOpen
          ? 'z-[110] overflow-visible'
          : 'z-[70] overflow-visible'
      } ${
        isScrolled
          ? 'h-[calc(3.25rem+env(safe-area-inset-top,0px))] border-b border-brand/15 bg-white/85 backdrop-blur-md shadow-sm'
          : 'h-[calc(5rem+env(safe-area-inset-top,0px))] bg-transparent'
      }`}
      style={{
        transition:
          'background-color 200ms ease, box-shadow 200ms ease, border-color 200ms ease, height 200ms var(--ease-out)',
      }}
    >
      {mobileMenuOpen && (
        <button
          type="button"
          className="sm:hidden fixed inset-0 z-0 cursor-default bg-ink/45"
          aria-label="Fechar menu"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}
      <div className="relative z-[60] container mx-auto min-w-0 px-4 sm:px-6 flex justify-between items-center h-full gap-2">
        <a
          href="#"
          onClick={(e) => handleInternalHashClick(e, '#')}
          className="flex items-center gap-2.5 min-w-0"
          aria-label="2D Software — início"
        >
          <div
            className="rounded-lg overflow-hidden bg-transparent flex items-center justify-center origin-left shrink-0"
            style={{
              width: 44,
              height: 44,
              transform: isScrolled ? 'scale(1)' : 'scale(1.15)',
              transition: 'transform 200ms var(--ease-out)',
            }}
          >
            <img
              src={logoSrc}
              alt=""
              width={44}
              height={44}
              className="w-full h-full object-contain"
              loading="eager"
              decoding="async"
              onError={(e) => { (e.currentTarget as HTMLImageElement).src = logoSvgUrl; }}
            />
          </div>
          <span className="hidden sm:inline-block text-[15px] font-semibold tracking-tight text-ink">
            2D Software
          </span>
        </a>
        <div className="hidden sm:flex min-w-0 items-center gap-4 md:gap-6 lg:gap-8">
          {NAV_ITEMS.map((item) => {
            const id = item.href.replace('#', '');
            return (
              <a
                key={item.label}
                href={item.href}
                onClick={
                  item.href.startsWith('#')
                    ? (e) => handleInternalHashClick(e, item.href)
                    : undefined
                }
                data-active={activeSection === id ? 'true' : 'false'}
                className="nav-link whitespace-nowrap text-xs sm:text-sm font-medium"
              >
                {item.label}
              </a>
            );
          })}
          <a
            href="https://wa.me/5512991676955"
            target="_blank"
            rel="noopener noreferrer"
            className="pressable btn-accent px-4 sm:px-5 py-2 text-xs sm:text-sm font-semibold rounded-lg"
          >
            WhatsApp
          </a>
        </div>

        <button
          type="button"
          className="sm:hidden touch-manipulation text-ink p-2 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-nav-menu"
          aria-label={mobileMenuOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'}
        >
          {mobileMenuOpen ? <X className="h-6 w-6" aria-hidden /> : <Menu className="h-6 w-6" aria-hidden />}
        </button>
      </div>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            id="mobile-nav-menu"
            role="navigation"
            aria-label="Menu principal"
            initial={{ opacity: 0, transform: 'translateY(-10px)' }}
            animate={{ opacity: 1, transform: 'translateY(0px)' }}
            exit={{ opacity: 0, transform: 'translateY(-8px)' }}
            transition={MENU_TRANSITION}
            className="absolute top-full left-0 right-0 z-[60] border-t border-slate-700 bg-slate-950 shadow-lift sm:hidden max-h-[min(80svh,32rem)] overflow-y-auto"
          >
            <div className="flex flex-col gap-2 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
              {NAV_ITEMS.map((item, i) => (
                <motion.a
                  key={item.label}
                  href={item.href}
                  onClick={(e) =>
                    handleInternalHashClick(e, item.href, () => setMobileMenuOpen(false))
                  }
                  initial={{ opacity: 0, transform: 'translateY(8px)' }}
                  animate={{ opacity: 1, transform: 'translateY(0px)' }}
                  transition={{ ...MENU_TRANSITION, delay: 0.03 + i * 0.04 }}
                  className="pressable block w-full touch-manipulation rounded-xl border border-white/10 bg-slate-900 px-4 py-3.5 text-center text-base font-medium text-white min-h-[48px]"
                >
                  {item.label}
                </motion.a>
              ))}
              <motion.a
                href="https://wa.me/5512991676955"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                initial={{ opacity: 0, transform: 'translateY(8px)' }}
                animate={{ opacity: 1, transform: 'translateY(0px)' }}
                transition={{ ...MENU_TRANSITION, delay: 0.03 + NAV_ITEMS.length * 0.04 }}
                className="pressable block w-full touch-manipulation rounded-xl bg-brand py-3.5 text-center text-base font-bold text-white shadow-glow min-h-[48px]"
              >
                Falar no WhatsApp
              </motion.a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
