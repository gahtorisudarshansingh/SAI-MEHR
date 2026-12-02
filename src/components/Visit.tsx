import { BUSINESS } from '../data/business';
import { STORE_PHOTOS } from '../data/pngAssets';
import {
  buildInstagramUrl,
  buildPhoneHref,
  buildWhatsAppUrl,
  DEFAULT_WHATSAPP_MESSAGE,
  isContactFieldReady,
} from '../utils/business';
import { SafePhoto } from './SafeImage';

interface VisitProps {
  onOpenLightbox: (index: number) => void;
  onOpenConcierge: () => void;
}

export function Visit({ onOpenLightbox, onOpenConcierge }: VisitProps) {
  const hasAddress = isContactFieldReady(BUSINESS.address);
  const hasHours = isContactFieldReady(BUSINESS.hours);
  const phoneHref = buildPhoneHref(BUSINESS.phone);
  const whatsappUrl = buildWhatsAppUrl(DEFAULT_WHATSAPP_MESSAGE);
  const instagramUrl = buildInstagramUrl(BUSINESS.instagram);
  const hasEmail = isContactFieldReady(BUSINESS.email);

  return (
    <section
      id="visit"
      aria-labelledby="visit-heading"
      className="relative z-10 bg-[var(--bg-surface)] text-[var(--text-primary)] py-24 sm:py-32 border-t border-[var(--border-hairline)] transition-colors duration-500"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        {/* Left: Atelier Details */}
        <div className="lg:col-span-5">
          <p className="text-[11px] tracking-[0.24em] uppercase text-[var(--brass)]">
            Visit the Atelier · Ludhiana
          </p>

          <h2
            id="visit-heading"
            className="mt-4 font-display font-light tracking-[-0.015em] leading-[1.02]"
            style={{
              fontSize: 'clamp(36px, 4.8vw, 62px)',
              textWrap: 'balance',
            }}
          >
            Experience the Light in Person.
          </h2>

          <p className="mt-5 text-[15px] leading-relaxed text-[var(--text-secondary)]">
            {BUSINESS.name} · {BUSINESS.tagline}, curated by {BUSINESS.owner}. Step into the boutique to see our porcelain lamps illuminated, feel our hand-quilted textiles, and bring photographs of your room for tailored styling guidance.
          </p>

          {(hasAddress || hasHours || phoneHref || hasEmail) && (
            <dl className="mt-8 pt-7 border-t border-[var(--border-hairline)] space-y-5 text-[14px]">
              {hasAddress && (
                <div>
                  <dt className="text-[11px] tracking-[0.18em] uppercase text-[var(--text-muted)]">
                    Address
                  </dt>
                  <dd className="mt-1 text-[var(--text-primary)]">{BUSINESS.address}</dd>
                </div>
              )}

              {hasHours && (
                <div>
                  <dt className="text-[11px] tracking-[0.18em] uppercase text-[var(--text-muted)]">
                    Opening Hours
                  </dt>
                  <dd className="mt-1 text-[var(--text-primary)]">{BUSINESS.hours}</dd>
                </div>
              )}

              {phoneHref && (
                <div>
                  <dt className="text-[11px] tracking-[0.18em] uppercase text-[var(--text-muted)]">
                    Telephone
                  </dt>
                  <dd className="mt-1">
                    <a
                      href={phoneHref}
                      className="border-b border-[var(--border-strong)] hover:border-[var(--brass)] hover:text-[var(--brass)] transition-colors"
                    >
                      {BUSINESS.phone}
                    </a>
                  </dd>
                </div>
              )}

              {hasEmail && (
                <div>
                  <dt className="text-[11px] tracking-[0.18em] uppercase text-[var(--text-muted)]">
                    Email
                  </dt>
                  <dd className="mt-1">
                    <a
                      href={`mailto:${BUSINESS.email}`}
                      className="border-b border-[var(--border-strong)] hover:border-[var(--brass)] hover:text-[var(--brass)] transition-colors"
                    >
                      {BUSINESS.email}
                    </a>
                  </dd>
                </div>
              )}
            </dl>
          )}

          {/* Crisp Architectural Actions */}
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <a
              href={BUSINESS.directions}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2.5 bg-[var(--text-primary)] text-[var(--bg-page)] px-8 py-3.5 text-[11px] tracking-[0.2em] uppercase font-medium hover:bg-[var(--brass)] hover:text-white transition-colors duration-300 whitespace-nowrap"
            >
              <span>Get Directions</span>
              <span aria-hidden="true">↗</span>
            </a>

            <button
              type="button"
              onClick={onOpenConcierge}
              className="inline-flex items-center justify-center border border-[var(--border-strong)] px-7 py-3.5 text-[11px] tracking-[0.2em] uppercase text-[var(--text-primary)] hover:border-[var(--brass)] hover:text-[var(--brass)] transition-colors cursor-pointer whitespace-nowrap"
            >
              Styling Concierge
            </button>

            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center border border-[var(--border-strong)] px-7 py-3.5 text-[11px] tracking-[0.2em] uppercase text-[var(--text-primary)] hover:border-[var(--brass)] hover:text-[var(--brass)] transition-colors whitespace-nowrap"
              >
                WhatsApp
              </a>
            )}

            {instagramUrl && (
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center text-[11px] tracking-[0.18em] uppercase text-[var(--text-secondary)] border-b border-[var(--border-strong)] pb-1 hover:text-[var(--brass)] hover:border-[var(--brass)] transition-colors whitespace-nowrap"
              >
                Instagram · {BUSINESS.instagram}
              </a>
            )}
          </div>
        </div>

        {/* Right: Architectural Showroom Photography */}
        <div className="lg:col-span-7">
          <button
            type="button"
            onClick={() => onOpenLightbox(5)}
            aria-label="Enlarge Sai Mehr boutique showroom photograph"
            className="group block w-full overflow-hidden bg-[#181411] cursor-pointer text-left"
          >
            <div className="aspect-[16/11] overflow-hidden">
              <SafePhoto
                src={STORE_PHOTOS.interiorBedsheets}
                alt="Inside Sai Mehr showing brass chandeliers, cushions, hand-quilted throws, and table lamps"
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
            </div>
          </button>
        </div>
      </div>
    </section>
  );
}
