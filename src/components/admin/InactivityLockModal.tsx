'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useApp } from '@/context/AppContext';
import { ShieldAlert, Clock, CheckCircle2, LogOut } from 'lucide-react';

// Show warning popup after 30 minutes of inactivity, then auto-lock & redirect to main site after 30s
const IDLE_BEFORE_WARNING_MS = 30 * 60 * 1000;
const COUNTDOWN_SECONDS = 30;

export const InactivityLockModal: React.FC = () => {
  const { isAdminLoggedIn, isPinUnlocked, lockBackOfficePin } = useApp();
  const [showWarning, setShowWarning] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState(COUNTDOWN_SECONDS);

  const idleTimerRef = useRef<number | null>(null);
  const countdownTimerRef = useRef<number | null>(null);
  const showWarningRef = useRef(false);
  showWarningRef.current = showWarning;

  const clearTimers = useCallback(() => {
    if (idleTimerRef.current !== null) {
      window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
    if (countdownTimerRef.current !== null) {
      window.clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
  }, []);

  const startIdleTimer = useCallback(() => {
    clearTimers();
    idleTimerRef.current = window.setTimeout(() => {
      setSecondsRemaining(COUNTDOWN_SECONDS);
      setShowWarning(true);
    }, IDLE_BEFORE_WARNING_MS);
  }, [clearTimers]);

  const handleStayLoggedIn = useCallback(() => {
    setShowWarning(false);
    setSecondsRemaining(COUNTDOWN_SECONDS);
    startIdleTimer();
  }, [startIdleTimer]);

  // Monitor user activity while Back Office is unlocked
  useEffect(() => {
    if (!isAdminLoggedIn || !isPinUnlocked) {
      clearTimers();
      setShowWarning(false);
      return;
    }

    startIdleTimer();

    const onUserActivity = () => {
      // Once the 30-second warning modal is visible, require an explicit click on "Stay Logged In"
      if (showWarningRef.current) return;
      startIdleTimer();
    };

    const events: Array<keyof WindowEventMap> = [
      'mousemove',
      'mousedown',
      'keydown',
      'touchstart',
      'scroll',
      'click',
    ];
    events.forEach((evt) => window.addEventListener(evt, onUserActivity, { passive: true }));

    return () => {
      events.forEach((evt) => window.removeEventListener(evt, onUserActivity));
      clearTimers();
    };
  }, [isAdminLoggedIn, isPinUnlocked, startIdleTimer, clearTimers]);

  // Run the 30-second countdown when the warning popup is open
  useEffect(() => {
    if (!showWarning) return;

    countdownTimerRef.current = window.setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          if (countdownTimerRef.current !== null) {
            window.clearInterval(countdownTimerRef.current);
            countdownTimerRef.current = null;
          }
          lockBackOfficePin({ redirectHome: true, reason: 'inactivity' });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (countdownTimerRef.current !== null) {
        window.clearInterval(countdownTimerRef.current);
        countdownTimerRef.current = null;
      }
    };
  }, [showWarning, lockBackOfficePin]);

  if (!showWarning) return null;

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-150"
      role="alertdialog"
      aria-modal="true"
      aria-label="Inactivity Logout Warning"
    >
      <div className="bg-tartan-card border-2 border-amber-500/80 rounded-3xl p-6 sm:p-7 max-w-md w-full shadow-2xl text-center space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-400/50 text-amber-300 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-7 h-7 animate-pulse" />
        </div>

        <div className="space-y-2">
          <h3 className="text-xl font-extrabold text-white font-serif">
            You Are About to Be Logged Out of the Back Office
          </h3>
          <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
            For your security, no activity has been detected. Click below to stay in the Back Office, otherwise you will be returned to the main website and asked for your 4-digit PIN again.
          </p>
        </div>

        {/* Live 30s Countdown Ring / Box */}
        <div className="bg-tartan-dark/90 border border-amber-500/40 rounded-2xl py-4 px-5 flex items-center justify-center gap-3">
          <Clock className="w-5 h-5 text-amber-400" />
          <span className="text-sm text-gray-300 font-semibold">Auto-locking in</span>
          <span className="text-3xl font-extrabold text-tartan-gold font-mono tabular-nums">
            {secondsRemaining}s
          </span>
        </div>

        <div className="flex flex-col gap-2.5 pt-1">
          <button
            type="button"
            onClick={handleStayLoggedIn}
            className="w-full py-3.5 px-5 rounded-xl bg-gold-gradient text-tartan-dark font-extrabold text-xs uppercase tracking-wider shadow-lg hover:brightness-110 active:scale-[0.99] transition flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Click Here to Stay Logged In</span>
          </button>

          <button
            type="button"
            onClick={() => lockBackOfficePin({ redirectHome: true, reason: 'inactivity' })}
            className="w-full py-2.5 px-4 rounded-xl bg-tartan-navy hover:bg-slate-700 text-gray-300 text-xs font-semibold border border-tartan-border flex items-center justify-center gap-1.5 transition"
          >
            <LogOut className="w-3.5 h-3.5 text-red-400" />
            <span>Lock &amp; Return to Main Website Now</span>
          </button>
        </div>
      </div>
    </div>
  );
};
