'use client';

import React, { useEffect, useState } from 'react';
import {
  X,
  BookOpen,
  CheckCircle2,
  HelpCircle,
  Info,
  ExternalLink,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import {
  ADMIN_GUIDE_SECTIONS,
  GuideSection,
  TAB_RELATED_GUIDE_SECTIONS,
  getGuideSectionForTab,
} from '@/lib/adminGuideData';

interface QuickGuideDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab: string;
  onOpenFullManual: (sectionId: string) => void;
}

export const QuickGuideDrawer: React.FC<QuickGuideDrawerProps> = ({
  isOpen,
  onClose,
  activeTab,
  onOpenFullManual,
}) => {
  const primarySection = getGuideSectionForTab(activeTab);
  const [selectedSectionId, setSelectedSectionId] = useState<string>(primarySection.id);

  // Whenever the active page changes or drawer opens, default to that page's exact guide
  useEffect(() => {
    setSelectedSectionId(getGuideSectionForTab(activeTab).id);
  }, [activeTab, isOpen]);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activeSection: GuideSection =
    ADMIN_GUIDE_SECTIONS.find((s) => s.id === selectedSectionId) || primarySection;

  const relatedIds = TAB_RELATED_GUIDE_SECTIONS[activeTab] || [primarySection.id];
  const relatedSections = relatedIds
    .map((id) => ADMIN_GUIDE_SECTIONS.find((s) => s.id === id))
    .filter((s): s is GuideSection => Boolean(s));

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="How-To User Guide">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200"
        aria-hidden="true"
      />

      {/* Slide-Over Panel */}
      <div className="relative z-10 w-full max-w-xl bg-tartan-card border-l-2 border-tartan-gold/60 shadow-2xl h-full flex flex-col animate-in slide-in-from-right duration-200">
        {/* Sticky Drawer Header */}
        <div className="p-5 sm:p-6 bg-gradient-to-r from-amber-950/70 via-tartan-navy to-tartan-card border-b border-tartan-border flex items-start justify-between gap-4 shrink-0">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-tartan-gold/15 border border-tartan-gold/40 text-tartan-gold text-[10px] font-extrabold uppercase tracking-wider">
                <BookOpen className="w-3 h-3" />
                <span>Quick How-To Guide</span>
              </span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${activeSection.badgeColor}`}
              >
                {activeSection.badge}
              </span>
            </div>
            <h3 className="text-lg sm:text-xl font-extrabold text-white font-serif leading-snug">
              {activeSection.title}
            </h3>
            <p className="text-xs text-gray-300 leading-relaxed">{activeSection.shortDesc}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close How-To Guide"
            className="p-2 rounded-xl bg-tartan-dark/90 hover:bg-slate-800 text-gray-300 hover:text-white border border-tartan-border transition shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Related Topic Quick Switcher (when page has multiple related guides, e.g. Bookings + Payments + Travel) */}
        {relatedSections.length > 1 && (
          <div className="px-5 sm:px-6 py-3 bg-tartan-dark/80 border-b border-tartan-border/70 flex items-center gap-2 overflow-x-auto shrink-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 shrink-0 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-tartan-gold" />
              Related:
            </span>
            {relatedSections.map((sec) => {
              const isSelected = sec.id === activeSection.id;
              // Trim leading emoji + number for clean compact pill label
              const compactLabel = sec.title.replace(/^[^\w]+/, '').split(':')[0];
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setSelectedSectionId(sec.id)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap transition shrink-0 ${
                    isSelected
                      ? 'bg-gold-gradient text-tartan-dark shadow'
                      : 'bg-tartan-navy text-gray-300 hover:text-white border border-tartan-border'
                  }`}
                >
                  {compactLabel.length > 34 ? `${compactLabel.slice(0, 34)}…` : compactLabel}
                </button>
              );
            })}
          </div>
        )}

        {/* Scrollable Steps & FAQ Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain p-5 sm:p-6 space-y-6">
          {/* Step-by-Step Instructions */}
          <div className="space-y-3.5">
            <h4 className="text-xs font-bold text-tartan-gold uppercase tracking-wider flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-tartan-gold" />
              <span>Step-by-Step Instructions</span>
            </h4>

            <div className="space-y-3">
              {activeSection.steps.map((step, idx) => (
                <div
                  key={idx}
                  className="bg-tartan-dark/80 rounded-2xl p-4 border border-tartan-border/70 space-y-2"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-lg bg-tartan-navy text-tartan-gold border border-tartan-accent/40 flex items-center justify-center font-bold text-xs shrink-0">
                      {idx + 1}
                    </span>
                    <h5 className="text-xs sm:text-sm font-bold text-white leading-snug">
                      {step.title}
                    </h5>
                  </div>
                  <p className="text-xs text-gray-200 leading-relaxed whitespace-pre-line pl-8">
                    {step.description}
                  </p>
                  {step.tip && (
                    <div className="ml-8 mt-1.5 bg-amber-500/10 border border-amber-500/30 rounded-xl p-2.5 text-[11px] text-amber-300 flex items-start gap-2">
                      <Info className="w-3.5 h-3.5 shrink-0 text-amber-400 mt-0.5" />
                      <span>
                        <strong>Pro Tip:</strong> {step.tip}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Common Questions */}
          {activeSection.faq && activeSection.faq.length > 0 && (
            <div className="space-y-3 pt-3 border-t border-tartan-border/70">
              <h4 className="text-xs font-bold text-tartan-gold uppercase tracking-wider flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4 text-tartan-gold" />
                <span>Common Questions</span>
              </h4>

              <div className="space-y-2.5">
                {activeSection.faq.map((item, idx) => (
                  <div
                    key={idx}
                    className="bg-tartan-navy/60 p-3.5 rounded-xl border border-tartan-border/60 space-y-1"
                  >
                    <p className="text-xs font-bold text-white flex items-start gap-1.5">
                      <span className="text-tartan-gold shrink-0">Q:</span>
                      <span>{item.q}</span>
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
        </div>

        {/* Sticky Footer Actions */}
        <div className="p-4 sm:p-5 bg-tartan-dark/95 border-t border-tartan-border flex flex-wrap items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenFullManual(activeSection.id);
            }}
            className="px-4 py-2.5 rounded-xl bg-tartan-navy hover:bg-slate-700 text-tartan-gold font-bold text-xs border border-tartan-accent/40 flex items-center gap-1.5 transition"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Open Full User Manual</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-gold-gradient text-tartan-dark font-extrabold text-xs uppercase tracking-wider shadow-md hover:brightness-110 transition flex items-center gap-1.5"
          >
            <span>Back to Page</span>
          </button>
        </div>
      </div>
    </div>
  );
};
