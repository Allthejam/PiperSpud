'use client';

import React, { useState } from 'react';
import { BookingEvent } from '@/types/spud';
import { useApp } from '@/context/AppContext';
import {
  X,
  RotateCcw,
  CheckCircle2,
  Mail,
  Calendar,
  Loader2,
  CreditCard,
  AlertCircle,
} from 'lucide-react';

interface ReinstateBookingModalProps {
  booking: BookingEvent;
  isOpen: boolean;
  onClose: () => void;
}

export const ReinstateBookingModal: React.FC<ReinstateBookingModalProps> = ({
  booking,
  isOpen,
  onClose,
}) => {
  const { reinstateAndApproveBooking } = useApp();
  const [sendApologyEmail, setSendApologyEmail] = useState(true);
  const [includePaymentLink, setIncludePaymentLink] = useState(false);
  const [customNote, setCustomNote] = useState(
    'So sorry for the accidental click on our new system — as discussed, your booking is fully approved and safely in Spud\'s calendar!'
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleConfirmReinstate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await reinstateAndApproveBooking(booking.id, {
        sendApologyEmail,
        includePaymentLink,
        customNote,
      });
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="bg-tartan-card border-2 border-emerald-500/60 rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 sm:p-6 bg-gradient-to-r from-emerald-950/80 via-tartan-navy to-tartan-card border-b border-tartan-border flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 flex items-center justify-center shrink-0">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white font-serif">
                Reinstate, Approve &amp; Send Apology
              </h3>
              <p className="text-xs text-emerald-200/90 mt-0.5">
                Correct an accidental decline, add back to Spud&apos;s calendar, and reassure the client.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-tartan-dark hover:bg-slate-800 text-gray-400 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleConfirmReinstate} className="p-5 sm:p-6 space-y-4">
          {/* Booking Summary */}
          <div className="bg-tartan-dark/85 rounded-2xl p-3.5 border border-tartan-border text-xs space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-gray-400">Client:</span>
              <span className="font-bold text-white">{booking.clientName}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-gray-400">Email:</span>
              <span className="font-semibold text-tartan-gold truncate">{booking.clientEmail}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-gray-400">Event &amp; Date:</span>
              <span className="font-bold text-emerald-300 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {booking.eventType} • {booking.date} ({booking.timeSlot})
              </span>
            </div>
          </div>

          {/* Send Apology Email Checkbox */}
          <label className="flex items-start gap-3 p-3.5 rounded-2xl bg-emerald-950/30 border border-emerald-500/40 cursor-pointer hover:border-emerald-400 transition">
            <input
              type="checkbox"
              checked={sendApologyEmail}
              onChange={(e) => setSendApologyEmail(e.target.checked)}
              className="mt-0.5 rounded border-emerald-500 text-emerald-500 focus:ring-emerald-500"
            />
            <div className="space-y-0.5">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-emerald-400" />
                Send Apology &amp; Calendar Confirmation Email via Brevo
              </span>
              <p className="text-[11px] text-gray-300 leading-relaxed">
                Emails <strong>{booking.clientEmail}</strong> apologising for the accidental decline and confirming their booking is approved and added to Spud&apos;s calendar.
              </p>
            </div>
          </label>

          {sendApologyEmail && (
            <>
              {/* Optional Personal Note */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-tartan-gold block">
                  Personal Apology Note (Included in Email):
                </label>
                <textarea
                  rows={3}
                  value={customNote}
                  onChange={(e) => setCustomNote(e.target.value)}
                  placeholder="Write a warm personal message..."
                  className="w-full rounded-xl bg-tartan-dark border border-tartan-border px-3.5 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-tartan-gold"
                />
              </div>

              {/* Optional Payment Link Toggle */}
              <label className="flex items-start gap-3 p-3 rounded-xl bg-tartan-dark/70 border border-tartan-border cursor-pointer hover:border-tartan-gold/50 transition">
                <input
                  type="checkbox"
                  checked={includePaymentLink}
                  onChange={(e) => setIncludePaymentLink(e.target.checked)}
                  className="mt-0.5 rounded border-gray-500 text-tartan-gold focus:ring-tartan-gold"
                />
                <div className="space-y-0.5">
                  <span className="text-xs font-semibold text-gray-200 flex items-center gap-1.5">
                    <CreditCard className="w-3.5 h-3.5 text-tartan-gold" />
                    Include Online Deposit Payment Link
                  </span>
                  <p className="text-[11px] text-gray-400">
                    Tick this if the client still needs to pay their deposit online. Leave unticked if Spud already arranged payment directly.
                  </p>
                </div>
              </label>
            </>
          )}

          {!booking.clientEmail && sendApologyEmail && (
            <div className="flex items-center gap-2 text-[11px] text-amber-300 bg-amber-950/50 border border-amber-600/40 rounded-xl p-2.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>This booking has no client email address saved, so no email can be sent.</span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-tartan-border/70">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2.5 rounded-xl bg-tartan-dark hover:bg-slate-800 text-gray-300 text-xs font-semibold border border-tartan-border transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 hover:brightness-110 text-white font-extrabold text-xs uppercase tracking-wider shadow-lg flex items-center gap-2 transition disabled:opacity-60"
            >
              {isSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <CheckCircle2 className="w-4 h-4" />
              )}
              <span>
                {sendApologyEmail
                  ? 'Approve, Add to Calendar & Send Apology'
                  : 'Approve & Add to Calendar'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
