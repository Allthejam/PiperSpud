'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { EditableElement } from './EditableElement';
import { Trophy, Heart, Sparkles, Calendar, ArrowRight, Award, CheckCircle2, Music, ExternalLink, ShieldCheck } from 'lucide-react';

export const ScottishWeddingAwardsCard: React.FC = () => {
  const [activeEmblem, setActiveEmblem] = useState<'winner' | 'finalist'>('winner');

  return (
    <section className="relative py-12 bg-gradient-to-b from-tartan-dark via-tartan-card to-tartan-dark border-y border-tartan-accent/40 overflow-hidden">
      {/* Background Celtic Tartan & Golden Glow Accents */}
      <div className="absolute -left-32 -top-32 w-80 h-80 bg-tartan-gold/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -right-32 -bottom-32 w-80 h-80 bg-tartan-accent/20 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Main Award Showcase Container */}
        <div className="relative rounded-3xl bg-gradient-to-br from-tartan-navy/95 via-tartan-card/90 to-tartan-dark/95 border-2 border-tartan-gold/60 shadow-2xl overflow-hidden p-6 sm:p-8 lg:p-10 ring-1 ring-tartan-gold/30">
          
          {/* Subtle Decorative Gold Corner Radiance */}
          <div className="absolute top-0 right-0 w-44 h-44 bg-gradient-to-bl from-tartan-gold/20 via-yellow-500/10 to-transparent pointer-events-none" />
          <div className="absolute -top-12 -right-12 w-32 h-32 bg-tartan-gold/25 rounded-full blur-2xl pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            
            {/* ================= LEFT COLUMN: Award Emblem Image Frame & Badges (5 cols) ================= */}
            <div className="lg:col-span-5 flex flex-col items-center text-center space-y-4">
              
              {/* Image Frame with Golden Glow */}
              <div className="relative group max-w-sm w-full">
                <div className="absolute -inset-1.5 bg-gradient-to-r from-tartan-gold via-yellow-400 to-amber-600 rounded-3xl blur-md opacity-50 group-hover:opacity-80 transition duration-500 animate-pulse" />
                
                <div className="relative rounded-2xl overflow-hidden bg-white border-2 border-tartan-gold shadow-2xl p-3">
                  
                  {activeEmblem === 'winner' ? (
                    <div>
                      <EditableElement
                        id="winner-badge-image"
                        isImage={true}
                        defaultImageUrl="/wedding-excellence-award-winner-2026.jpg"
                        defaultAlt="Wedding Excellence Award 2026 - Winner Presented to Spud The Piper"
                        className="w-full h-auto object-contain rounded-xl shadow-inner transition-transform duration-300 group-hover:scale-[1.02]"
                        section="awards"
                      />
                      
                      {/* Winner Ribbon Banner */}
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
                  ) : (
                    <div>
                      <EditableElement
                        id="swa-badge-image"
                        isImage={true}
                        defaultImageUrl="/scottish-wedding-awards-2027-finalist.jpg"
                        defaultAlt="The Scottish Wedding Awards 2027 Finalist - Spud the Piper"
                        className="w-full h-auto object-contain rounded-xl shadow-inner transition-transform duration-300 group-hover:scale-[1.02]"
                        section="awards"
                      />
                      
                      {/* SWA Finalist Ribbon */}
                      <div className="mt-2.5 pt-2 border-t border-amber-900/15 flex items-center justify-between text-[11px] text-amber-950 font-bold px-1">
                        <span className="flex items-center gap-1 text-amber-900">
                          <Award className="w-3.5 h-3.5 text-amber-700" />
                          14th Edition Oceanic Award
                        </span>
                        <span className="text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full uppercase tracking-wider font-extrabold text-[10px] border border-amber-300">
                          Finalist 2027
                        </span>
                      </div>
                    </div>
                  )}

                </div>
              </div>

              {/* Award Emblem Selector Pills */}
              <div className="flex items-center gap-2 p-1 bg-tartan-dark/90 rounded-xl border border-tartan-border text-xs">
                <button
                  type="button"
                  onClick={() => setActiveEmblem('winner')}
                  className={`px-3 py-1.5 rounded-lg font-bold transition flex items-center gap-1.5 text-[11px] ${
                    activeEmblem === 'winner'
                      ? 'bg-gold-gradient text-tartan-dark shadow-md'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <Trophy className="w-3.5 h-3.5" />
                  <span>Winner 2026 Crest</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveEmblem('finalist')}
                  className={`px-3 py-1.5 rounded-lg font-bold transition flex items-center gap-1.5 text-[11px] ${
                    activeEmblem === 'finalist'
                      ? 'bg-gold-gradient text-tartan-dark shadow-md'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <Award className="w-3.5 h-3.5" />
                  <span>SWA 2027 Finalist</span>
                </button>
              </div>

              {/* Verified Accreditations Citation */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-tartan-accent/20 border border-tartan-accent/50 text-tartan-gold text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-tartan-gold animate-pulse shrink-0" />
                <span>Award of Excellence Winner & Scottish Wedding Finalist</span>
              </div>
            </div>

            {/* ================= RIGHT COLUMN: Award Story, Dual Accolades, Quote & CTAs (7 cols) ================= */}
            <div className="lg:col-span-7 space-y-5 text-center lg:text-left">
              
              {/* Header Pills */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
                <span className="px-3 py-1 rounded-full bg-emerald-950/90 text-emerald-300 text-xs font-bold border border-emerald-600/60 uppercase tracking-wider inline-flex items-center gap-1.5 shadow-sm">
                  <Trophy className="w-3.5 h-3.5 text-emerald-400" />
                  Official Winner: Wedding Excellence Award 2026
                </span>
                <span className="px-3 py-1 rounded-full bg-amber-950/80 text-yellow-300 text-xs font-bold border border-yellow-700/60 uppercase tracking-wider inline-flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-yellow-400" />
                  Double Finalist: SWA 2027
                </span>
              </div>

              {/* Main Headline */}
              <div className="space-y-1.5">
                <EditableElement
                  id="swa-card-title"
                  tag="h2"
                  defaultContent="Award-Winning Scottish Wedding Piper"
                  className="text-2xl sm:text-4xl font-extrabold text-white font-serif tracking-tight leading-tight"
                  label="Award Showcase Title"
                  section="awards"
                />
                <EditableElement
                  id="swa-card-sub"
                  tag="p"
                  defaultContent="Calum 'Spud' Fraser has been officially awarded the prestigious Wedding Excellence Award 2026, alongside being shortlisted as a double finalist in The Scottish Wedding Awards 2027:"
                  className="text-sm sm:text-base text-gray-300 leading-relaxed"
                  label="Award Showcase Subtitle"
                  section="awards"
                />
              </div>

              {/* The Two Accolade Feature Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                
                {/* Accolade 1: Wedding Excellence Award 2026 (Winner) */}
                <div className="bg-gradient-to-br from-emerald-950/40 via-tartan-dark/95 to-tartan-dark/90 rounded-2xl p-4 border border-emerald-500/50 hover:border-emerald-400 transition-all text-left space-y-2 shadow-xl group">
                  <div className="flex items-center justify-between">
                    <div className="w-9 h-9 rounded-xl bg-emerald-900/50 text-emerald-300 flex items-center justify-center border border-emerald-500/40 group-hover:scale-110 transition-transform">
                      <Trophy className="w-4 h-4 text-emerald-400" />
                    </div>
                    <span className="text-[10px] text-emerald-300 font-extrabold uppercase tracking-wider bg-emerald-900/80 px-2 py-0.5 rounded border border-emerald-500/60">
                      ★ WINNER 2026
                    </span>
                  </div>

                  <EditableElement
                    id="swa-winner-title"
                    tag="h3"
                    defaultContent="Wedding Excellence Award 2026"
                    className="text-base font-bold text-white font-serif"
                    label="Winner Award Title"
                    section="awards"
                  />

                  <EditableElement
                    id="swa-winner-desc"
                    tag="p"
                    defaultContent="Presented directly to Spud The Piper by the Award of Excellence / E2 Media in national recognition of exceptional ceremony bagpiping, couple testimonials, and outstanding event professionalism."
                    className="text-xs text-gray-300 leading-relaxed"
                    label="Winner Award Description"
                    section="awards"
                  />
                </div>

                {/* Accolade 2: The Scottish Wedding Awards 2027 (Double Finalist) */}
                <div className="bg-gradient-to-br from-amber-950/40 via-tartan-dark/95 to-tartan-dark/90 rounded-2xl p-4 border border-tartan-gold/50 hover:border-tartan-gold transition-all text-left space-y-2 shadow-xl group">
                  <div className="flex items-center justify-between">
                    <div className="w-9 h-9 rounded-xl bg-tartan-accent/20 text-tartan-gold flex items-center justify-center border border-tartan-accent/40 group-hover:scale-110 transition-transform">
                      <Heart className="w-4 h-4 text-rose-400 fill-rose-400/20" />
                    </div>
                    <span className="text-[10px] text-yellow-300 font-extrabold uppercase tracking-wider bg-yellow-950/80 px-2 py-0.5 rounded border border-yellow-700/60">
                      SWA 2027 FINALIST
                    </span>
                  </div>

                  <EditableElement
                    id="swa-finalist-title"
                    tag="h3"
                    defaultContent="Couples' Choice & Piper of the Year"
                    className="text-base font-bold text-white font-serif"
                    label="Finalist Award Title"
                    section="awards"
                  />

                  <EditableElement
                    id="swa-finalist-desc"
                    tag="p"
                    defaultContent="Officially shortlisted in 2 top categories at the 14th Scottish Wedding Awards (Oceanic Events), recognizing master musicianship and overwhelming nominations from married couples."
                    className="text-xs text-gray-300 leading-relaxed"
                    label="Finalist Award Description"
                    section="awards"
                  />
                </div>

              </div>

              {/* Thank You Note & Quote */}
              <div className="bg-tartan-card/70 rounded-2xl p-3.5 border border-tartan-border/80 text-xs text-gray-300 italic text-left flex items-start gap-3">
                <span className="text-xl text-tartan-gold font-serif select-none shrink-0">&ldquo;</span>
                <div className="space-y-1">
                  <EditableElement
                    id="swa-thankyou-quote"
                    tag="p"
                    defaultContent="Winning the Wedding Excellence Award 2026 and being named a double finalist in the Scottish Wedding Awards is an incredible honour. A heartfelt thank you to all the wonderful couples, families, wedding planners, and castle venues who nominated and supported me!"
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
              <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-3">
                <Link
                  href="/booking"
                  className="px-6 py-3 rounded-xl bg-gold-gradient text-tartan-dark font-extrabold text-xs uppercase tracking-wider shadow-xl hover:brightness-110 transition-all flex items-center gap-2"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Check 2026/2027 Wedding Dates</span>
                </Link>

                <Link
                  href="/services"
                  className="px-5 py-3 rounded-xl bg-tartan-dark hover:bg-tartan-card text-white font-bold text-xs border border-tartan-border hover:border-tartan-accent transition-all flex items-center gap-2"
                >
                  <span>Explore Wedding Packages</span>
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
                  <span>Official Hall of Fame</span>
                </a>
              </div>

            </div>

          </div>

        </div>

      </div>
    </section>
  );
};
