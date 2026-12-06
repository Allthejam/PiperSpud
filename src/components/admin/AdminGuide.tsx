'use client';

import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  CheckCircle2,
  Search,
  ArrowRight,
  ShieldCheck,
  HelpCircle,
  ChevronRight,
  ExternalLink,
  Info,
} from 'lucide-react';
import { ADMIN_GUIDE_SECTIONS } from '@/lib/adminGuideData';

interface AdminGuideProps {
  onNavigateTab?: (tab: string) => void;
  initialSectionId?: string;
}

export const AdminGuide: React.FC<AdminGuideProps> = ({ onNavigateTab, initialSectionId }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSectionId, setActiveSectionId] = useState<string>(initialSectionId || 'bookings');

  useEffect(() => {
    if (initialSectionId && ADMIN_GUIDE_SECTIONS.some((s) => s.id === initialSectionId)) {
      setActiveSectionId(initialSectionId);
    }
  }, [initialSectionId]);

  const guideSections = ADMIN_GUIDE_SECTIONS;

  const filteredSections = guideSections.filter((section) => {
    if (!section) return false;
    const q = (searchQuery || '').toLowerCase().trim();
    if (!q) return true;
    return (
      (section.title || '').toLowerCase().includes(q) ||
      (section.shortDesc || '').toLowerCase().includes(q) ||
      (section.steps || []).some(
        (s) =>
          s &&
          ((s.title || '').toLowerCase().includes(q) ||
            (s.description || '').toLowerCase().includes(q))
      ) ||
      (section.faq || []).some(
        (f) =>
          f &&
          ((f.q || '').toLowerCase().includes(q) || (f.a || '').toLowerCase().includes(q))
      )
    );
  });

  const activeSection =
    guideSections.find((s) => s.id === activeSectionId) || guideSections[0];

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* ── TOP HERO BANNER ── */}
      <div className="bg-gradient-to-r from-amber-950/60 via-tartan-navy to-tartan-card rounded-3xl p-6 sm:p-8 border border-tartan-accent/50 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-4 max-w-4xl">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-tartan-accent to-amber-700 flex items-center justify-center text-tartan-dark font-serif font-extrabold text-base shadow-md">
              📖
            </div>
            <div>
              <span className="text-xs font-bold text-tartan-gold uppercase tracking-wider">
                Spud&apos;s Easy PC &amp; Mobile Manual
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white font-serif">
                How to Run Your Website &amp; Diary
              </h2>
            </div>
          </div>

          <p className="text-sm text-gray-300 leading-relaxed">
            Welcome, Spud! This simple guide is written in plain English to show you step-by-step
            how everything works. Whether you are reviewing a wedding booking, logging an Outlook
            confirmation, waiving a travel surcharge, tracking PayPal deposit logs, using the Event
            Till, or replying in the Live Message Center, you will find simple 1-2-3 instructions
            below.
          </p>

          {/* Quick Search Bar */}
          <div className="pt-2 relative max-w-xl">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search guide (e.g. 'outlook', 'till', 'phone payments', 'resolved', 'paypal', 'travel')..."
              className="w-full bg-tartan-dark/95 border border-tartan-accent/50 rounded-2xl pl-11 pr-4 py-3 text-xs sm:text-sm text-white placeholder-gray-400 focus:outline-none focus:border-tartan-gold shadow-inner"
            />
            <Search className="w-4 h-4 text-tartan-gold absolute left-4 top-1/2 -translate-y-1/2" />
          </div>
        </div>
      </div>

      {/* ── QUICK CHEAT SHEET: "SPUD'S 3-STEP DAILY ROUTINE" ── */}
      <div className="bg-tartan-card rounded-3xl p-6 border border-tartan-border shadow-xl space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-tartan-gold" />
            <h3 className="text-lg font-bold text-white font-serif">
              Spud&apos;s 60-Second Daily Routine
            </h3>
          </div>
          <span className="text-xs text-gray-400">
            All you ever need to do in 3 quick steps:
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-tartan-dark/80 p-5 rounded-2xl border border-tartan-border/60 space-y-2 relative">
            <div className="w-8 h-8 rounded-full bg-gold-gradient text-tartan-dark font-extrabold text-sm flex items-center justify-center shadow">
              1
            </div>
            <h4 className="text-sm font-bold text-white">Check Booking Requests</h4>
            <p className="text-xs text-gray-300 leading-relaxed">
              Open <strong>Booking Approvals &amp; Deposits</strong>. Click &quot;Open Request &amp;
              Details&quot; to inspect music, dress, time slot, and venue distance.
            </p>
          </div>

          <div className="bg-tartan-dark/80 p-5 rounded-2xl border border-tartan-border/60 space-y-2 relative">
            <div className="w-8 h-8 rounded-full bg-gold-gradient text-tartan-dark font-extrabold text-sm flex items-center justify-center shadow">
              2
            </div>
            <h4 className="text-sm font-bold text-white">
              Approve (or Log Outlook Confirmation)
            </h4>
            <p className="text-xs text-gray-300 leading-relaxed">
              Click the golden Approve button to send a PayPal deposit link — or click{' '}
              <strong>Confirm Externally</strong> if you already confirmed the client via Outlook.
            </p>
          </div>

          <div className="bg-tartan-dark/80 p-5 rounded-2xl border border-tartan-border/60 space-y-2 relative">
            <div className="w-8 h-8 rounded-full bg-gold-gradient text-tartan-dark font-extrabold text-sm flex items-center justify-center shadow">
              3
            </div>
            <h4 className="text-sm font-bold text-white">Play the Pipes &amp; Celebrate! 🏴󠁧󠁢󠁳󠁣󠁴󠁿</h4>
            <p className="text-xs text-gray-300 leading-relaxed">
              When the deposit is received, PayPal logs the payment, receipts dispatch
              automatically, and the 7-day/1-day reminder watchdog takes care of the rest!
            </p>
          </div>
        </div>
      </div>

      {/* ── TWO-COLUMN GUIDE BROWSER ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Topic Selector Menu */}
        <div className="lg:col-span-4 space-y-2">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider px-2">
            Select a Guide Topic ({filteredSections.length}):
          </p>

          <div className="space-y-2">
            {filteredSections.map((sec) => {
              const Icon = sec.icon;
              const isSelected = activeSectionId === sec.id;

              return (
                <button
                  key={sec.id}
                  onClick={() => setActiveSectionId(sec.id)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all flex items-start justify-between gap-3 ${
                    isSelected
                      ? 'bg-gradient-to-r from-amber-950/60 to-tartan-navy border-tartan-gold shadow-lg shadow-amber-950/30 text-white'
                      : 'bg-tartan-card/80 border-tartan-border/70 hover:bg-tartan-navy text-gray-300 hover:text-white'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`p-2 rounded-xl shrink-0 mt-0.5 ${
                        isSelected
                          ? 'bg-gold-gradient text-tartan-dark font-bold'
                          : 'bg-slate-800 text-tartan-gold'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold leading-snug">{sec.title}</h4>
                      <p className="text-[11px] text-gray-400 line-clamp-1 mt-0.5">
                        {sec.shortDesc}
                      </p>
                    </div>
                  </div>
                  <ChevronRight
                    className={`w-4 h-4 shrink-0 mt-1 transition-transform ${
                      isSelected ? 'text-tartan-gold translate-x-0.5' : 'text-gray-500'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: Detailed Step-by-Step Instructions */}
        <div className="lg:col-span-8 bg-tartan-card rounded-3xl p-6 sm:p-8 border border-tartan-accent/40 shadow-2xl space-y-6">
          {/* Section Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-tartan-border/70 pb-5">
            <div className="space-y-1">
              <span
                className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${activeSection.badgeColor}`}
              >
                {activeSection.badge}
              </span>
              <h3 className="text-xl sm:text-2xl font-bold text-white font-serif mt-1">
                {activeSection.title}
              </h3>
              <p className="text-xs sm:text-sm text-gray-300">{activeSection.shortDesc}</p>
            </div>

            {/* Direct Jump to Tab Button */}
            {activeSection.targetTab && onNavigateTab && (
              <button
                onClick={() => onNavigateTab(activeSection.targetTab!)}
                className="px-5 py-2.5 bg-gold-gradient text-tartan-dark font-extrabold text-xs uppercase tracking-wider rounded-xl shadow hover:brightness-110 active:scale-95 transition-all flex items-center gap-2 shrink-0"
              >
                <span>Open This Section</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Numbered Steps List */}
          <div className="space-y-5">
            <h4 className="text-xs font-bold text-tartan-gold uppercase tracking-wider flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-tartan-gold" />
              <span>Step-by-Step Instructions:</span>
            </h4>

            <div className="space-y-4">
              {activeSection.steps.map((step, idx) => (
                <div
                  key={idx}
                  className="bg-tartan-dark/70 rounded-2xl p-5 border border-tartan-border/60 space-y-2"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-xl bg-tartan-navy text-tartan-gold border border-tartan-accent/40 flex items-center justify-center font-bold text-xs shrink-0">
                      {idx + 1}
                    </span>
                    <h5 className="text-sm font-bold text-white">{step.title}</h5>
                  </div>
                  <p className="text-xs text-gray-200 leading-relaxed whitespace-pre-line pl-10">
                    {step.description}
                  </p>
                  {step.tip && (
                    <div className="ml-10 mt-2 bg-amber-500/10 border border-amber-500/30 rounded-xl p-3 text-[11px] text-amber-300 flex items-start gap-2">
                      <Info className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
                      <span>
                        <strong>Pro Tip:</strong> {step.tip}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Frequently Asked Questions for this Topic */}
          {activeSection.faq && activeSection.faq.length > 0 && (
            <div className="space-y-3 pt-4 border-t border-tartan-border/60">
              <h4 className="text-xs font-bold text-tartan-gold uppercase tracking-wider flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4 text-tartan-gold" />
                <span>Common Questions Spud Asks:</span>
              </h4>

              <div className="space-y-3">
                {activeSection.faq.map((item, idx) => (
                  <div
                    key={idx}
                    className="bg-tartan-navy/50 p-4 rounded-xl border border-tartan-border/50 space-y-1"
                  >
                    <p className="text-xs font-bold text-white flex items-center gap-2">
                      <span className="text-tartan-gold">Q:</span> {item.q}
                    </p>
                    <p className="text-xs text-gray-300 pl-4 leading-relaxed">
                      <strong className="text-emerald-400">A: </strong>
                      {item.a}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Bottom Help Note */}
          <div className="pt-4 border-t border-tartan-border/60 flex items-center justify-between flex-wrap gap-3 text-xs text-gray-400">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-green-400" />
              <span>Everything auto-saves to Google Cloud Firestore in real time.</span>
            </span>
            <a
              href="/"
              className="text-tartan-gold hover:underline flex items-center gap-1 font-bold"
            >
              <span>Test on Live Website</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
