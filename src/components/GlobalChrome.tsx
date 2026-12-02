import { useEffect, useState } from 'react';

interface GlobalChromeProps {
  theme: 'day' | 'night';
  onToggleTheme: () => void;
}

export function GlobalChrome({ theme, onToggleTheme }: GlobalChromeProps) {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [pastHero, setPastHero] = useState(false);

  useEffect(() => {
    const updateScroll = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - window.innerHeight;
      const pct =
        total > 0 ? Math.min(Math.max(window.scrollY / total, 0), 1) : 0;
      setScrollProgress(pct);
      setPastHero(window.scrollY > window.innerHeight * 0.55);
    };
    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, []);

  const isNight = theme === 'night';

  return (
    <>
      {/* Ultra-thin brushed brass scroll reading line */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[2px] z-50 pointer-events-none bg-transparent"
      >
        <div
          className="h-full bg-[#9e7b3b] origin-left transition-transform duration-100"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>

      {/* Quiet architectural Daylight / Evening ambiance switch (appears once scrolled below hero) */}
      <div
        className={`fixed bottom-5 left-5 sm:bottom-6 sm:left-6 z-30 transition-all duration-300 ${
          pastHero
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-3 pointer-events-none'
        }`}
      >
        <button
          type="button"
          onClick={onToggleTheme}
          aria-pressed={isNight}
          aria-label={
            isNight
              ? 'Switch ambiance to Daylight gallery'
              : 'Switch ambiance to Evening obsidian'
          }
          className={`inline-flex items-center gap-2 px-3 py-2 text-[10px] uppercase tracking-[0.2em] border backdrop-blur-md transition-colors duration-300 shadow-[0_8px_24px_rgba(12,9,7,0.14)] cursor-pointer ${
            isNight
              ? 'bg-[#15110e]/90 text-[#f8f5ef] border-[#f8f5ef]/20 hover:border-[#c5a467]'
              : 'bg-[#f8f5ef]/92 text-[#1a1614] border-[#1a1614]/18 hover:border-[#1a1614]'
          }`}
        >
          <span
            aria-hidden="true"
            className="text-[#9e7b3b] flex items-center justify-center"
          >
            {isNight ? (
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
              >
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41" />
              </svg>
            ) : (
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
              >
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
          </span>
          <span>{isNight ? 'Daylight' : 'Evening'}</span>
        </button>
      </div>
    </>
  );
}
