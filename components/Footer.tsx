import React from 'react';
import { MessageCircle, Mail, MapPin, Phone } from 'lucide-react';
import { LEGAL, LEGAL_ADDRESS_LINE } from '../constants/legal';
import { handleInternalHashClick } from '../utils/scrollToHash';
import Reveal from './Reveal';

const InstagramGlyph: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
  </svg>
);

const footerNav = [
  { label: 'Sobre', href: '#sobre' },
  { label: 'Globo', href: '#ecossistema' },
  { label: 'Produtos', href: '#produtos' },
  { label: 'Portfólio', href: '#portfolio' },
  { label: 'Inovações', href: '#inovacoes' },
  { label: 'Sites', href: '#sites' },
  { label: 'Vantagens', href: '#vantagens' },
  { label: 'Tecnologia', href: '#tecnologia' },
];

const Footer: React.FC = () => {
  return (
    <footer className="pt-14 sm:pt-20 pb-8 sm:pb-10 px-4 sm:px-6 border-t border-line bg-paper relative">
      <div className="container mx-auto relative z-10">
        <Reveal>
        <div className="grid lg:grid-cols-2 gap-10 sm:gap-12 lg:gap-16 mb-12 sm:mb-16">
          <div className="text-center lg:text-left">
            <p className="section-kicker justify-center lg:justify-start">Contato</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-ink mb-5 sm:mb-6">
              Pronto para o <span className="text-gradient">próximo passo?</span>
            </h2>
            <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
              <a
                href={LEGAL.whatsappUrl}
                className="pressable btn-accent cta-glow flex items-center justify-center space-x-3 px-7 py-4 rounded-2xl font-bold min-h-[48px]"
              >
                <MessageCircle className="w-5 h-5" />
                <span>WhatsApp</span>
              </a>
              <a
                href={`mailto:${LEGAL.email}`}
                className="pressable btn-ghost flex items-center justify-center space-x-3 px-7 py-4 rounded-2xl font-bold min-h-[48px]"
                aria-label={`Enviar e-mail para ${LEGAL.email}`}
              >
                <Mail className="w-5 h-5" />
                <span>Solicitar orçamento</span>
              </a>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-8 sm:gap-10 text-center sm:text-left">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-brand mb-5">Nossa base</h3>
              <ul className="space-y-4">
                <li className="flex items-center gap-3 text-ink-muted font-medium justify-center sm:justify-start">
                  <div className="w-9 h-9 rounded-lg bg-brand-faint flex items-center justify-center text-brand shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <span>{LEGAL.whatsappDisplay}</span>
                </li>
                <li className="flex items-center gap-3 text-ink-muted font-medium justify-center sm:justify-start">
                  <div className="w-9 h-9 rounded-lg bg-sky-faint flex items-center justify-center text-sky shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <span>Campos do Jordão, SP — CEP {LEGAL.cep}</span>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-brand mb-5">DNA 2D Software</h3>
              <p className="text-ink-muted leading-relaxed mb-0">
                Engenharia artesanal com rigor industrial. Nascidos na montanha para escalar o mundo.
              </p>
              <div className="mt-6 pt-5 border-t border-line">
                <div className="text-[11px] text-ink-muted/80 font-semibold uppercase tracking-wider mb-1">Fundadores</div>
                <div className="text-sm font-semibold text-ink">Daniel Baisso · Douglas Moraes</div>
              </div>
            </div>
          </div>
        </div>
        </Reveal>

        <nav aria-label="Mapa do site" className="flex flex-wrap justify-center gap-x-5 gap-y-2 border-t border-line pt-8 text-sm font-medium text-ink-muted">
          {footerNav.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={
                item.href.startsWith('#')
                  ? (e) => handleInternalHashClick(e, item.href)
                  : undefined
              }
              className="hover:text-brand transition-colors duration-150"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex flex-col gap-5 pt-8 border-t border-line mt-8 text-ink-muted text-sm font-medium md:flex-row md:items-end md:justify-between">
          <div className="text-center md:text-left space-y-1 leading-relaxed">
            <p className="mb-0">
              © {new Date().getFullYear()} {LEGAL.tradeName} — {LEGAL.legalName}
            </p>
            <p className="mb-0">CNPJ {LEGAL.cnpj} · Microempreendedor Individual (MEI)</p>
            <p className="mb-0 text-ink-muted/90">{LEGAL_ADDRESS_LINE}</p>
          </div>
          <div className="flex flex-wrap justify-center md:justify-end items-center gap-4 md:gap-5">
            <a href="/privacidade/" className="hover:text-brand transition-colors duration-150">
              Privacidade
            </a>
            <a href="/termos/" className="hover:text-brand transition-colors duration-150">
              Termos de uso
            </a>
            <a href="/exclusao-dados/" className="hover:text-brand transition-colors duration-150">
              Exclusão de dados
            </a>
            <a
              href="https://www.instagram.com/2dsoftwares/"
              target="_blank"
              rel="noopener noreferrer"
              className="pressable inline-flex items-center gap-2 rounded-xl border border-brand/20 bg-brand-faint px-3 py-2 text-brand hover:border-brand/40"
              aria-label="Instagram @2dsoftwares"
            >
              <InstagramGlyph className="h-4 w-4" />
              <span className="font-semibold tracking-tight text-sm">@2dsoftwares</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
