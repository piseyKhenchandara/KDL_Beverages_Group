"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { formatUsd } from "@/lib/format";
import { useLocale } from "@/lib/locale-context";
import { CheckIcon } from "@/components/ui/icons";
import { DeliveryMap } from "./DeliveryMap";

/* ══════════════════════════════════════════════════════════════════════════
   Mock data — a single in-progress delivery.
   ══════════════════════════════════════════════════════════════════════════ */

const ORDER = {
  id: "SD-2841-77Q",
  placedAt: "6:52 PM",
  store: { name: "KDL Beverages", address: "12 Harvest Lane" },
  customer: { name: "Maya Thompson", address: "221B Maple Street, Apt 4B" },
  items: [
    { qty: 1, name: "Truffle Mushroom Burger", priceCents: 1290 },
    { qty: 2, name: "Skinny Fries", priceCents: 350 },
    { qty: 1, name: "Iced Matcha Latte", priceCents: 475 },
  ],
  deliveryFeeCents: 199,
  discountCents: -200,
};

const DRIVER = {
  name: "Arjun Patel",
  rating: 4.9,
  trips: 1284,
  vehicle: "Green Scooter · KA-05-MX-2341",
};

const TOTAL_ETA_MIN = 24;
const TOTAL_KM = 3.2;

const STAGES = [
  { at: 0.0, icon: "🧾", label: "Order Confirmed", desc: "Store accepted your order" },
  { at: 0.12, icon: "👨‍🍳", label: "Preparing", desc: "The kitchen is preparing your order" },
  { at: 0.25, icon: "📦", label: "Picked Up", desc: "Driver picked up your order" },
  { at: 0.4, icon: "🛵", label: "On the Way", desc: "Riding towards your address" },
  { at: 0.85, icon: "📍", label: "Arriving", desc: "Almost at your doorstep" },
  { at: 1.0, icon: "✅", label: "Delivered", desc: "Enjoy your order!" },
] as const;

/* ══════════════════════════════════════════════════════════════════════════
   Component
   ══════════════════════════════════════════════════════════════════════════ */

export function DeliveryTracking() {
  const { t } = useLocale();
  const [progress, setProgress] = useState(0);
  const [playing, setPlayingState] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [toast, setToast] = useState<string | null>(null);
  const [deliveredDismissed, setDeliveredDismissed] = useState(false);
  const [rating, setRating] = useState(0);
  const [etaText, setEtaText] = useState("");
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const delivered = progress >= 1;
  // Auto-pause when delivered — derive so we never setState inside an effect.
  const isPlaying = playing && !delivered;

  /* simulation loop */
  useEffect(() => {
    if (!isPlaying) return;
    const id = setInterval(
      () => setProgress((p) => (p >= 1 ? 1 : Math.min(1, p + (0.1 / 45) * speed))),
      100
    );
    return () => clearInterval(id);
  }, [isPlaying, speed]);

  /* derived */
  const stageIdx = STAGES.reduce((acc, s, i) => (progress >= s.at - 1e-9 ? i : acc), 0);
  const remMin = delivered ? 0 : Math.max(1, Math.ceil((1 - progress) * TOTAL_ETA_MIN));
  const remKm = (TOTAL_KM * (1 - progress)).toFixed(1);

  /* keep the displayed ETA clock synced */
  useEffect(() => {
    function update() {
      const d = new Date(Date.now() + remMin * 60000);
      setEtaText(d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }));
    }
    update();
    const id = setInterval(update, 30_000);
    return () => clearInterval(id);
  }, [remMin]);

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2200);
  };

  const subtotal = ORDER.items.reduce((s, i) => s + i.qty * i.priceCents, 0);
  const total = subtotal + ORDER.deliveryFeeCents + ORDER.discountCents;

  const togglePlaying = () => setPlayingState((prev) => !prev);

  const restart = () => {
    setProgress(0);
    setPlayingState(true);
    setDeliveredDismissed(false);
    setRating(0);
    showToast("Simulation restarted 🔁");
  };

  return (
    <div className="flex h-[100dvh] flex-col bg-[#F4F6F3] font-[inherit] text-ink">
      {/* ─── HEADER ─── */}
      <header className="z-20 flex h-14 shrink-0 items-center gap-3 border-b border-line bg-white px-4 shadow-sm">
        <div className="grid size-8 place-items-center rounded-[10px] bg-gradient-to-br from-brand to-brand-dark text-[16px]">
          🛵
        </div>
        <div>
          <div className="text-sm font-extrabold leading-tight">{t.brand.name}</div>
          <div className="text-[11px] text-ink-soft">Order {ORDER.id}</div>
        </div>
        <div className="ml-auto flex items-center gap-2.5">
          <span className="inline-flex items-center gap-2 rounded-pill bg-[#ECFDF5] px-3 py-1.5 text-xs font-semibold text-brand-deep">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-brand" />
            </span>
            LIVE · simulated
          </span>
        </div>
      </header>

      {/* ─── BODY ─── */}
      <div className="flex min-h-0 flex-1 flex-col md:flex-row">

        {/* ─── LEFT PANEL ─── */}
        <aside className="flex w-full shrink-0 flex-col gap-3.5 overflow-y-auto p-4 md:w-[384px] md:flex-shrink-0">

          {/* ETA hero */}
          <div className="rounded-card bg-gradient-to-br from-brand-dark to-brand p-4 text-white shadow-card">
            <div className="flex items-baseline gap-2">
              <span className="text-[40px] font-extrabold leading-none">
                {delivered ? "✓" : remMin}
              </span>
              <span className="font-semibold opacity-90">
                {delivered ? "Delivered" : "min away"}
              </span>
              <span className="ml-auto text-xs opacity-85">
                {delivered ? "at your door" : `ETA ${etaText}`}
              </span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-pill bg-white/30">
              <div className="h-full rounded-pill bg-white transition-all duration-150 linear"
                style={{ width: `${progress * 100}%` }} />
            </div>
            <div className="mt-3 flex justify-between text-xs opacity-95">
              <span>🏪 {ORDER.store.name}</span>
              <span>→</span>
              <span>🏠 Home</span>
            </div>
          </div>

          {/* Progress stages */}
          <div className="rounded-card border border-line bg-white p-4 shadow-card">
            <div className="mb-3 text-xs font-extrabold uppercase tracking-wide text-ink-soft">
              Delivery progress
            </div>
            <div className="space-y-0">
              {STAGES.map((s, i) => {
                const done = i < stageIdx;
                const current = i === stageIdx;
                const isLast = i === STAGES.length - 1;
                return (
                  <div key={s.label} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className={cn(
                        "grid size-[34px] shrink-0 place-items-center rounded-full text-[15px]",
                        done && "bg-brand text-white",
                        current && "border-2 border-brand bg-[#ECFDF5] text-ink shadow-[0_0_0_5px_rgba(59,183,126,0.15)]",
                        !done && !current && "border-2 border-transparent bg-surface-muted text-ink",
                      )}>
                        {done ? <CheckIcon className="size-4" strokeWidth={2.6} /> : s.icon}
                      </div>
                      {!isLast && (
                        <div className={cn("w-0.5 flex-1 min-h-[18px]", done ? "bg-brand" : "bg-line")} />
                      )}
                    </div>
                    <div className={cn("pb-3.5", isLast && "pb-0")}>
                      <div className={cn(
                        "text-sm font-bold",
                        done || current ? "text-ink" : "text-ink-faint"
                      )}>
                        {s.label}
                      </div>
                      <div className="text-xs text-ink-faint">{s.desc}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Driver card */}
          <div className="rounded-card border border-line bg-white p-4 shadow-card">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="grid size-13 place-items-center rounded-full border-[3px] border-[#F59E0B] bg-[#FCD34D] text-2xl">
                  👨🏽
                </div>
                <span className="absolute -bottom-0.5 -right-1 rounded-pill bg-brand px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                  PRO
                </span>
              </div>
              <div className="flex-1">
                <div className="text-[15px] font-extrabold">{DRIVER.name}</div>
                <div className="text-xs text-ink-soft">{DRIVER.vehicle}</div>
                <div className="text-xs text-ink-soft">
                  ⭐ {DRIVER.rating} · {DRIVER.trips.toLocaleString()} deliveries
                </div>
              </div>
            </div>
            <div className="mt-3.5 flex gap-2.5">
              <button type="button" onClick={() => showToast("📞 Calling driver… (mock)")}
                className="flex-1 rounded-xl border border-line bg-white py-2.5 text-xs font-bold text-ink transition-colors hover:brightness-95">
                📞 Call
              </button>
              <button type="button" onClick={() => showToast("💬 Opening chat… (mock)")}
                className="flex-1 rounded-xl border border-line bg-white py-2.5 text-xs font-bold text-ink transition-colors hover:brightness-95">
                💬 Message
              </button>
            </div>
          </div>

          {/* Order summary */}
          <div className="rounded-card border border-line bg-white p-4 shadow-card">
            <div className="mb-2.5 flex justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wide text-ink-soft">
                Order summary
              </span>
              <span className="text-xs text-ink-faint">Placed {ORDER.placedAt}</span>
            </div>
            {ORDER.items.map((it) => (
              <div key={it.name} className="flex py-1.5 text-sm">
                <span className="w-6 font-extrabold text-brand">{it.qty}×</span>
                <span className="flex-1">{it.name}</span>
                <span className="font-semibold">{formatUsd(it.qty * it.priceCents)}</span>
              </div>
            ))}
            <div className="my-2.5 border-t border-dashed border-line pt-2 text-xs text-ink-soft">
              <div className="flex justify-between py-0.5">
                <span>Subtotal</span><span>{formatUsd(subtotal)}</span>
              </div>
              <div className="flex justify-between py-0.5">
                <span>Delivery fee</span><span>{formatUsd(ORDER.deliveryFeeCents)}</span>
              </div>
              <div className="flex justify-between py-0.5 text-brand">
                <span>Promo (WELCOME2)</span><span>−{formatUsd(Math.abs(ORDER.discountCents))}</span>
              </div>
            </div>
            <div className="flex justify-between text-[15px] font-extrabold">
              <span>Total</span><span>{formatUsd(total)}</span>
            </div>
            <div className="mt-2.5 text-xs text-ink-faint">💳 Paid · Visa •• 4021</div>
          </div>
        </aside>

        {/* ─── RIGHT: MAP ─── */}
        <section className="relative flex min-h-0 min-w-0 flex-1 flex-col">
          <DeliveryMap
            progress={progress}
            remainingKm={Number(remKm)}
            remainingMin={remMin}
            delivered={delivered}
            onZoomIn={() => showToast("Zoomed in (mock)")}
            onZoomOut={() => showToast("Zoomed out (mock)")}
          />

          {/* floating sim controls */}
          <div className="absolute bottom-4.5 right-4.5 flex gap-2">
            <button type="button" onClick={togglePlaying}
              aria-label={isPlaying ? "Pause" : "Play"}
              className="grid size-9 place-items-center rounded-xl bg-white text-sm shadow-card transition-transform hover:brightness-95 active:scale-95">
              {isPlaying ? "⏸" : "▶️"}
            </button>
            <button type="button" onClick={restart} aria-label="Restart"
              className="grid size-9 place-items-center rounded-xl bg-white text-sm shadow-card transition-transform hover:brightness-95 active:scale-95">
              🔄
            </button>
            <button type="button" onClick={() => setSpeed((s) => (s === 1 ? 2 : s === 2 ? 4 : 1))}
              aria-label="Simulation speed"
              className="grid size-12 place-items-center rounded-xl bg-white text-xs font-extrabold shadow-card transition-transform hover:brightness-95 active:scale-95">
              {speed}×
            </button>
          </div>

          {/* delivered overlay */}
          {delivered && !deliveredDismissed && (
            <div className="absolute inset-0 grid place-items-center bg-ink/45">
              <div className="w-[320px] animate-[popIn_0.3s_ease] rounded-2xl bg-white p-7 text-center shadow-raised">
                <div className="text-4xl">🎉</div>
                <div className="mt-2 text-xl font-extrabold">Order delivered!</div>
                <div className="mt-1 text-sm text-ink-soft">
                  {DRIVER.name} handed your order to {ORDER.customer.name.split(" ")[0]}.
                </div>
                <div className="mt-4 mb-4 text-2xl">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <span key={n} onClick={() => setRating(n)}
                      className="cursor-pointer px-0.5 transition-colors"
                      style={{ color: n <= rating ? "#F59E0B" : "#D1D5DB" }}>
                      ★
                    </span>
                  ))}
                </div>
                <button type="button" onClick={() => setDeliveredDismissed(true)}
                  className="w-full cursor-pointer rounded-xl bg-brand py-3 text-sm font-extrabold text-white transition-colors hover:bg-brand-dark">
                  {rating ? "Submit rating" : "Done"}
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* ─── TOAST ─── */}
      {toast && (
        <div className="fixed bottom-7 left-1/2 z-[99] -translate-x-1/2 animate-[fadeUp_0.25s_ease] rounded-pill bg-ink px-5 py-2.5 text-sm font-semibold text-white shadow-raised">
          {toast}
        </div>
      )}
    </div>
  );
}
