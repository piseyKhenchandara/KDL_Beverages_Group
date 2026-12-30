"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import Image from "next/image";
import { useLocale } from "@/lib/locale-context";
import { Confetti } from "./Confetti";

// 5 seconds in milliseconds (5,000 ms)
const POPUP_DELAY_MS = 5 * 1000;
const SESSION_START_KEY = "kdl_site_opened_at";
const POPUP_SHOWN_KEY = "kdl_birthday_popup_dismissed";

export interface BirthdayModalProps {
  /** Override delay in ms for testing or dev previews (defaults to 5,000ms / 5s) */
  delayMs?: number;
  /** Mock recipient name (defaults to "Kim") */
  recipientName?: string;
}

export function BirthdayModal({
  delayMs = POPUP_DELAY_MS,
  recipientName = "Kim",
}: BirthdayModalProps) {
  const { locale } = useLocale();
  const [isOpen, setIsOpen] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);

  const handleOpen = useCallback(() => {
    setIsOpen(true);
    setShowConfetti(true);
    // Automatically stop emitting new confetti after 5 seconds
    const confettiTimer = setTimeout(() => setShowConfetti(false), 5000);
    return () => clearTimeout(confettiTimer);
  }, []);

  const handleClose = useCallback(() => {
    setIsOpen(false);
    setShowConfetti(false);
    try {
      sessionStorage.setItem(POPUP_SHOWN_KEY, "true");
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    // Expose dev trigger on window object for testing
    if (typeof window !== "undefined") {
      (window as unknown as { triggerBirthdayPopup?: () => void }).triggerBirthdayPopup = () => {
        handleOpen();
      };
      window.addEventListener("open-birthday-popup", handleOpen);
    }

    // Check if triggered via URL query parameter (e.g. ?birthday=1 or ?birthday=true)
    // This always opens immediately, bypassing dismissed state
    try {
      const searchParams = new URLSearchParams(window.location.search);
      if (searchParams.has("birthday") || searchParams.has("test-birthday")) {
        // Clear dismissed state so the URL param always works
        sessionStorage.removeItem(POPUP_SHOWN_KEY);
        handleOpen();
        return;
      }
    } catch {
      // ignore
    }

    // Check if already dismissed in this browsing session
    let isDismissed = false;
    try {
      isDismissed = sessionStorage.getItem(POPUP_SHOWN_KEY) === "true";
    } catch {
      // ignore
    }

    if (isDismissed) return;

    // Track session start time across Next.js navigation
    let startTime = Date.now();
    try {
      const storedStart = sessionStorage.getItem(SESSION_START_KEY);
      if (storedStart) {
        startTime = parseInt(storedStart, 10);
      } else {
        sessionStorage.setItem(SESSION_START_KEY, startTime.toString());
      }
    } catch {
      // ignore
    }

    const elapsed = Date.now() - startTime;
    const remainingTime = Math.max(0, delayMs - elapsed);

    const timer = setTimeout(() => {
      handleOpen();
    }, remainingTime);

    return () => {
      clearTimeout(timer);
      if (typeof window !== "undefined") {
        window.removeEventListener("open-birthday-popup", handleOpen);
      }
    };
  }, [delayMs, handleOpen]);

  // Handle ESC key press to close modal
  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        handleClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, handleClose]);

  if (!isOpen) return null;

  const isKhmer = locale === "km";

  return (
    <>
      {showConfetti && <Confetti count={45} />}

      {/* Backdrop */}
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm transition-opacity duration-300"
        role="dialog"
        aria-modal="true"
        aria-labelledby="birthday-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) handleClose();
        }}
      >
        {/* Card Container */}
        <div
          ref={modalRef}
          className="relative w-full max-w-[420px] sm:max-w-[440px] overflow-hidden rounded-[26px] bg-surface shadow-[0_20px_60px_-15px_rgba(0,0,0,0.35)] border border-white/20 animate-[popIn_0.35s_cubic-bezier(0.16,1,0.3,1)_forwards]"
        >
          {/* Floating Close Button */}
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close"
            className="absolute top-3.5 right-3.5 z-20 inline-flex size-8 sm:size-9 items-center justify-center rounded-full bg-black/25 text-white/90 backdrop-blur-md transition-all hover:bg-black/40 hover:scale-105 active:scale-95 shadow-sm"
          >
            <svg
              className="size-4.5 sm:size-5"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.2}
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          {/* Top Banner Image with celebratory cake illustration (custom Phsar Khmer design) */}
          <div className="relative w-full overflow-hidden bg-gradient-to-b from-[#a78bfa] to-[#818cf8]">
            <Image
              src="/birthday/birthday-banner.webp"
              alt="Happy Birthday Cake Illustration"
              width={1376}
              height={768}
              className="w-full h-auto object-cover select-none"
              priority
            />
          </div>

          {/* Card Body matching the exact wording and styling */}
          <div className="px-6 pt-5 pb-6 text-left">
            <h2
              id="birthday-title"
              className="text-xl sm:text-[1.4rem] font-bold tracking-tight text-[#1a2e4a] leading-tight"
            >
              {isKhmer ? `រីករាយថ្ងៃខួបកំណើត, ${recipientName}` : `Happy Birthday, ${recipientName}`}
            </h2>

            <p className="mt-3 text-[0.95rem] sm:text-[1.02rem] leading-relaxed text-[#40566d]">
              {isKhmer ? (
                <>
                  សូមជូនពរឱ្យទទួលបានសុខភាពល្អ សុភមង្គល និងជោគជ័យគ្រប់ភារកិច្ច។
                  <br />
                  <span className="mt-1 inline-block">
                    សូមរីករាយជាមួយថ្ងៃពិសេសនេះ! 🎂🎉
                  </span>
                </>
              ) : (
                <>
                  Wishing you all the best, good health,
                  <br />
                  happiness and prosperity.
                  <br />
                  <span className="mt-0.5 inline-block">
                    Enjoy your special day! 🎂🎉
                  </span>
                </>
              )}
            </p>

            {/* Acknowledge / Thank you CTA button */}
            <div className="mt-6 flex flex-col gap-2">
              <button
                type="button"
                onClick={handleClose}
                className="w-full inline-flex items-center justify-center gap-2 rounded-pill bg-gradient-to-r from-brand-dark via-brand to-brand-dark hover:from-brand-deep hover:to-brand-deep text-white font-semibold py-3 px-6 shadow-md transition-all hover:shadow-lg active:scale-[0.98] text-[0.95rem]"
              >
                <span>{isKhmer ? "🎉 អរគុណច្រើន!" : "🎉 Thank You!"}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
