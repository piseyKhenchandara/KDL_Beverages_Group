"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { CheckIcon, TagIcon } from "@/components/ui/icons";
import { useLocale } from "@/lib/locale-context";
import { findPromoCode, type PromoCode } from "@/lib/promo-codes";

export interface PromoCodeInputProps {
  applied: PromoCode | null;
  onApply: (promo: PromoCode | null) => void;
}

/** Discount-code entry. Accepts one mock code; anything else shows an error. */
export function PromoCodeInput({ applied, onApply }: PromoCodeInputProps) {
  const { t } = useLocale();
  const [value, setValue] = useState("");
  const [error, setError] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const promo = findPromoCode(value);
    if (promo) {
      onApply(promo);
      setError(false);
      setValue("");
    } else {
      setError(true);
    }
  }

  if (applied) {
    return (
      <div className="flex items-center gap-2 rounded-card border border-brand-dark bg-mint px-3.5 py-3">
        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand-dark text-white">
          <CheckIcon className="size-4" strokeWidth={2.6} />
        </span>
        <p className="text-sm font-medium text-brand-deep">
          {t.cart.promoApplied(applied.code)}
        </p>
        <button
          type="button"
          onClick={() => onApply(null)}
          className="ml-auto text-xs font-semibold text-brand-deep underline"
        >
          {t.cart.promoRemove}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <div className="flex items-center gap-2 rounded-card border border-line-strong bg-surface px-3.5 focus-within:border-brand-dark">
        <TagIcon className="size-4.5 shrink-0 text-ink-faint" />
        <input
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            setError(false);
          }}
          placeholder={t.cart.promoPlaceholder}
          aria-label={t.cart.promoPlaceholder}
          aria-invalid={error}
          className="min-h-11 w-full bg-transparent text-sm uppercase outline-none placeholder:normal-case placeholder:text-ink-faint"
        />
        <Button type="submit" variant="ghost" size="sm" className="shrink-0 px-2">
          {t.cart.promoApply}
        </Button>
      </div>
      {error && (
        <p role="alert" className="mt-1.5 text-xs text-price">
          {t.cart.promoInvalid}
        </p>
      )}
    </form>
  );
}
