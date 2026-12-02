import { useEffect, useRef, useState } from 'react';
import type { Category } from '../data/products';
import {
  buildWhatsAppUrl,
  DEFAULT_WHATSAPP_MESSAGE,
} from '../utils/business';

interface ChatWidgetProps {
  theme: 'day' | 'night';
  isOpen: boolean;
  onToggleOpen: (open: boolean) => void;
  onFilterCategory: (category: Category | 'All') => void;
  onFilterUnder2000: () => void;
}

type ConciergeTopic = 'welcome' | 'gifts' | 'under2k' | 'festive' | 'atelier';

const CURATION_NOTES: Record<
  ConciergeTopic,
  { heading: string; body: string }
> = {
  welcome: {
    heading: 'Atelier Styling Desk',
    body: 'Select an edit below to filter our Ludhiana collection immediately, or connect directly with our boutique for room pairing advice.',
  },
  gifts: {
    heading: 'Housewarming & Keepsakes',
    body: 'Our Crystal Lotus holders, enamelled brass keepsake boxes, and curated vessels are wrapped to order for weddings and new homes. The collection is now filtered to Gifts.',
  },
  under2k: {
    heading: 'Curated Under ₹2,000',
    body: 'Thoughtful accents including enamelled brass diyas, fluted tapers, and artisanal vessels are now highlighted in the collection above.',
  },
  festive: {
    heading: 'The Festive Capsule',
    body: 'Pair warm pierced-brass lanterns with hand-finished candlesticks and ceramic urns for evening hospitality. Showing Festive pieces now.',
  },
  atelier: {
    heading: 'Private Atelier Appointments',
    body: 'Visit Deepika Oberai Sehgal’s boutique in Ludhiana for one-on-one table and console styling. Scrolled to our Visit section for directions.',
  },
};

export function ChatWidget({
  theme,
  isOpen,
  onToggleOpen,
  onFilterCategory,
  onFilterUnder2000,
}: ChatWidgetProps) {
  const [pastHero, setPastHero] = useState(false);
  const [topic, setTopic] = useState<ConciergeTopic>('welcome');
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const onScroll = () => {
      setPastHero(window.scrollY > window.innerHeight * 0.55);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    closeBtnRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onToggleOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onToggleOpen]);

  const waUrl = buildWhatsAppUrl(DEFAULT_WHATSAPP_MESSAGE);
  const isNight = theme === 'night';
  const showWidget = pastHero || isOpen;

  const handleSelectTopic = (next: Exclude<ConciergeTopic, 'welcome'>) => {
    setTopic(next);
    if (next === 'gifts') {
      onFilterCategory('Gifts');
      document.querySelector('#shop')?.scrollIntoView({ behavior: 'smooth' });
    } else if (next === 'under2k') {
      onFilterUnder2000();
      document.querySelector('#shop')?.scrollIntoView({ behavior: 'smooth' });
    } else if (next === 'festive') {
      onFilterCategory('Festive');
      document.querySelector('#shop')?.scrollIntoView({ behavior: 'smooth' });
    } else if (next === 'atelier') {
      document.querySelector('#visit')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const activeNote = CURATION_NOTES[topic];

  return (
    <div
      className={`fixed bottom-5 right-5 sm:bottom-7 sm:right-7 z-30 flex flex-col items-end transition-all duration-300 ${
        showWidget
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 translate-y-3 pointer-events-none'
      }`}
    >
      {/* Concierge Editorial Panel */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="Sai Mehr private concierge"
          className={`mb-3 w-[min(92vw,360px)] border shadow-[0_24px_64px_rgba(12,9,7,0.28)] overflow-hidden animate-fade-slide-up ${
            isNight
              ? 'bg-[#171310] text-[#f8f5ef] border-[#f8f5ef]/15'
              : 'bg-[#f8f5ef] text-[#1a1614] border-[#1a1614]/15'
          }`}
        >
          {/* Header */}
          <div
            className={`px-5 py-4 flex items-center justify-between border-b ${
              isNight
                ? 'bg-[#120f0d] border-[#f8f5ef]/10'
                : 'bg-[#15110e] text-[#f8f5ef] border-[#1a1614]/10'
            }`}
          >
            <div>
              <p className="text-[10px] uppercase tracking-[0.26em] text-[#c5a467]">
                Sai Mehr · Ludhiana
              </p>
              <p className="font-heading text-xl font-normal tracking-[0.01em] text-[#f8f5ef] mt-0.5 leading-none">
                Private Concierge
              </p>
            </div>
            <button
              ref={closeBtnRef}
              type="button"
              onClick={() => onToggleOpen(false)}
              aria-label="Close private concierge"
              className="w-8 h-8 flex items-center justify-center text-[#f8f5ef]/70 hover:text-[#f8f5ef] transition-colors text-xl leading-none cursor-pointer"
            >
              ×
            </button>
          </div>

          {/* Curated Note */}
          <div className="p-5 space-y-5">
            <div className="space-y-2">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#9e7b3b]">
                {activeNote.heading}
              </p>
              <p
                className={`text-[13.5px] leading-relaxed ${
                  isNight ? 'text-[#f8f5ef]/80' : 'text-[#3a332e]'
                }`}
              >
                {activeNote.body}
              </p>
            </div>

            {/* Direct Curated Filter Actions */}
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { id: 'gifts', label: 'Housewarming' },
                  { id: 'under2k', label: 'Under ₹2,000' },
                  { id: 'festive', label: 'Festive Edit' },
                  { id: 'atelier', label: 'Visit Atelier' },
                ] as const
              ).map((item) => {
                const selected = topic === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectTopic(item.id)}
                    className={`px-3 py-2.5 text-[11px] uppercase tracking-[0.16em] text-left border transition-colors cursor-pointer ${
                      selected
                        ? isNight
                          ? 'bg-[#f8f5ef] text-[#15110e] border-[#f8f5ef]'
                          : 'bg-[#1a1614] text-[#f8f5ef] border-[#1a1614]'
                        : isNight
                          ? 'border-[#f8f5ef]/15 text-[#f8f5ef]/85 hover:border-[#c5a467] hover:text-[#c5a467]'
                          : 'border-[#1a1614]/15 text-[#1a1614] hover:border-[#1a1614]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            {waUrl && (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center py-3 text-[11px] uppercase tracking-[0.22em] bg-[#9e7b3b] text-[#f8f5ef] hover:bg-[#876830] transition-colors"
              >
                Message on WhatsApp ↗
              </a>
            )}
          </div>
        </div>
      )}

      {/* Quiet Architectural Trigger Button */}
      <button
        type="button"
        onClick={() => onToggleOpen(!isOpen)}
        aria-label={
          isOpen ? 'Close private concierge' : 'Open private concierge'
        }
        aria-expanded={isOpen}
        className={`inline-flex items-center gap-2 px-3.5 py-2 text-[10px] uppercase tracking-[0.2em] border backdrop-blur-md transition-colors duration-300 shadow-[0_8px_24px_rgba(12,9,7,0.16)] cursor-pointer ${
          isNight
            ? 'bg-[#15110e]/90 text-[#f8f5ef] border-[#f8f5ef]/20 hover:border-[#c5a467]'
            : 'bg-[#1a1614]/92 text-[#f8f5ef] border-[#1a1614] hover:bg-[#2c2520]'
        }`}
      >
        <span
          aria-hidden="true"
          className="w-1.5 h-1.5 bg-[#c5a467] inline-block"
        />
        <span>{isOpen ? 'Close' : 'Concierge'}</span>
      </button>
    </div>
  );
}
