"use client";

import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { CloseIcon } from "@/components/ui/icons";
import { useLocale } from "@/lib/locale-context";

export interface KhqrModalProps {
  open: boolean;
  onClose: () => void;
  onPay: () => void;
}

/** Full-screen mock KHQR payment overlay. Static image — no real payment. */
export function KhqrModal({ open, onClose, onPay }: KhqrModalProps) {
  const { t } = useLocale();

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-surface"
      role="dialog"
      aria-modal="true"
      aria-label={t.checkout.payment.title}
    >
      {/* Header */}
      <div className="flex items-center gap-2 px-4 pt-4">
        <button
          type="button"
          onClick={onClose}
          aria-label={t.nav.close}
          title={t.nav.close}
          className="-ml-1.5 inline-flex size-11 shrink-0 items-center justify-center rounded-full text-ink transition-colors hover:bg-surface-muted"
        >
          <CloseIcon className="size-5" />
        </button>
        <h1 className="text-lg font-bold">{t.checkout.payment.title}</h1>
      </div>

      {/* Scrollable content */}
      <div className="flex flex-1 flex-col items-center justify-center overflow-y-auto px-6 py-8">
        <p className="text-sm font-semibold text-ink-soft">
          {t.checkout.payment.scanHint}
        </p>

        <Image
          src="/mock_qrcode.jpg"
          alt={t.checkout.payment.scanHint}
          width={907}
          height={1280}
          className="mt-4 h-auto w-full max-w-[260px] rounded-card border border-line-strong shadow-lg"
          priority
        />

        <p className="mt-4 max-w-[18rem] text-center text-xs text-ink-faint">
          {t.checkout.payment.mockNotice}
        </p>
      </div>

      {/* Sticky pay button */}
      <div className="sticky bottom-0 shrink-0 border-t border-line bg-surface/95 px-4 py-4 shadow-[0_-4px_16px_rgba(37,61,78,0.08)] backdrop-blur-md">
        <div className="mx-auto max-w-md">
          <Button fullWidth size="lg" onClick={onPay}>
            {t.checkout.payment.pay}
          </Button>
        </div>
      </div>
    </div>
  );
}
