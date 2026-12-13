'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { 
  BookOpenCheck, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  Mail, 
  CreditCard, 
  Search, 
  Filter, 
  Calendar, 
  MapPin, 
  Trash2,
  ExternalLink,
  Sparkles,
  Phone,
  Music,
  Eye,
  MessageSquare,
  History,
  Shield,
  Tag,
  Compass,
  AlertCircle,
  BellRing,
  PoundSterling,
  Send,
  Building2,
  Link2,
  Check,
  RotateCcw
} from 'lucide-react';
import { BookingEvent, BookingStatus } from '@/types/spud';
import { BookingDetailModal } from '@/components/admin/BookingDetailModal';
import { ManualDepositModal } from '@/components/admin/ManualDepositModal';
import { OutlookConfirmModal } from '@/components/admin/OutlookConfirmModal';
import { ReinstateBookingModal } from '@/components/admin/ReinstateBookingModal';

export const AdminBookings: React.FC = () => {
  const { 
    bookings, 
    services,
    approveBooking, 
    rejectBooking, 
    revertDeclinedBooking,
    deleteBooking, 
    markRemainingBalancePaid,
    sendSevenDayReminder,
    sendOneDayReminder,
    openBrevoPreview, 
    openPayPalModal 
  } = useApp();

  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBookingForModal, setSelectedBookingForModal] = useState<BookingEvent | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedBookingForManualDeposit, setSelectedBookingForManualDeposit] = useState<BookingEvent | null>(null);
  const [isManualDepositOpen, setIsManualDepositOpen] = useState(false);
  const [selectedBookingForOutlook, setSelectedBookingForOutlook] = useState<BookingEvent | null>(null);
  const [isOutlookModalOpen, setIsOutlookModalOpen] = useState(false);
  const [selectedBookingForReinstate, setSelectedBookingForReinstate] = useState<BookingEvent | null>(null);
  const [isReinstateModalOpen, setIsReinstateModalOpen] = useState(false);
  const [copiedBookingId, setCopiedBookingId] = useState<string | null>(null);
  const [actionFeedback, setActionFeedback] = useState<string>('');

  const safeBookings = bookings || [];
  const filteredBookings = safeBookings
    .filter(b => {
      if (!b) return false;
      let matchesStatus = true;
      if (filterStatus === 'balance_due') {
        matchesStatus = b.status === 'deposit_paid' && !b.remainingBalancePaid;
      } else if (filterStatus !== 'all') {
        matchesStatus = b.status === filterStatus;
      }

      const q = (searchTerm || '').toLowerCase();
      const matchesSearch = 
        (b.clientName || '').toLowerCase().includes(q) ||
        (b.venueName || '').toLowerCase().includes(q) ||
        (b.eventType || '').toLowerCase().includes(q) ||
        (b.clientEmail || '').toLowerCase().includes(q) ||
        (b.venuePostcode || '').toLowerCase().includes(q) ||
        (b.specialTunes || []).some(t => t.toLowerCase().includes(q));
      return matchesStatus && matchesSearch;
    })
    .sort((a, b) => {
      const timeA = new Date(a.createdAt || a.date || 0).getTime() || 0;
      const timeB = new Date(b.createdAt || b.date || 0).getTime() || 0;
      return timeB - timeA;
    });

  const getBookingDisplayPricing = (bk: BookingEvent) => {
    // If deposit is already paid, or booking is completed/cancelled, or custom pricing was explicitly saved, use stored prices
    const isSettled = bk.status === 'deposit_paid' || bk.status === 'completed' || bk.status === 'cancelled';
    if (isSettled || bk.isCustomPriceSet) {
      const remaining = bk.remainingBalancePaid 
        ? 0 
        : (bk.remainingBalance !== undefined ? bk.remainingBalance : Math.max(0, bk.estimatedPrice - (bk.depositAmount || 0)));
      return {
        totalFee: bk.estimatedPrice,
        deposit: bk.depositAmountPaid || bk.depositAmount,
        remainingBalance: remaining,
        isLiveSynced: false
      };
    }

    // Match with live service package
    const clean = (bk.eventType || '').trim().toLowerCase();
    const matched = (services || []).find(s => 
      s.title.toLowerCase() === clean ||
      s.slug.toLowerCase() === clean ||
      clean.includes(s.title.toLowerCase()) ||
      s.title.toLowerCase().includes(clean)
    );

    if (matched && matched.basePrice !== undefined) {
      const travel = bk.travelWaived ? 0 : (bk.travelExpense || 0);
      const surcharge = bk.customSurcharge || 0;
      const discount = bk.discountAmount || 0;
      const totalFee = Math.max(0, matched.basePrice + travel + surcharge - discount);
      const deposit = matched.depositAmount !== undefined ? matched.depositAmount : (bk.depositAmount || 80);
      const remainingBalance = Math.max(0, totalFee - deposit);
      const hasChanged = totalFee !== bk.estimatedPrice || deposit !== bk.depositAmount;
      return {
        totalFee,
        deposit,
        remainingBalance,
        isLiveSynced: hasChanged
      };
    }

    const fallbackRemaining = Math.max(0, bk.estimatedPrice - (bk.depositAmount || 0));
    return {
      totalFee: bk.estimatedPrice,
      deposit: bk.depositAmount,
      remainingBalance: fallbackRemaining,
      isLiveSynced: false
    };
  };

  const handleOpenDetailModal = (booking: BookingEvent) => {
    setSelectedBookingForModal(booking);
    setIsDetailModalOpen(true);
  };

  const handleMarkBalancePaid = async (e: React.MouseEvent, bk: BookingEvent) => {
    e.stopPropagation();
    const pricing = getBookingDisplayPricing(bk);
    const remainingAmt = bk.remainingBalancePaid 
      ? 0 
      : (bk.remainingBalance !== undefined ? bk.remainingBalance : pricing.remainingBalance);
    
    if (confirm(`Confirm receipt of remaining balance £${remainingAmt}.00 for ${bk.clientName}? This will issue an official full settlement receipt via Brevo.`)) {
      await markRemainingBalancePaid(bk.id);
      setActionFeedback(`Full balance for ${bk.clientName} confirmed as paid!`);
      setTimeout(() => setActionFeedback(''), 4000);
    }
  };

  const handleSendSevenDayReminder = async (e: React.MouseEvent, bk: BookingEvent) => {
    e.stopPropagation();
    await sendSevenDayReminder(bk.id);
    setActionFeedback(`7-Day Event & Balance reminder dispatched to ${bk.clientName} and Spud's alert email!`);
    setTimeout(() => setActionFeedback(''), 4000);
  };

  const handleSendOneDayReminder = async (e: React.MouseEvent, bk: BookingEvent) => {
    e.stopPropagation();
    await sendOneDayReminder(bk.id);
    setActionFeedback(`1-Day Final Gig Briefing dispatched to Spud and client!`);
    setTimeout(() => setActionFeedback(''), 4000);
  };

  const handleCopyPaymentLink = (e: React.MouseEvent, bk: BookingEvent) => {
    e.stopPropagation();
    const url = typeof window !== 'undefined' 
      ? `${window.location.origin}/pay?id=${bk.id}` 
      : `https://spudthepiper.com/pay?id=${bk.id}`;
    
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    setCopiedBookingId(bk.id);
    setActionFeedback(`Deposit payment link for ${bk.clientName} copied to clipboard!`);
    setTimeout(() => {
      setCopiedBookingId(null);
      setActionFeedback('');
    }, 3500);
  };

  const handleOpenManualDeposit = (e: React.MouseEvent, bk: BookingEvent) => {
    e.stopPropagation();
    setSelectedBookingForManualDeposit(bk);
    setIsManualDepositOpen(true);
  };

  // Re-synchronize selected modal booking when bookings state changes
  const currentModalBooking = selectedBookingForModal 
    ? safeBookings.find(b => b.id === selectedBookingForModal.id) || selectedBookingForModal
    : null;

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white font-serif">Booking Approvals, Deposits & Payment Logs</h2>
          <p className="text-xs text-gray-400">Review requests, track PayPal deposit logs, manage remaining balance settlements, and trigger event reminders</p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-emerald-400 bg-emerald-950/70 px-3 py-1.5 rounded-xl border border-emerald-800/80 font-bold flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            Firestore Live Sync
          </span>
          <span className="text-xs text-gray-300 font-bold bg-tartan-card px-3 py-1.5 rounded-xl border border-tartan-border">
            Total Inquiries: <strong className="text-tartan-gold">{bookings.length}</strong>
          </span>
        </div>
      </div>

      {actionFeedback && (
        <div className="p-3 bg-emerald-950/90 border border-emerald-500 text-emerald-300 text-xs rounded-2xl flex items-center gap-2 shadow-lg animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span className="font-semibold">{actionFeedback}</span>
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="bg-tartan-card rounded-2xl p-4 border border-tartan-border flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by client, venue, tune, or postcode..."
            className="w-full bg-tartan-dark border border-tartan-border rounded-xl pl-9 pr-4 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-tartan-accent"
          />
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
        </div>

        <div className="flex items-center gap-2 flex-wrap w-full md:w-auto">
          {[
            { id: 'all', label: 'All' },
            { id: 'pending', label: 'Pending' },
            { id: 'approved', label: 'Approved' },
            { id: 'deposit_paid', label: 'Deposit Paid (Locked)' },
            { id: 'balance_due', label: 'Balance Outstanding' },
            { id: 'cancelled', label: 'Declined' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterStatus(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all uppercase tracking-wider ${
                filterStatus === tab.id
                  ? 'bg-gold-gradient text-tartan-dark shadow'
                  : 'bg-tartan-navy text-gray-300 hover:bg-slate-700 border border-tartan-border'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Bookings Table / Card List */}
      <div className="space-y-4">
        {filteredBookings.length === 0 ? (
          <div className="p-12 text-center bg-tartan-card rounded-3xl border border-tartan-border text-gray-400 text-xs space-y-3 shadow-xl">
            <div className="w-12 h-12 rounded-2xl bg-tartan-dark flex items-center justify-center mx-auto text-tartan-gold border border-tartan-border">
              <Calendar className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-bold text-white font-serif">No Bookings Found</h4>
            <p className="max-w-md mx-auto text-gray-400 leading-relaxed">
              {bookings.length === 0 
                ? 'When clients submit booking inquiries on the website or checkout, they will appear here instantly with full event logistics, requested tunes, and approval actions.'
                : 'No bookings match your current search or filter query.'}
            </p>
          </div>
        ) : (
          filteredBookings.map((bk: BookingEvent) => {
            const isPending = bk.status === 'pending';
            const isApproved = bk.status === 'approved';
            const isPaid = bk.status === 'deposit_paid';
            const isCancelled = bk.status === 'cancelled';

            const pricingInfo = getBookingDisplayPricing(bk);
            const remainingBalance = pricingInfo.remainingBalance;

            let statusBadge = (
              <span className="bg-amber-950/80 text-yellow-300 border border-yellow-800 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase flex items-center gap-1">
                <Clock className="w-3 h-3" />
                <span>Pending Approval</span>
              </span>
            );
            if (isApproved) {
              statusBadge = (
                <span className="bg-blue-950/80 text-blue-300 border border-blue-800 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase flex items-center gap-1">
                  <Mail className="w-3 h-3" />
                  <span>Approved • Deposit Pending</span>
                </span>
              );
            } else if (isPaid) {
              statusBadge = (
                <span className="bg-green-950/80 text-green-300 border border-green-800 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Deposit Paid • Locked</span>
                </span>
              );
            } else if (isCancelled) {
              statusBadge = (
                <span className="bg-red-950/80 text-red-300 border border-red-800 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase">
                  Declined
                </span>
              );
            }

            return (
              <div
                key={bk.id}
                className="bg-tartan-card rounded-3xl p-6 border border-tartan-border shadow-xl space-y-4 hover:border-tartan-accent/60 transition-all cursor-pointer"
                onClick={() => handleOpenDetailModal(bk)}
              >
                {/* Header Row */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-tartan-border/60 pb-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h3 className="text-lg font-bold text-white font-serif">{bk.clientName}</h3>
                      {statusBadge}
                      {bk.remainingBalancePaid && (
                        <span className="bg-emerald-950 text-emerald-300 border border-emerald-700 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Balance Fully Settled</span>
                        </span>
                      )}
                      {bk.travelWaived && (
                        <span className="bg-emerald-950 text-emerald-300 border border-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                          Travel Fee Waived
                        </span>
                      )}
                      {(bk.messages?.length || 0) > 0 && (
                        <span className="bg-blue-950/80 text-blue-300 border border-blue-800 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                          <MessageSquare className="w-3 h-3" />
                          <span>{bk.messages?.length} msgs</span>
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-tartan-gold font-serif">{bk.eventType}</p>
                  </div>

                  <div className="flex items-center gap-4 text-xs">
                    <div className="text-left lg:text-right">
                      <div className="flex items-center gap-1 justify-start lg:justify-end">
                        <span className="text-xs text-gray-400">Total Fee:</span>
                        {pricingInfo.isLiveSynced && (
                          <span className="text-[9px] font-bold text-emerald-400 bg-emerald-950/90 px-1.5 py-0.5 rounded border border-emerald-750" title="Reading updated live package rate from database">
                            ⚡ Live
                          </span>
                        )}
                      </div>
                      <p className="text-base font-bold text-white">£{pricingInfo.totalFee}.00</p>
                    </div>
                    <div className="text-left lg:text-right">
                      <div className="flex items-center gap-1 justify-start lg:justify-end">
                        <span className="text-xs text-gray-400">Deposit:</span>
                        {pricingInfo.isLiveSynced && (
                          <span className="text-[9px] font-bold text-emerald-400 bg-emerald-950/90 px-1.5 py-0.5 rounded border border-emerald-750" title="Reading updated live package rate from database">
                            ⚡ Live
                          </span>
                        )}
                      </div>
                      <p className="text-base font-bold text-tartan-gold">£{pricingInfo.deposit}.00</p>
                    </div>
                    {isPaid && (
                      <div className="text-left lg:text-right">
                        <span className="text-xs text-gray-400">Remaining Balance:</span>
                        <p className={`text-base font-bold ${bk.remainingBalancePaid ? 'text-emerald-400' : 'text-amber-400'}`}>
                          £{remainingBalance}.00
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* PROMINENT PAYMENT LOGS & REMAINING BALANCE OVERVIEW (When Deposit is Paid) */}
                {isPaid && (
                  <div className="bg-gradient-to-r from-tartan-dark via-tartan-navy to-tartan-dark p-4 rounded-2xl border border-tartan-gold/50 shadow-md space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-tartan-border/60 pb-2.5">
                      <div className="flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-tartan-gold" />
                        <span className="text-xs font-bold text-white uppercase tracking-wider">
                          Live Payment Status & Transaction Logs
                        </span>
                      </div>
                      <span className="text-[11px] text-gray-400 font-mono">
                        Ref: #{bk.paypalOrderId || 'PP-TX-CONFIRMED'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                      
                      {/* Deposit Paid Details */}
                      <div className="bg-emerald-950/40 p-3 rounded-xl border border-emerald-800/60 space-y-1">
                        <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Deposit Received</span>
                        </span>
                        <p className="text-sm font-extrabold text-white">
                          £{bk.depositAmountPaid || bk.depositAmount}.00 <span className="text-xs font-normal text-emerald-300">via {bk.depositPaymentMethod || 'PayPal'}</span>
                        </p>
                        <p className="text-[11px] text-gray-300">
                          Paid on: {bk.depositPaidAt ? new Date(bk.depositPaidAt).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Confirmed'}
                        </p>
                      </div>

                      {/* Remaining Balance & Due Date */}
                      <div className={`p-3 rounded-xl border space-y-1 ${
                        bk.remainingBalancePaid 
                          ? 'bg-emerald-950/40 border-emerald-800/60 text-emerald-300' 
                          : 'bg-amber-950/40 border-amber-700/60 text-amber-200'
                      }`}>
                        <span className="text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 text-tartan-gold">
                          <PoundSterling className="w-3 h-3" />
                          <span>Remaining Balance</span>
                        </span>
                        <p className="text-sm font-extrabold text-white">
                          {bk.remainingBalancePaid ? '£0.00' : `£${remainingBalance}.00`}
                          <span className={`text-xs font-semibold ml-1.5 ${bk.remainingBalancePaid ? 'text-emerald-400' : 'text-amber-400'}`}>
                            {bk.remainingBalancePaid ? '(Fully Settled)' : '(Due 1 Day Before Event)'}
                          </span>
                        </p>
                        <p className="text-[11px] text-gray-300">
                          {bk.remainingBalancePaid 
                            ? `Settled on ${bk.remainingBalancePaidAt ? new Date(bk.remainingBalancePaidAt).toLocaleDateString('en-GB') : 'Event'}`
                            : `Due by: ${bk.balanceDueDate ? new Date(bk.balanceDueDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Day prior to event'}`}
                        </p>
                      </div>

                      {/* Automated Reminder Dispatches */}
                      <div className="bg-tartan-navy/70 p-3 rounded-xl border border-tartan-border space-y-1.5">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1">
                          <BellRing className="w-3 h-3 text-tartan-gold" />
                          <span>Reminder Alerts</span>
                        </span>
                        <div className="flex flex-col gap-1 text-[11px]">
                          <span className={bk.sevenDayReminderSent ? 'text-emerald-400 font-semibold' : 'text-gray-400'}>
                            {bk.sevenDayReminderSent ? '✓ 7-Day Reminder Dispatched' : '○ 7-Day Reminder (Auto: 7d before)'}
                          </span>
                          <span className={bk.oneDayReminderSent ? 'text-emerald-400 font-semibold' : 'text-gray-400'}>
                            {bk.oneDayReminderSent ? '✓ 1-Day Final Briefing Sent' : '○ 1-Day Gig Briefing (Auto: 1d before)'}
                          </span>
                        </div>
                      </div>

                    </div>
                  </div>
                )}

                {/* Details Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs text-gray-300 bg-tartan-dark/70 p-4 rounded-2xl border border-tartan-border/50">
                  <div>
                    <span className="text-gray-500 font-semibold block">Date & Preferred Time Slot:</span>
                    <strong className="text-white text-sm block">{bk.date}</strong>
                    <span className="text-tartan-gold font-medium inline-flex items-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3 text-tartan-gold" />
                      <span>{bk.timeSlot}</span>
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500 font-semibold block">Venue & Postcode:</span>
                    <strong className="text-white text-sm block">{bk.venueName}</strong>
                    <span className="text-gray-400 font-mono text-[11px]">{bk.venuePostcode || 'Postcode not specified'}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 font-semibold block">Highland Attire:</span>
                    <strong className="text-white">{bk.tartanChoice}</strong>
                  </div>
                  <div>
                    <span className="text-gray-500 font-semibold block">Contact & Preference:</span>
                    <span className="text-white block">{bk.clientPhone} • {bk.clientEmail}</span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-tartan-gold font-medium mt-0.5">
                      {bk.preferredContactMethod === 'telephone' ? (
                        <>
                          <Phone className="w-3 h-3 text-emerald-400" />
                          <span>Prefers Telephone</span>
                        </>
                      ) : (
                        <>
                          <Mail className="w-3 h-3 text-tartan-gold" />
                          <span>Prefers Email</span>
                        </>
                      )}
                    </span>
                  </div>
                </div>

                {/* Requested Bagpipe Tunes Preview Badge */}
                <div className="bg-tartan-dark/50 p-3 rounded-xl border border-tartan-border/70 flex items-center justify-between gap-3 text-xs flex-wrap">
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <Music className="w-4 h-4 text-tartan-gold shrink-0" />
                    <span className="text-gray-400 font-semibold shrink-0">Requested Tunes:</span>
                    {(!bk.specialTunes || bk.specialTunes.length === 0) ? (
                      <span className="text-gray-400 italic">Standard Scottish bagpipe repertoire</span>
                    ) : (
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {bk.specialTunes.map((tune, idx) => (
                          <span 
                            key={idx} 
                            className="bg-tartan-navy text-gray-200 border border-tartan-border px-2 py-0.5 rounded-lg text-[11px] font-medium"
                          >
                            {tune}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Travel & Distance Logistics Badge */}
                <div className="bg-tartan-navy/70 p-3 rounded-xl border border-tartan-border flex items-center justify-between gap-3 text-xs flex-wrap">
                  <div className="flex items-center gap-2">
                    <span className="text-tartan-gold font-bold">📍 Travel Logistics:</span>
                    <span className="text-gray-200">
                      {bk.travelBreakdownText || (bk.distanceMiles !== undefined ? `${bk.distanceMiles} miles from base` : 'Standard 50-mile travel policy')}
                    </span>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                    bk.travelWaived
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                      : bk.isOverseasOrCustomQuote
                      ? 'bg-amber-950 text-amber-300 border border-amber-800'
                      : (bk.travelExpense || 0) === 0
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                      : 'bg-yellow-950 text-yellow-300 border border-yellow-800'
                  }`}>
                    {bk.travelWaived
                      ? 'Travel Waived'
                      : bk.isOverseasOrCustomQuote
                      ? 'Bespoke Enquiry'
                      : (bk.travelExpense || 0) === 0
                      ? 'FREE Travel Radius'
                      : `+£${bk.travelExpense} Surcharge`}
                  </span>
                </div>

                {bk.notes && (
                  <p className="text-xs text-gray-300 italic bg-tartan-navy/40 p-3 rounded-xl border border-slate-800">
                    <strong className="text-tartan-gold not-italic">Client Notes: </strong>"{bk.notes}"
                  </p>
                )}

                {/* Actions Toolbar */}
                <div 
                  className="flex items-center justify-between gap-3 pt-2 flex-wrap"
                  onClick={(e) => e.stopPropagation()} // Prevent card click when clicking specific buttons
                >
                  {/* Brevo Email Log Indicator */}
                  <div className="flex items-center gap-2 text-xs">
                    {bk.brevoEmailSent ? (
                      <button
                        onClick={() => openBrevoPreview(bk)}
                        className="text-blue-400 hover:underline flex items-center gap-1 font-semibold"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>Brevo Email Delivered (Preview)</span>
                      </button>
                    ) : (
                      <span className="text-gray-500 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Brevo Email Pending Approval</span>
                      </span>
                    )}
                  </div>

                  {/* Operational Action Buttons */}
                  <div className="flex items-center gap-2 flex-wrap">
                    
                    {/* Open Full Details / Manage Button */}
                    <button
                      type="button"
                      onClick={() => handleOpenDetailModal(bk)}
                      className="px-3.5 py-2 rounded-xl bg-tartan-navy hover:bg-slate-700 text-tartan-gold text-xs font-bold border border-tartan-border flex items-center gap-1.5 transition shadow"
                    >
                      <Eye className="w-4 h-4 text-tartan-gold" />
                      <span>Open & Manage Request</span>
                    </button>

                    {isPending && (
                      <>
                        <button
                          onClick={() => handleOpenDetailModal(bk)}
                          className="px-4 py-2 rounded-xl bg-gold-gradient text-tartan-dark font-extrabold text-xs shadow hover:brightness-110 flex items-center gap-1.5"
                        >
                          <CheckCircle2 className="w-4 h-4 text-tartan-dark" />
                          <span>Approve Request</span>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedBookingForOutlook(bk);
                            setIsOutlookModalOpen(true);
                          }}
                          className="px-3.5 py-2 rounded-xl bg-sky-950/90 hover:bg-sky-900 text-sky-200 border border-sky-500/70 text-xs font-bold shadow flex items-center gap-1.5 transition"
                          title="Confirm booking communicated via Outlook or phone (locks in calendar & tracks payment)"
                        >
                          <Mail className="w-3.5 h-3.5 text-sky-400" />
                          <span>Confirm via Outlook / Offline</span>
                        </button>
                        <button
                          onClick={() => handleOpenDetailModal(bk)}
                          className="px-3 py-2 rounded-xl bg-red-950/80 hover:bg-red-900 text-red-300 text-xs font-semibold border border-red-800"
                        >
                          Decline
                        </button>
                      </>
                    )}

                    {isApproved && (
                      <>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openPayPalModal(bk);
                          }}
                          className="px-3.5 py-2 rounded-xl bg-[#0070BA] hover:bg-[#003087] text-white font-extrabold text-xs shadow flex items-center gap-1.5 transition"
                          title="Take debit/credit card or PayPal deposit payment over phone"
                        >
                          <CreditCard className="w-3.5 h-3.5 text-yellow-300" />
                          <span>Pay / Card (Phone)</span>
                        </button>

                        <button
                          onClick={(e) => handleOpenManualDeposit(e, bk)}
                          className="px-3.5 py-2 rounded-xl bg-amber-950/80 hover:bg-amber-900 text-amber-200 border border-amber-600/50 text-xs font-bold shadow flex items-center gap-1.5 transition"
                          title="Record BACS bank transfer, cash, or offline deposit"
                        >
                          <Building2 className="w-3.5 h-3.5 text-amber-400" />
                          <span>Record Manual Deposit</span>
                        </button>

                        <button
                          onClick={(e) => handleCopyPaymentLink(e, bk)}
                          className="px-3 py-2 rounded-xl bg-tartan-dark hover:bg-tartan-navy text-gray-300 hover:text-white text-xs font-semibold border border-tartan-border flex items-center gap-1.5 transition"
                          title="Copy client's private deposit payment link"
                        >
                          {copiedBookingId === bk.id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-green-400" />
                              <span className="text-green-300 font-bold">Link Copied!</span>
                            </>
                          ) : (
                            <>
                              <Link2 className="w-3.5 h-3.5 text-blue-400" />
                              <span>Copy Link</span>
                            </>
                          )}
                        </button>
                      </>
                    )}

                    {isPaid && (
                      <>
                        {!bk.remainingBalancePaid && remainingBalance > 0 && (
                          <button
                            onClick={(e) => handleMarkBalancePaid(e, bk)}
                            className="px-3 py-2 rounded-xl bg-emerald-950 hover:bg-emerald-900 text-emerald-300 text-xs font-bold border border-emerald-700 flex items-center gap-1 transition"
                            title="Mark remaining balance as settled"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Mark Remainder Paid (£{remainingBalance})</span>
                          </button>
                        )}

                        <button
                          onClick={(e) => handleSendSevenDayReminder(e, bk)}
                          className="px-3 py-2 rounded-xl bg-amber-950/80 hover:bg-amber-900 text-yellow-300 text-xs font-semibold border border-amber-700 flex items-center gap-1 transition"
                          title="Dispatch 7-day balance & gig reminder to client and Spud"
                        >
                          <BellRing className="w-3.5 h-3.5 text-tartan-gold" />
                          <span>Send 7d Reminder</span>
                        </button>

                        <button
                          onClick={(e) => handleSendOneDayReminder(e, bk)}
                          className="px-3 py-2 rounded-xl bg-rose-950/80 hover:bg-rose-900 text-rose-300 text-xs font-semibold border border-rose-700 flex items-center gap-1 transition"
                          title="Dispatch 1-day (tomorrow's gig) alert to Spud and client"
                        >
                          <Clock className="w-3.5 h-3.5 text-rose-400" />
                          <span>Send 1d Gig Alert</span>
                        </button>

                        <button
                          onClick={() => openBrevoPreview(bk)}
                          className="px-3 py-2 rounded-xl bg-green-950 hover:bg-green-900 text-green-300 text-xs font-semibold border border-green-800 flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>View Receipt</span>
                        </button>
                      </>
                    )}

                    {isCancelled && (
                      <>
                        <button
                          type="button"
                          onClick={async (e) => {
                            e.stopPropagation();
                            await revertDeclinedBooking(bk.id);
                            setActionFeedback(`↩️ ${bk.clientName}'s declined request has been reverted back to Pending Approval.`);
                            setTimeout(() => setActionFeedback(''), 5000);
                          }}
                          className="px-3.5 py-2 rounded-xl bg-amber-950/80 hover:bg-amber-900 text-amber-200 border border-amber-600/60 text-xs font-bold shadow flex items-center gap-1.5 transition"
                          title="Move this declined request back to Pending Approval"
                        >
                          <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
                          <span>Revert to Pending</span>
                        </button>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedBookingForReinstate(bk);
                            setIsReinstateModalOpen(true);
                          }}
                          className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 hover:brightness-110 text-white font-extrabold text-xs shadow flex items-center gap-1.5 transition"
                          title="Approve booking, add to calendar, and send apology confirmation email"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Approve &amp; Send Apology Email</span>
                        </button>
                      </>
                    )}

                    <button
                      onClick={() => deleteBooking(bk.id)}
                      className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-950/40 rounded-xl transition"
                      title="Delete Record"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                </div>

              </div>
            );
          })
        )}
      </div>

      {/* Full Booking Details Modal with Surcharge Controls, In-App Messaging, and Audit Trail */}
      {isDetailModalOpen && currentModalBooking && (
        <BookingDetailModal
          booking={currentModalBooking}
          isOpen={isDetailModalOpen}
          onClose={() => {
            setIsDetailModalOpen(false);
            setSelectedBookingForModal(null);
          }}
        />
      )}

      {/* Manual Offline Deposit Modal (BACS, Cash, Cheque, Phone) */}
      {isManualDepositOpen && selectedBookingForManualDeposit && (
        <ManualDepositModal
          booking={selectedBookingForManualDeposit}
          isOpen={isManualDepositOpen}
          onClose={() => {
            setIsManualDepositOpen(false);
            setSelectedBookingForManualDeposit(null);
          }}
        />
      )}

      {/* Outlook & Offline Confirmation Modal */}
      {isOutlookModalOpen && selectedBookingForOutlook && (
        <OutlookConfirmModal
          booking={selectedBookingForOutlook}
          isOpen={isOutlookModalOpen}
          onClose={() => {
            setIsOutlookModalOpen(false);
            setSelectedBookingForOutlook(null);
          }}
        />
      )}

      {/* Reinstate Declined Booking & Send Apology Email Modal */}
      {isReinstateModalOpen && selectedBookingForReinstate && (
        <ReinstateBookingModal
          booking={selectedBookingForReinstate}
          isOpen={isReinstateModalOpen}
          onClose={() => {
            setIsReinstateModalOpen(false);
            setSelectedBookingForReinstate(null);
          }}
        />
      )}

    </div>
  );
};
