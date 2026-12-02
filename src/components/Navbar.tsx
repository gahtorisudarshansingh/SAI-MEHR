import React, { useEffect, useState } from 'react';
import { useCart } from '../context/CartContext';

interface NavbarProps {
  theme: 'day' | 'night';
}

const NAV_LINKS = [
  { label: 'Collection', href: '#shop' },
  { label: 'Lookbook', href: '#lookbook' },
  { label: 'Festive', href: '#festive' },
  { label: 'Atelier', href: '#story' },
  { label: 'Reviews', href: '#reviews' },
  { label: 'Visit', href: '#visit' },
] as const;

export function Navbar({ theme }: NavbarProps) {
  const { count, popTick, openCart, registerCartButton } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 48);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    e.preventDefault();
    setMenuOpen(false);
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const isLightBar = scrolled && !menuOpen && theme === 'day';
  const isDarkBar = scrolled && !menuOpen && theme === 'night';

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-30 transition-all duration-300 ${
          isLightBar
            ? 'bg-[var(--alabaster)]/95 text-[var(--ink)] border-b border-[var(--border-hairline)] backdrop-blur-md'
            : isDarkBar
              ? 'bg-[var(--obsidian)]/92 text-[#f4efe6] border-b border-white/10 backdrop-blur-md'
              : 'bg-transparent text-white'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 h-[72px] sm:h-[80px] flex items-center justify-between gap-8">
          {/* Zone 1: Single-line architectural wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setMenuOpen(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-display text-[24px] sm:text-[28px] font-normal tracking-[0.22em] uppercase whitespace-nowrap shrink-0 leading-none hover:opacity-75 transition-opacity"
          >
            Sai Mehr
          </a>

          {/* Zone 2: Clean single-line editorial links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-8 lg:gap-10 text-[13px] tracking-[0.14em] uppercase"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.href)}
                className="relative py-1 whitespace-nowrap shrink-0 opacity-85 hover:opacity-100 transition-opacity after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[1px] after:bg-current after:scale-x-0 hover:after:scale-x-100 after:origin-left after:transition-transform after:duration-300"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Single Primary Bag Trigger (Desktop) */}
          <div className="hidden md:flex items-center shrink-0">
            <button
              ref={registerCartButton}
              type="button"
              onClick={openCart}
              aria-label={`Open shopping bag with ${count} items`}
              className="text-[13px] tracking-[0.14em] uppercase whitespace-nowrap shrink-0 py-1.5 border-b border-current/40 hover:border-current transition-colors cursor-pointer"
            >
              <span
                key={popTick}
                className={
                  popTick > 0
                    ? 'inline-block animate-bag-pop tabular-nums'
                    : 'inline-block tabular-nums'
                }
              >
                Bag ({count})
              </span>
            </button>
          </div>

          {/* Mobile Controls */}
          <div className="flex md:hidden items-center gap-5 shrink-0">
            <button
              ref={(el) => {
                if (typeof window !== 'undefined' && window.innerWidth < 768) {
                  registerCartButton(el);
                }
              }}
              type="button"
              onClick={openCart}
              aria-label={`Open shopping bag with ${count} items`}
              className="text-[12px] tracking-[0.14em] uppercase border-b border-current/40 pb-0.5 whitespace-nowrap cursor-pointer tabular-nums"
            >
              Bag ({count})
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              className="w-10 h-10 flex flex-col items-center justify-center gap-[5px] cursor-pointer"
            >
              <span
                className={`block w-5 h-[1.5px] bg-current transition-all duration-300 ${
                  menuOpen ? 'rotate-45 translate-y-[6.5px]' : ''
                }`}
              />
              <span
                className={`block w-5 h-[1.5px] bg-current transition-all duration-300 ${
                  menuOpen ? 'opacity-0' : 'opacity-100'
                }`}
              />
              <span
                className={`block w-5 h-[1.5px] bg-current transition-all duration-300 ${
                  menuOpen ? '-rotate-45 -translate-y-[6.5px]' : ''
                }`}
              />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Full-screen Editorial Overlay */}
      <div
        aria-hidden={!menuOpen}
        className={`fixed inset-0 z-25 bg-[var(--obsidian)] text-[#f4efe6] flex flex-col items-center justify-center px-8 transition-opacity duration-300 md:hidden ${
          menuOpen
            ? 'opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none'
        }`}
      >
        <nav
          aria-label="Mobile navigation"
          className="flex flex-col items-center gap-7"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              tabIndex={menuOpen ? 0 : -1}
              onClick={(e) => handleNavClick(e, link.href)}
              className="font-display text-[36px] font-light tracking-[0.04em] hover:text-[var(--brass-light)] transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>
        <p className="mt-14 text-[11px] tracking-[0.2em] uppercase text-white/45">
          Ludhiana Atelier · Deepika Oberai Sehgal
        </p>
      </div>
    </>
  );
}
