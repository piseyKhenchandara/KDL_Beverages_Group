"use client";

import { useId } from "react";
import { cn } from "@/lib/cn";
import {
  provinces,
  type DeliveryDetails,
  type DeliveryErrors,
} from "@/lib/checkout";
import { useLocale } from "@/lib/locale-context";
import { LocationPickerMap } from "./LocationPickerMap";

export interface DeliveryFormProps {
  values: DeliveryDetails;
  errors: DeliveryErrors;
  onChange: (next: DeliveryDetails) => void;
}

/**
 * Delivery details.
 *
 * Errors are wired with `aria-describedby` and `aria-invalid` so screen readers
 * announce the reason, not just that something is wrong.
 */
export function DeliveryForm({ values, errors, onChange }: DeliveryFormProps) {
  const { t, locale } = useLocale();
  const ids = useId();

  function set<K extends keyof DeliveryDetails>(key: K, value: string) {
    onChange({ ...values, [key]: value });
  }

  function handleSelectMapLocation(location: { address: string; province: string }) {
    onChange({
      ...values,
      address: location.address,
      province: location.province,
    });
  }

  const fieldClass = (invalid: boolean) =>
    cn(
      "min-h-11 w-full rounded-lg border bg-surface px-3.5 text-sm outline-none",
      "placeholder:text-ink-faint focus:border-brand-dark",
      invalid ? "border-price" : "border-line-strong",
    );

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor={`${ids}-name`} className="text-sm font-medium">
          {t.checkout.fields.name}
        </label>
        <input
          id={`${ids}-name`}
          value={values.name}
          onChange={(event) => set("name", event.target.value)}
          placeholder={t.checkout.fields.namePlaceholder}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? `${ids}-name-error` : undefined}
          className={cn("mt-1.5", fieldClass(Boolean(errors.name)))}
        />
        {errors.name && (
          <p id={`${ids}-name-error`} role="alert" className="mt-1 text-xs text-price">
            {t.checkout.errors[errors.name as keyof typeof t.checkout.errors]}
          </p>
        )}
      </div>

      <div>
        <label htmlFor={`${ids}-phone`} className="text-sm font-medium">
          {t.checkout.fields.phone}
        </label>
        <input
          id={`${ids}-phone`}
          type="tel"
          inputMode="tel"
          value={values.phone}
          onChange={(event) => set("phone", event.target.value)}
          placeholder={t.checkout.fields.phonePlaceholder}
          aria-invalid={Boolean(errors.phone)}
          aria-describedby={errors.phone ? `${ids}-phone-error` : undefined}
          className={cn("mt-1.5", fieldClass(Boolean(errors.phone)))}
        />
        {errors.phone && (
          <p id={`${ids}-phone-error`} role="alert" className="mt-1 text-xs text-price">
            {t.checkout.errors[errors.phone as keyof typeof t.checkout.errors]}
          </p>
        )}
      </div>

      <div>
        <label htmlFor={`${ids}-province`} className="text-sm font-medium">
          {t.checkout.fields.province}
        </label>
        <select
          id={`${ids}-province`}
          value={values.province || "រាជធានីភ្នំពេញ"}
          onChange={(event) => set("province", event.target.value)}
          aria-invalid={Boolean(errors.province)}
          aria-describedby={errors.province ? `${ids}-province-error` : undefined}
          className={cn("mt-1.5", fieldClass(Boolean(errors.province)))}
        >
          <option value="">{t.checkout.fields.provincePlaceholder}</option>
          {provinces[locale].map((province) => (
            <option key={province} value={province}>
              {province}
            </option>
          ))}
        </select>
        {errors.province && (
          <p
            id={`${ids}-province-error`}
            role="alert"
            className="mt-1 text-xs text-price"
          >
            {t.checkout.errors[errors.province as keyof typeof t.checkout.errors]}
          </p>
        )}
      </div>

      <div>
        <label htmlFor={`${ids}-address`} className="text-sm font-medium">
          {t.checkout.fields.address}
        </label>
        <textarea
          id={`${ids}-address`}
          rows={2}
          value={values.address}
          onChange={(event) => set("address", event.target.value)}
          placeholder={t.checkout.fields.addressPlaceholder}
          aria-invalid={Boolean(errors.address)}
          aria-describedby={errors.address ? `${ids}-address-error` : undefined}
          className={cn("mt-1.5 py-2.5", fieldClass(Boolean(errors.address)))}
        />
        {errors.address && (
          <p
            id={`${ids}-address-error`}
            role="alert"
            className="mt-1 text-xs text-price"
          >
            {t.checkout.errors[errors.address as keyof typeof t.checkout.errors]}
          </p>
        )}

        {/* Embedded Interactive Map for selecting Phnom Penh locations directly */}
        <LocationPickerMap
          onSelectLocation={handleSelectMapLocation}
          selectedAddress={values.address}
        />
      </div>

      <div>
        <label htmlFor={`${ids}-note`} className="text-sm font-medium">
          {t.checkout.fields.note}
        </label>
        <textarea
          id={`${ids}-note`}
          rows={2}
          value={values.note}
          onChange={(event) => set("note", event.target.value)}
          placeholder={t.checkout.fields.notePlaceholder}
          className={cn("mt-1.5 py-2.5", fieldClass(false))}
        />
      </div>
    </div>
  );
}
