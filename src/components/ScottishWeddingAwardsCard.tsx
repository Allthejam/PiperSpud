'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { EditableElement } from './EditableElement';
import {
  Trophy,
  Heart,
  Sparkles,
  Calendar,
  ArrowRight,
  Award,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Star,
  MapPin,
  Music,
} from 'lucide-react';

interface AwardSlide {
  id: string;
  tabLabel: string;
  badgeText: string;
  accentTheme: 'emerald' | 'purple' | 'amber';
}

const AWARD_SLIDES: AwardSlide[] = [
  {
    id: 'winner-2026',
    tabLabel: 'Winner 2026',
    badgeText: 'Official Winner',
    accentTheme: 'emerald',
  },
  {
    id: 'confetti-2027',
    tabLabel: 'Confetti 2027',
    badgeText: 'Finalist 2027',
    accentTheme: 'purple',
  },
  {
    id: 'swa-2027',
    tabLabel: 'SWA 2027',
    badgeText: 'Double Finalist',
    accentTheme: 'amber',
  },
];

export const ScottishWeddingAwardsCard: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const isProgrammaticScroll = useRef(false);

  const scrollToSlide = useCallback((index: number) => {
    const container = scrollContainerRef.current;
    const wrappedIndex = (index + AWARD_SLIDES.length) % AWARD_SLIDES.length;
    setActiveIndex(wrappedIndex);

    if (container) {
      isProgrammaticScroll.current = true;
      container.scrollTo({
        left: wrappedIndex * container.clientWidth,
        behavior: 'smooth',
      });
      window.setTimeout(() => {
        isProgrammaticScroll.current = false;
      }, 450);
    }
  }, []);

  const handleScroll = () => {
    if (isProgrammaticScroll.current) return;
    const container = scrollContainerRef.current;
    if (!container || container.clientWidth === 0) return;

    const newIndex = Math.round(container.scrollLeft / container.clientWidth);
    if (newIndex !== activeIndex && newIndex >= 0 && newIndex < AWARD_SLIDES.length) {
      setActiveIndex(newIndex);
    }
  };

  // Gentle auto-advance every 7.5s when user isn't hovering or interacting
  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      scrollToSlide(activeIndex + 1);
    }, 7500);
    return () => window.clearInterval(timer);
  }, [activeIndex, isPaused, scrollToSlide]);

  // Keep slide aligned on window resize
  useEffect(() => {
    const handleResize = () => {
      const container = scrollContainerRef.current;
      if (!container) return;
      container.scrollTo({
        left: activeIndex * container.clientWidth,
        behavior: 'auto',
      });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [activeIndex]);

  return (
    <section
      className="relative py-12 bg-gradient-to-b from-tartan-dark via-tartan-card to-tartan-dark border-y border-tartan-accent/40 overflow-hidden"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
    >
      {/* Background Celtic Tartan & Golden Glow Accents */}
      <div className="absolute -left-32 -top-32 w-80 h-80 bg-tartan-gold/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -right-32 -bottom-32 w-80 h-80 bg-tartan-accent/20 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Main Award Showcase Container */}
        <div className="relative rounded-3xl bg-gradient-to-br from-tartan-navy/95 via-tartan-card/90 to-tartan-dark/95 border-2 border-tartan-gold/60 shadow-2xl overflow-hidden p-5 sm:p-8 lg:p-10 ring-1 ring-tartan-gold/30">
          {/* Subtle Decorative Gold Corner Radiance */}
          <div className="absolute top-0 right-0 w-44 h-44 bg-gradient-to-bl from-tartan-gold/20 via-yellow-500/10 to-transparent pointer-events-none" />
          <div className="absolute -top-12 -right-12 w-32 h-32 bg-tartan-gold/25 rounded-full blur-2xl pointer-events-none" />

          {/* ================= TOP HEADER & CAROUSEL CONTROLS ================= */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 mb-6 border-b border-tartan-border/70">
            <div className="space-y-2 text-center md:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-tartan-accent/20 border border-tartan-accent/50 text-tartan-gold text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-tartan-gold animate-pulse shrink-0" />
                <span>Multi-Award-Winning Scottish Wedding Piper • 3 Accolades</span>
              </div>

              <EditableElement
                id="swa-card-title"
                tag="h2"
                defaultContent="Award-Winning Scottish Wedding Piper"
                className="text-2xl sm:text-4xl font-extrabold text-white font-serif tracking-tight leading-tight"
                label="Award Showcase Title"
                section="awards"
              />
            </div>

            {/* Quick-Jump Award Tabs & Prev/Next Arrows */}
            <div className="flex flex-wrap items-center justify-center md:justify-end gap-2">
              <div className="flex items-center gap-1 p-1 bg-tartan-dark/90 rounded-xl border border-tartan-border">
                {AWARD_SLIDES.map((slide, idx) => {
                  const isActive = activeIndex === idx;
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => {
                        setIsPaused(true);
                        scrollToSlide(idx);
                      }}
                      className={`px-3 py-1.5 rounded-lg font-bold transition text-[11px] flex items-center gap-1.5 ${
                        isActive
                          ? 'bg-gold-gradient text-tartan-dark shadow-md'
                          : 'text-gray-400 hover:text-white'
                      }`}
                    >
                      {idx === 0 && <Trophy className="w-3.5 h-3.5" />}
                      {idx === 1 && <Star className="w-3.5 h-3.5" />}
                      {idx === 2 && <Award className="w-3.5 h-3.5" />}
                      <span>{slide.tabLabel}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setIsPaused(true);
                    scrollToSlide(activeIndex - 1);
                  }}
                  aria-label="Previous award"
                  className="w-9 h-9 rounded-xl bg-tartan-dark/90 hover:bg-tartan-accent/30 border border-tartan-border hover:border-tartan-gold text-white flex items-center justify-center transition"
                >
                  <ChevronLeft className="w-4 h-4 text-tartan-gold" />
                </button>
                <span className="text-xs font-bold text-gray-300 tabular-nums px-1">
                  {activeIndex + 1} / {AWARD_SLIDES.length}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setIsPaused(true);
                    scrollToSlide(activeIndex + 1);
                  }}
                  aria-label="Next award"
                  className="w-9 h-9 rounded-xl bg-tartan-dark/90 hover:bg-tartan-accent/30 border border-tartan-border hover:border-tartan-gold text-white flex items-center justify-center transition"
                >
                  <ChevronRight className="w-4 h-4 text-tartan-gold" />
                </button>
              </div>
            </div>
          </div>

          {/* ================= SCROLLABLE HORIZONTAL CAROUSEL ================= */}
          <div className="relative">
            <div
              ref={scrollContainerRef}
              onScroll={handleScroll}
              className="flex overflow-x-auto snap-x snap-mandatory scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              role="region"
              aria-roledescription="carousel"
              aria-label="Spud The Piper Wedding Awards"
            >
              {/* -------------------- SLIDE 1: Wedding Excellence Award 2026 (Winner) -------------------- */}
              <div className="w-full shrink-0 snap-center px-0.5">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                  {/* Left: Crest Frame */}
                  <div className="lg:col-span-5 flex flex-col items-center">
                    <div className="relative group max-w-sm w-full">
                      <div className="absolute -inset-1.5 bg-gradient-to-r from-tartan-gold via-yellow-400 to-emerald-500 rounded-3xl blur-md opacity-45 group-hover:opacity-75 transition duration-500" />
                      <div className="relative rounded-2xl overflow-hidden bg-white border-2 border-tartan-gold shadow-2xl p-3">
                        <EditableElement
                          id="winner-badge-image"
                          isImage={true}
                          defaultImageUrl="/wedding-excellence-award-winner-2026.jpg"
                          defaultAlt="Wedding Excellence Award 2026 - Winner Presented to Spud The Piper"
                          className="w-full max-h-[340px] object-contain mx-auto rounded-xl transition-transform duration-300 group-hover:scale-[1.02]"
                          section="awards"
                        />
                        <div className="mt-2.5 pt-2 border-t border-amber-900/15 flex items-center justify-between text-[11px] text-amber-950 font-bold px-1">
                          <span className="flex items-center gap-1 text-amber-900">
                            <Trophy className="w-3.5 h-3.5 text-amber-600" />
                            Presented to Spud The Piper
                          </span>
                          <span className="text-emerald-700 bg-emerald-100/90 px-2 py-0.5 rounded-full uppercase tracking-wider font-extrabold text-[10px] border border-emerald-300">
                            ★ WINNER 2026
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right: Details */}
                  <div className="lg:col-span-7 space-y-5 text-center lg:text-left">
                    <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
                      <span className="px-3 py-1 rounded-full bg-emerald-950/90 text-emerald-300 text-xs font-bold border border-emerald-600/60 uppercase tracking-wider inline-flex items-center gap-1.5 shadow-sm">
                        <Trophy className="w-3.5 h-3.5 text-emerald-400" />
                        Official Winner • 2026
                      </span>
                      <span className="px-3 py-1 rounded-full bg-tartan-dark/90 text-tartan-gold text-xs font-semibold border border-tartan-border">
                        Award of Excellence / E2 Media
                      </span>
                    </div>

                    <div className="space-y-2">
                      <EditableElement
                        id="swa-winner-title"
                        tag="h3"
                        defaultContent="Wedding Excellence Award 2026"
                        className="text-2xl sm:text-3xl font-extrabold text-white font-serif"
                        label="Winner Award Title"
                        section="awards"
                      />
                      <EditableElement
                        id="swa-winner-desc"
                        tag="p"
                        defaultContent="Presented directly to Spud The Piper by the Award of Excellence / E2 Media in national recognition of exceptional ceremony bagpiping, glowing couple testimonials, and outstanding event professionalism."
                        className="text-sm sm:text-base text-gray-300 leading-relaxed"
                        label="Winner Award Description"
                        section="awards"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-left">
                      <div className="bg-emerald-950/30 rounded-2xl p-4 border border-emerald-500/40 space-y-1">
                        <div className="flex items-center gap-2 text-emerald-300 text-xs font-bold uppercase tracking-wider">
                          <Trophy className="w-4 h-4" />
                          <span>National Recognition</span>
                        </div>
                        <p className="text-xs text-gray-300 leading-relaxed">
                          Awarded for consistent 5-star wedding performances, ceremonial precision, and reliability across Scotland.
                        </p>
                      </div>
                      <div className="bg-tartan-dark/85 rounded-2xl p-4 border border-tartan-border space-y-1">
                        <div className="flex items-center gap-2 text-tartan-gold text-xs font-bold uppercase tracking-wider">
                          <ExternalLink className="w-4 h-4" />
                          <span>Official Hall of Fame</span>
                        </div>
                        <p className="text-xs text-gray-300 leading-relaxed">
                          Featured in the official E2 Media Award of Excellence digital publication.{' '}
                          <a
                            href="https://publication.e2mediaonline.co.uk/flip-book/27994/882178?disablelogs=1"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-tartan-gold underline hover:text-yellow-300 font-semibold"
                          >
                            View Publication →
                          </a>
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* -------------------- SLIDE 2: 11th Annual Scottish Confetti Wedding Awards 2027 (Finalist) -------------------- */}
              <div className="w-full shrink-0 snap-center px-0.5">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                  {/* Left: Confetti Certificate Frame */}
                  <div className="lg:col-span-5 flex flex-col items-center">
                    <div className="relative group max-w-sm w-full">
                      <div className="absolute -inset-1.5 bg-gradient-to-r from-purple-400 via-fuchsia-400 to-tartan-gold rounded-3xl blur-md opacity-45 group-hover:opacity-75 transition duration-500" />
                      <div className="relative rounded-2xl overflow-hidden bg-white border-2 border-purple-400/80 shadow-2xl p-3">
                        <EditableElement
                          id="confetti-badge-image"
                          isImage={true}
                          defaultImageUrl="/confetti-wedding-awards-2027-finalist.jpg"
                          defaultAlt="The 11th Annual Scottish Confetti Wedding Awards 2027 Finalist - Best Daytime Entertainment - Spud The Piper (Highlands)"
                          className="w-full max-h-[340px] object-contain mx-auto rounded-xl transition-transform duration-300 group-hover:scale-[1.02]"
                          section="awards"
                        />
                        <div className="mt-2.5 pt-2 border-t border-purple-900/15 flex items-center justify-between text-[11px] text-purple-950 font-bold px-1">
                          <span className="flex items-center gap-1 text-purple-900">
                            <Star className="w-3.5 h-3.5 text-purple-600" />
                            11th Annual Confetti Awards
                          </span>
                          <span className="text-purple-800 bg-purple-100 px-2 py-0.5 rounded-full uppercase tracking-wider font-extrabold text-[10px] border border-purple-300">
                            ★ FINALIST 2027
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right: Details */}
                  <div className="lg:col-span-7 space-y-5 text-center lg:text-left">
                    <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
                      <span className="px-3 py-1 rounded-full bg-purple-950/90 text-purple-200 text-xs font-bold border border-purple-500/60 uppercase tracking-wider inline-flex items-center gap-1.5 shadow-sm">
                        <Star className="w-3.5 h-3.5 text-fuchsia-300" />
                        Official Finalist • 2027
                      </span>
                      <span className="px-3 py-1 rounded-full bg-tartan-dark/90 text-purple-200 text-xs font-semibold border border-purple-700/60 inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-fuchsia-300" />
                        Spud The Piper (Highlands)
                      </span>
                    </div>

                    <div className="space-y-2">
                      <EditableElement
                        id="confetti-award-title"
                        tag="h3"
                        defaultContent="The 11th Annual Scottish Confetti Wedding Awards 2027"
                        className="text-2xl sm:text-3xl font-extrabold text-white font-serif"
                        label="Confetti Award Title"
                        section="awards"
                      />
                      <EditableElement
                        id="confetti-award-desc"
                        tag="p"
                        defaultContent="Proudly recognised as an Official Finalist in the 11th Annual Scottish Confetti Wedding Awards 2027 for Best Daytime Entertainment — celebrating unforgettable Highland piping that brings atmosphere, tradition, and joy to every wedding celebration."
                        className="text-sm sm:text-base text-gray-300 leading-relaxed"
                        label="Confetti Award Description"
                        section="awards"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-left">
                      <div className="bg-purple-950/35 rounded-2xl p-4 border border-purple-500/40 space-y-1">
                        <div className="flex items-center gap-2 text-purple-200 text-xs font-bold uppercase tracking-wider">
                          <Music className="w-4 h-4 text-fuchsia-300" />
                          <span>Best Daytime Entertainment</span>
                        </div>
                        <p className="text-xs text-gray-300 leading-relaxed">
                          Shortlisted for creating magical wedding atmospheres from guest arrival and ceremony marches to drinks receptions and top-table piping.
                        </p>
                      </div>
                      <div className="bg-tartan-dark/85 rounded-2xl p-4 border border-tartan-border space-y-1">
                        <div className="flex items-center gap-2 text-tartan-gold text-xs font-bold uppercase tracking-wider">
                          <MapPin className="w-4 h-4" />
                          <span>Representing the Highlands</span>
                        </div>
                        <p className="text-xs text-gray-300 leading-relaxed">
                          Officially listed as Spud The Piper (Highlands) in one of Scotland&apos;s longest-running and most respected wedding industry awards.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* -------------------- SLIDE 3: 14th Scottish Wedding Awards 2027 (Double Finalist) -------------------- */}
              <div className="w-full shrink-0 snap-center px-0.5">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                  {/* Left: SWA Crest Frame */}
                  <div className="lg:col-span-5 flex flex-col items-center">
                    <div className="relative group max-w-sm w-full">
                      <div className="absolute -inset-1.5 bg-gradient-to-r from-tartan-gold via-amber-400 to-yellow-600 rounded-3xl blur-md opacity-45 group-hover:opacity-75 transition duration-500" />
                      <div className="relative rounded-2xl overflow-hidden bg-white border-2 border-tartan-gold shadow-2xl p-3">
                        <EditableElement
                          id="swa-badge-image"
                          isImage={true}
                          defaultImageUrl="/scottish-wedding-awards-2027-finalist.jpg"
                          defaultAlt="The Scottish Wedding Awards 2027 Finalist - Spud the Piper"
                          className="w-full max-h-[340px] object-contain mx-auto rounded-xl transition-transform duration-300 group-hover:scale-[1.02]"
                          section="awards"
                        />
                        <div className="mt-2.5 pt-2 border-t border-amber-900/15 flex items-center justify-between text-[11px] text-amber-950 font-bold px-1">
                          <span className="flex items-center gap-1 text-amber-900">
                            <Award className="w-3.5 h-3.5 text-amber-700" />
                            14th Edition Oceanic Award
                          </span>
                          <span className="text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full uppercase tracking-wider font-extrabold text-[10px] border border-amber-300">
                            Double Finalist 2027
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right: Details */}
                  <div className="lg:col-span-7 space-y-5 text-center lg:text-left">
                    <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
                      <span className="px-3 py-1 rounded-full bg-amber-950/90 text-yellow-300 text-xs font-bold border border-yellow-700/60 uppercase tracking-wider inline-flex items-center gap-1.5">
                        <Award className="w-3.5 h-3.5 text-yellow-400" />
                        Double Finalist • SWA 2027
                      </span>
                      <span className="px-3 py-1 rounded-full bg-tartan-dark/90 text-tartan-gold text-xs font-semibold border border-tartan-border">
                        14th Edition • Oceanic Events
                      </span>
                    </div>

                    <div className="space-y-2">
                      <EditableElement
                        id="swa-finalist-title"
                        tag="h3"
                        defaultContent="The Scottish Wedding Awards 2027 — 2 Categories"
                        className="text-2xl sm:text-3xl font-extrabold text-white font-serif"
                        label="Finalist Award Title"
                        section="awards"
                      />
                      <EditableElement
                        id="swa-finalist-desc"
                        tag="p"
                        defaultContent="Officially shortlisted in 2 prestigious categories at the 14th Scottish Wedding Awards (Oceanic Events), recognizing master bagpiping musicianship and overwhelming nominations from married couples."
                        className="text-sm sm:text-base text-gray-300 leading-relaxed"
                        label="Finalist Award Description"
                        section="awards"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-left">
                      <div className="bg-amber-950/35 rounded-2xl p-4 border border-tartan-gold/40 space-y-1">
                        <div className="flex items-center gap-2 text-rose-300 text-xs font-bold uppercase tracking-wider">
                          <Heart className="w-4 h-4 text-rose-400 fill-rose-400/20" />
                          <span>Couples&apos; Choice Award</span>
                        </div>
                        <p className="text-xs text-gray-300 leading-relaxed">
                          Voted for directly by brides, grooms, and families who experienced Spud&apos;s warmth and ceremony piping first-hand.
                        </p>
                      </div>
                      <div className="bg-amber-950/35 rounded-2xl p-4 border border-tartan-gold/40 space-y-1">
                        <div className="flex items-center gap-2 text-yellow-300 text-xs font-bold uppercase tracking-wider">
                          <Award className="w-4 h-4 text-yellow-400" />
                          <span>Piper of the Year Award</span>
                        </div>
                        <p className="text-xs text-gray-300 leading-relaxed">
                          Shortlisted among Scotland&apos;s finest ceremonial pipers for musical excellence, presentation, and Highland heritage.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ================= CAROUSEL PAGINATION DOTS ================= */}
          <div className="flex items-center justify-center gap-2.5 pt-6">
            {AWARD_SLIDES.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => {
                  setIsPaused(true);
                  scrollToSlide(idx);
                }}
                aria-label={`Show ${slide.tabLabel}`}
                className={`h-2.5 rounded-full transition-all duration-300 ${
                  activeIndex === idx
                    ? 'w-8 bg-tartan-gold shadow-sm'
                    : 'w-2.5 bg-gray-600 hover:bg-gray-400'
                }`}
              />
            ))}
          </div>

          {/* ================= SHARED FOOTER: QUOTE & CALL TO ACTIONS ================= */}
          <div className="mt-6 pt-6 border-t border-tartan-border/70 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            {/* Thank You Note & Quote */}
            <div className="lg:col-span-7 bg-tartan-card/70 rounded-2xl p-4 border border-tartan-border/80 text-xs text-gray-300 italic text-left flex items-start gap-3">
              <span className="text-2xl text-tartan-gold font-serif select-none shrink-0 leading-none">&ldquo;</span>
              <div className="space-y-1">
                <EditableElement
                  id="swa-thankyou-quote"
                  tag="p"
                  defaultContent="Winning the Wedding Excellence Award 2026 and being named a finalist in both the Scottish Confetti Wedding Awards 2027 and the Scottish Wedding Awards 2027 is an incredible honour. A heartfelt thank you to every couple, family, and venue who nominated and supported me!"
                  className="text-xs text-gray-200 leading-relaxed"
                  label="Spud's Thank You Quote"
                  section="awards"
                />
                <span className="text-[11px] font-bold text-tartan-gold not-italic block">
                  — Calum &quot;Spud&quot; Fraser • Multi-Award-Winning Scottish Piper
                </span>
              </div>
            </div>

            {/* Call to Actions */}
            <div className="lg:col-span-5 flex flex-wrap items-center justify-center lg:justify-end gap-2.5">
              <Link
                href="/booking"
                className="px-5 py-3 rounded-xl bg-gold-gradient text-tartan-dark font-extrabold text-xs uppercase tracking-wider shadow-xl hover:brightness-110 transition-all flex items-center gap-2"
              >
                <Calendar className="w-4 h-4" />
                <span>Check 2026/2027 Dates</span>
              </Link>

              <Link
                href="/services"
                className="px-4 py-3 rounded-xl bg-tartan-dark hover:bg-tartan-card text-white font-bold text-xs border border-tartan-border hover:border-tartan-accent transition-all flex items-center gap-1.5"
              >
                <span>Wedding Packages</span>
                <ArrowRight className="w-3.5 h-3.5 text-tartan-gold" />
              </Link>

              <a
                href="https://publication.e2mediaonline.co.uk/flip-book/27994/882178?disablelogs=1"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-3 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-gray-300 hover:text-white font-semibold text-xs border border-slate-700 transition-all flex items-center gap-1.5"
                title="View Official Award of Excellence Publication"
              >
                <ExternalLink className="w-3.5 h-3.5 text-tartan-gold" />
                <span>Hall of Fame</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
