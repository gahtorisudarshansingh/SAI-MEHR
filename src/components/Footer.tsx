import React, { useState } from 'react';
import { BUSINESS } from '../data/business';

export function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [error, setError] = useState('');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="relative z-10 bg-[#12100e] text-[#f4efe6] border-t border-white/10 pt-20 pb-24">
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-16 border-b border-white/12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <p className="font-display text-[28px] tracking-[0.2em] uppercase text-white">
              {BUSINESS.name}
            </p>
            <p className="mt-3 text-[13px] leading-relaxed text-[#f4efe6]/62 max-w-xs">
              {BUSINESS.tagline} · Curated by {BUSINESS.owner} in Ludhiana, Punjab.
            </p>
          </div>

          {/* Navigation Column */}
          <div className="lg:col-span-3">
            <p className="text-[11px] tracking-[0.2em] uppercase text-[#c8a96b] mb-4">
              Explore
            </p>
            <nav aria-label="Footer navigation" className="flex flex-col gap-3 text-[13px] text-[#f4efe6]/75">
              <a href="#shop" className="hover:text-white transition-colors w-fit">
                The Collection
              </a>
              <a href="#lookbook" className="hover:text-white transition-colors w-fit">
                Editorial Lookbook
              </a>
              <a href="#festive" className="hover:text-white transition-colors w-fit">
                The Festive Capsule
              </a>
              <a href="#story" className="hover:text-white transition-colors w-fit">
                The Atelier Story
              </a>
              <a href="#reviews" className="hover:text-white transition-colors w-fit">
                Client Reviews
              </a>
              <a href="#visit" className="hover:text-white transition-colors w-fit">
                Visit Ludhiana
              </a>
            </nav>
          </div>

          {/* Private List Newsletter */}
          <div className="lg:col-span-5">
            <p className="text-[11px] tracking-[0.2em] uppercase text-[#c8a96b] mb-4">
              Private Preview List
            </p>
            <p className="text-[14px] leading-relaxed text-[#f4efe6]/68 max-w-md">
              Receive quiet seasonal invitations when new lighting, porcelain editions, and Diwali capsules arrive at the boutique.
            </p>

            {subscribed ? (
              <p
                role="status"
                className="mt-5 text-[13px] tracking-[0.06em] text-[#c8a96b]"
              >
                Thank you. You are on the Sai Mehr private list.
              </p>
            ) : (
              <form
                onSubmit={handleSubscribe}
                noValidate
                className="mt-5 flex flex-col sm:flex-row gap-3"
              >
                <label htmlFor="newsletter-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Enter your email"
                  className="flex-1 bg-transparent border-b border-white/30 px-1 py-2.5 text-[14px] text-white placeholder:text-white/40 focus:border-[#c8a96b] focus:outline-none"
                />
                <button
                  type="submit"
                  className="border border-white/35 px-7 py-2.5 text-[11px] tracking-[0.2em] uppercase text-white hover:bg-[#f4efe6] hover:text-[#12100e] hover:border-[#f4efe6] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Subscribe
                </button>
              </form>
            )}
            {error && (
              <p role="alert" className="mt-2 text-xs text-[#e38b7d]">
                {error}
              </p>
            )}
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[12px] text-[#f4efe6]/48">
          <p>
            © {new Date().getFullYear()} {BUSINESS.name} by {BUSINESS.owner}. All rights reserved.
          </p>
          <p className="tracking-[0.12em] uppercase text-[11px]">
            Ludhiana, Punjab
          </p>
        </div>
      </div>
    </footer>
  );
}
