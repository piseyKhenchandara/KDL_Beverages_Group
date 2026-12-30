"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { CloseIcon, MapPinIcon } from "@/components/ui/icons";
import { useLocale } from "@/lib/locale-context";
import { LocationPickerMap, PHNOM_PENH_LOCATIONS } from "./LocationPickerMap";

export interface AddressMapModalProps {
  open: boolean;
  onClose: () => void;
  currentAddress: string;
  currentNote?: string;
  onConfirm: (data: { address: string; province: string; note: string }) => void;
}

/**
 * Interactive map modal allowing users to select Phnom Penh locations and enter delivery notes.
 */
export function AddressMapModal({
  open,
  onClose,
  currentAddress,
  currentNote = "",
  onConfirm,
}: AddressMapModalProps) {
  const { t, locale } = useLocale();
  const [selectedAddress, setSelectedAddress] = useState(
    currentAddress || PHNOM_PENH_LOCATIONS[0].address,
  );
  const [province, setProvince] = useState("រាជធានីភ្នំពេញ");
  const [note, setNote] = useState(currentNote);

  useEffect(() => {
    if (open) {
      setSelectedAddress(currentAddress || PHNOM_PENH_LOCATIONS[0].address);
      setNote(currentNote);
    }
  }, [open, currentAddress, currentNote]);

  // Handle ESC key to close
  useEffect(() => {
    if (!open) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  function handleSave() {
    onConfirm({
      address: selectedAddress,
      province,
      note: note.trim(),
    });
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-ink/60 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="map-modal-title"
    >
      <div className="flex max-h-[92vh] w-full max-w-lg flex-col rounded-t-3xl sm:rounded-2xl border border-line bg-surface shadow-2xl overflow-hidden animate-[sheet-in_0.25s_ease-out]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-line px-5 py-3.5 bg-surface">
          <div className="flex items-center gap-2">
            <div className="grid size-8 place-items-center rounded-full bg-mint text-brand-dark">
              <MapPinIcon className="size-4.5" strokeWidth={2.2} />
            </div>
            <h2 id="map-modal-title" className="text-base font-bold text-ink">
              {locale === "km" ? "ជ្រើសរើសទីតាំងលើផែនទី" : "Select Location on Map"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.nav.close}
            className="-mr-1.5 inline-flex size-9 items-center justify-center rounded-full text-ink-soft hover:bg-surface-muted hover:text-ink transition-colors"
          >
            <CloseIcon className="size-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          <LocationPickerMap
            onSelectLocation={(loc) => {
              setSelectedAddress(loc.address);
              setProvince(loc.province);
            }}
            selectedAddress={selectedAddress}
          />

          {/* Active Selected Address Preview */}
          <div className="rounded-xl border border-mint-deep bg-mint/40 p-3.5 flex items-start gap-2.5">
            <MapPinIcon className="size-5 text-brand-dark shrink-0 mt-0.5" strokeWidth={2.2} />
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-brand-deep">
                {locale === "km" ? "ទីតាំងដែលបានជ្រើសរើស" : "Selected Address"}
              </p>
              <p className="text-xs sm:text-sm font-medium text-ink mt-0.5 leading-snug">
                {selectedAddress}
              </p>
            </div>
          </div>

          {/* Detailed Instructions / House Note */}
          <div>
            <label htmlFor="address-modal-note" className="block text-xs font-semibold text-ink-soft mb-1">
              {locale === "km" ? "អាសយដ្ឋានលម្អិត ឬកំណត់ចំណាំ (ផ្ទះលេខ, ជាន់, បន្ទប់...)" : "Detailed note (House #, floor, room, landmark...)"}
            </label>
            <textarea
              id="address-modal-note"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={locale === "km" ? "ឧ. ផ្ទះលេខ ១២, ជាន់ទី ២, បន្ទប់ ២០១..." : "e.g. Building A, 2nd floor, Apt 201..."}
              className="w-full rounded-xl border border-line-strong bg-surface p-3 text-xs sm:text-sm outline-none focus:border-brand-dark placeholder:text-ink-faint transition-colors"
            />
          </div>
        </div>

        {/* Footer actions */}
        <div className="border-t border-line bg-surface p-4 flex gap-3">
          <Button
            variant="outline"
            onClick={onClose}
            className="flex-1"
          >
            {locale === "km" ? "បោះបង់" : "Cancel"}
          </Button>
          <Button
            onClick={handleSave}
            className="flex-1"
          >
            {locale === "km" ? "បញ្ជាក់ទីតាំងនេះ" : "Confirm Location"}
          </Button>
        </div>
      </div>
    </div>
  );
}
