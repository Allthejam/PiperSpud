'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useApp } from '@/context/AppContext';
import {
  ShieldCheck,
  Lock,
  Delete,
  LogOut,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Loader2,
} from 'lucide-react';

const MAX_PIN_ATTEMPTS = 5;
const LOCKOUT_MS = 5 * 60 * 1000; // 5 minutes

export const AdminPinGate: React.FC = () => {
  const {
    firebaseUser,
    hasSecurityPinSet,
    setUserSecurityPin,
    verifyUserSecurityPin,
    logoutAdmin,
  } = useApp();

  const [pin, setPin] = useState('');
  const [setupStep, setSetupStep] = useState<'enter' | 'confirm'>('enter');
  const [firstSetupPin, setFirstSetupPin] = useState('');
  const [error, setError] = useState('');
  const [isChecking, setIsChecking] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutUntil, setLockoutUntil] = useState<number | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);

  // Restore any active 5-minute lockout from sessionStorage
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const savedUntil = Number(sessionStorage.getItem('spud_pin_lockout_until') || '0');
      if (savedUntil > Date.now()) {
        setLockoutUntil(savedUntil);
      }
    } catch (e) {}
  }, []);

  // Tick lockout countdown
  useEffect(() => {
    if (!lockoutUntil) {
      setSecondsLeft(0);
      return;
    }
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((lockoutUntil - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining === 0) {
        setLockoutUntil(null);
        setFailedAttempts(0);
        try {
          sessionStorage.removeItem('spud_pin_lockout_until');
        } catch (e) {}
      }
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [lockoutUntil]);

  const isLockedOut = lockoutUntil !== null && secondsLeft > 0;

  const submitPin = useCallback(
    async (candidatePin: string) => {
      if (isLockedOut || isChecking) return;
      setError('');

      // MODE 1: First-time PIN Setup
      if (!hasSecurityPinSet) {
        if (setupStep === 'enter') {
          setFirstSetupPin(candidatePin);
          setPin('');
          setSetupStep('confirm');
          return;
        }
        // Confirm step
        if (candidatePin !== firstSetupPin) {
          setError('PINs did not match. Please enter your 4-digit PIN again.');
          setPin('');
          setFirstSetupPin('');
          setSetupStep('enter');
          return;
        }
        setIsChecking(true);
        const res = await setUserSecurityPin(candidatePin);
        setIsChecking(false);
        if (!res.success) {
          setError(res.error || 'Could not save PIN. Please try again.');
          setPin('');
        }
        return;
      }

      // MODE 2: Verify existing 4-Digit PIN
      setIsChecking(true);
      const ok = await verifyUserSecurityPin(candidatePin);
      setIsChecking(false);

      if (!ok) {
        const nextFails = failedAttempts + 1;
        setFailedAttempts(nextFails);
        setPin('');
        if (nextFails >= MAX_PIN_ATTEMPTS) {
          const until = Date.now() + LOCKOUT_MS;
          setLockoutUntil(until);
          try {
            sessionStorage.setItem('spud_pin_lockout_until', String(until));
          } catch (e) {}
          setError('Too many incorrect PIN attempts. Locked for 5 minutes for your security.');
        } else {
          setError(
            `Incorrect 4-digit PIN. ${MAX_PIN_ATTEMPTS - nextFails} attempt${
              MAX_PIN_ATTEMPTS - nextFails === 1 ? '' : 's'
            } remaining.`
          );
        }
      }
    },
    [
      isLockedOut,
      isChecking,
      hasSecurityPinSet,
      setupStep,
      firstSetupPin,
      setUserSecurityPin,
      verifyUserSecurityPin,
      failedAttempts,
    ]
  );

  const handleDigit = useCallback(
    (digit: string) => {
      if (isLockedOut || isChecking) return;
      setError('');
      setPin((prev) => {
        if (prev.length >= 4) return prev;
        const next = prev + digit;
        if (next.length === 4) {
          window.setTimeout(() => submitPin(next), 120);
        }
        return next;
      });
    },
    [isLockedOut, isChecking, submitPin]
  );

  const handleBackspace = useCallback(() => {
    if (isLockedOut || isChecking) return;
    setPin((prev) => prev.slice(0, -1));
  }, [isLockedOut, isChecking]);

  const handleClear = useCallback(() => {
    if (isLockedOut || isChecking) return;
    setPin('');
    setError('');
  }, [isLockedOut, isChecking]);

  // Support physical keyboard number keys (0-9, Backspace, Escape)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        handleClear();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleDigit, handleBackspace, handleClear]);

  const formatCooldown = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${mins}:${String(rem).padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-tartan-dark flex flex-col items-center justify-center p-4">
      <div className="bg-tartan-card border-2 border-tartan-gold/60 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-tartan-accent/20 text-tartan-gold flex items-center justify-center mx-auto border border-tartan-gold/50 shadow-inner">
            {hasSecurityPinSet ? (
              <Lock className="w-7 h-7" />
            ) : (
              <KeyRound className="w-7 h-7" />
            )}
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-tartan-navy border border-tartan-border text-[10px] font-bold uppercase tracking-wider text-tartan-gold">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Stage 2 Security Verification</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-extrabold text-white font-serif">
            {!hasSecurityPinSet
              ? setupStep === 'enter'
                ? 'Set Your 4-Digit Security PIN'
                : 'Confirm Your 4-Digit PIN'
              : 'Enter Your 4-Digit Security PIN'}
          </h2>

          <p className="text-xs text-gray-300 leading-relaxed">
            {!hasSecurityPinSet
              ? setupStep === 'enter'
                ? 'Create a private 4-digit PIN to protect your Back Office. You can change it anytime in Admin Team & Security.'
                : 'Re-enter the same 4 digits to confirm and save your personal PIN.'
              : `Signed in as ${firebaseUser?.displayName || firebaseUser?.email}. Enter your personal 4-digit PIN to unlock Spud's Back Office.`}
          </p>
        </div>

        {/* 4 PIN Dots */}
        <div className="flex items-center justify-center gap-4 py-1">
          {[0, 1, 2, 3].map((idx) => {
            const filled = pin.length > idx;
            return (
              <div
                key={idx}
                className={`w-12 h-12 rounded-2xl border-2 flex items-center justify-center transition-all duration-150 ${
                  filled
                    ? 'bg-tartan-gold/20 border-tartan-gold scale-105 shadow-md shadow-amber-500/20'
                    : 'bg-tartan-dark/90 border-tartan-border'
                }`}
              >
                {filled && <div className="w-3.5 h-3.5 rounded-full bg-tartan-gold" />}
              </div>
            );
          })}
        </div>

        {/* Status / Error / Lockout Banner */}
        {isChecking && (
          <div className="flex items-center justify-center gap-2 text-xs text-tartan-gold font-semibold">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>{hasSecurityPinSet ? 'Verifying PIN...' : 'Saving your PIN...'}</span>
          </div>
        )}

        {error && (
          <div className="p-3 rounded-xl bg-red-950/80 border border-red-700/80 text-red-200 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {isLockedOut && (
          <div className="p-3.5 rounded-xl bg-amber-950/70 border border-amber-600/60 text-amber-200 text-xs text-center space-y-1">
            <p className="font-bold">Security Cooldown Active</p>
            <p>
              Please wait <strong className="font-mono text-white">{formatCooldown(secondsLeft)}</strong> before trying again.
            </p>
          </div>
        )}

        {!hasSecurityPinSet && setupStep === 'confirm' && !error && (
          <div className="p-2.5 rounded-xl bg-emerald-950/40 border border-emerald-600/40 text-emerald-200 text-[11px] flex items-center justify-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>First 4 digits entered — tap the same 4 digits again to confirm.</span>
          </div>
        )}

        {/* Touch & Click 0-9 Keypad */}
        <div className="grid grid-cols-3 gap-2.5">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
            <button
              key={digit}
              type="button"
              disabled={isLockedOut || isChecking}
              onClick={() => handleDigit(digit)}
              className="h-14 rounded-2xl bg-tartan-dark hover:bg-tartan-navy active:scale-95 border border-tartan-border hover:border-tartan-gold/70 text-white font-extrabold text-xl transition-all shadow disabled:opacity-40"
            >
              {digit}
            </button>
          ))}

          <button
            type="button"
            disabled={isLockedOut || isChecking}
            onClick={handleClear}
            className="h-14 rounded-2xl bg-tartan-navy/70 hover:bg-slate-700 active:scale-95 border border-tartan-border text-gray-300 font-bold text-xs uppercase tracking-wider transition-all disabled:opacity-40"
          >
            Clear
          </button>

          <button
            type="button"
            disabled={isLockedOut || isChecking}
            onClick={() => handleDigit('0')}
            className="h-14 rounded-2xl bg-tartan-dark hover:bg-tartan-navy active:scale-95 border border-tartan-border hover:border-tartan-gold/70 text-white font-extrabold text-xl transition-all shadow disabled:opacity-40"
          >
            0
          </button>

          <button
            type="button"
            disabled={isLockedOut || isChecking}
            onClick={handleBackspace}
            aria-label="Delete last digit"
            className="h-14 rounded-2xl bg-tartan-navy/70 hover:bg-slate-700 active:scale-95 border border-tartan-border text-gray-300 flex items-center justify-center transition-all disabled:opacity-40"
          >
            <Delete className="w-5 h-5 text-tartan-gold" />
          </button>
        </div>

        {/* Footer Actions */}
        <div className="pt-3 border-t border-tartan-border/70 flex items-center justify-between gap-2 text-xs">
          <a
            href="/"
            className="text-gray-400 hover:text-white flex items-center gap-1 font-semibold transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Website</span>
          </a>

          <button
            type="button"
            onClick={async () => {
              await logoutAdmin();
              window.location.href = '/';
            }}
            className="text-red-300 hover:text-red-200 flex items-center gap-1 font-semibold transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>

        {hasSecurityPinSet && (
          <p className="text-[11px] text-center text-gray-500">
            Forgot your PIN? Ask your Developer/Owner to reset it in <strong>Admin Team &amp; Security</strong>.
          </p>
        )}
      </div>
    </div>
  );
};
