"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useLocale } from "@/lib/locale-context";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import { formatUsd } from "@/lib/format";
import { mockUser as user } from "@/lib/mock-user";

/** Locale-neutral date format (same on server and client — no hydration mismatch). */
function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}
function formatMonthYear(dateStr: string): string {
  const d = new Date(dateStr);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${months[d.getMonth()]} ${d.getFullYear()}`;
}

/* ---------------------------------------------------------------------- *
 * Small inline icon set — line-style, matches the weight/size convention
 * of the rest of the UI (size-4/size-5 + strokeWidth prop). Swap these for
 * your shared icon component if/when this lands in components/ui/icons.
 * ---------------------------------------------------------------------- */

type IconProps = { className?: string; strokeWidth?: number };

function GlobeIcon({ className, strokeWidth = 1.75 }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth={strokeWidth} />
      <path
        d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3Z"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PhoneIcon({ className, strokeWidth = 1.75 }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M6.5 3h3l1.5 4.5-2.2 1.8a12.5 12.5 0 0 0 5.9 5.9l1.8-2.2L21 14.5v3a2 2 0 0 1-2.2 2C11.6 19 5 12.4 4.5 5.2A2 2 0 0 1 6.5 3Z"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MailIcon({ className, strokeWidth = 1.75 }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="3.5" y="5.5" width="17" height="13" rx="2" stroke="currentColor" strokeWidth={strokeWidth} />
      <path d="m4.5 7 7.5 6 7.5-6" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function PinIcon({ className, strokeWidth = 1.75 }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 21s7-6.1 7-11.5A7 7 0 0 0 5 9.5C5 14.9 12 21 12 21Z"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      <circle cx="12" cy="9.5" r="2.25" stroke="currentColor" strokeWidth={strokeWidth} />
    </svg>
  );
}

function ChevronRightIcon({ className, strokeWidth = 2 }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="m9 5 7 7-7 7" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function PencilIcon({ className, strokeWidth = 1.75 }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M4 20h4L18.5 9.5a2.1 2.1 0 0 0-3-3L5 17v3Z"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PackageIcon({ className, strokeWidth = 1.75 }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 3 4 7v10l8 4 8-4V7l-8-4Z"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      <path d="M4 7l8 4 8-4M12 11v10" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function LogOutIcon({ className, strokeWidth = 1.75 }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M4 12h11"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

type OrderStatus = "delivered" | "pending" | "cancelled";

interface Order {
  id: string;
  date: string;
  totalCents: number;
  status: OrderStatus;
  items: number;
}

/** Mock order history for the demo. */
const orders: Order[] = [
  { id: "#KD-A7F3B2", date: "2026-07-28", totalCents: 1247, status: "delivered", items: 3 },
  { id: "#KD-E9M1X8", date: "2026-07-15", totalCents: 899, status: "delivered", items: 2 },
  { id: "#KD-K2P5Q9", date: "2026-07-02", totalCents: 2149, status: "pending", items: 5 },
  { id: "#KD-W4N7J3", date: "2026-06-18", totalCents: 549, status: "cancelled", items: 1 },
];

function StatusBadge({ status }: { status: OrderStatus }) {
  const { t } = useLocale();
  const styles: Record<OrderStatus, string> = {
    delivered: "bg-mint text-brand-deep",
    pending: "bg-star/30 text-ink",
    cancelled: "bg-price/10 text-price",
  };
  const dotStyles: Record<OrderStatus, string> = {
    delivered: "bg-brand-deep",
    pending: "bg-ink",
    cancelled: "bg-price",
  };
  const labels: Record<OrderStatus, string> = {
    delivered: t.profile.statusDelivered,
    pending: t.profile.statusPending,
    cancelled: t.profile.statusCancelled,
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-pill px-2.5 py-0.5 text-[0.7rem] font-semibold ${styles[status]}`}>
      <span className={`size-1.5 rounded-full ${dotStyles[status]}`} aria-hidden="true" />
      {labels[status]}
    </span>
  );
}

export default function ProfilePage() {
  const { t, locale } = useLocale();
  const deliveredCount = orders.filter((o) => o.status === "delivered").length;
  const [avatarFailed, setAvatarFailed] = useState(false);
  // `mockUser` may not have this field yet — optional so nothing breaks
  // until it's wired up to a real photo (upload, OAuth provider, etc).
  const avatarUrl = (user as { avatarUrl?: string }).avatarUrl;

  return (
    <div className="mx-auto max-w-[979px] pb-8">
      {/* Header card */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-dark to-brand-deep px-4 py-8 text-white md:px-6 lg:px-8">
        {/* Quiet decorative depth — a single soft glow, not a pattern */}
        <div
          className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-white/10 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative flex items-center gap-4">
          <div className="relative shrink-0">
            <img
              src="https://api.dicebear.com/9.x/adventurer/svg?seed=SokSannang&backgroundColor=3bb77e"
              alt={user.name[locale]}
              className="size-16 rounded-full object-cover ring-2 ring-white/30"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm text-white/70">{t.profile.greeting},</p>
            <h1 className="truncate text-xl font-bold">{user.name[locale]}</h1>
            <p className="mt-0.5 text-xs text-white/70">
              {t.profile.memberSince} {formatMonthYear(user.memberSince)}
              {" · "}
              {deliveredCount} {t.profile.orders}
            </p>
          </div>
        </div>

      </section>

      {/* Account info */}
      <section className="px-4 pt-6 md:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">{t.profile.info}</h2>
          <button
            type="button"
            className="inline-flex items-center gap-1 text-sm font-semibold text-brand-dark transition-colors hover:text-brand-deep"
          >
            {t.profile.edit}
            <ChevronRightIcon className="size-4" />
          </button>
        </div>
        <div className="mt-3 divide-y divide-line rounded-card border border-line bg-surface">
          <InfoRow icon={<PhoneIcon className="size-4.5" />} label={t.profile.phone} value={user.phone} />
          <InfoRow icon={<MailIcon className="size-4.5" />} label={t.profile.email} value={user.email} />
          <InfoRow icon={<PinIcon className="size-4.5" />} label={t.profile.address} value={user.address[locale]} />
        </div>

        {/* Birthday mock preview card */}
        <div className="mt-3 flex items-center justify-between rounded-card border border-purple-200/80 bg-gradient-to-r from-purple-50/70 via-pink-50/60 to-purple-50/70 p-3.5 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-purple-100 text-base shadow-sm">
              🎂
            </span>
            <div>
              <p className="text-sm font-semibold text-ink">
                {locale === "km" ? "សារជូនពរខួបកំណើត (Mock Demo)" : "Birthday Greeting (Mock Demo)"}
              </p>
              <p className="text-xs text-ink-faint">
                {locale === "km" ? "លោតស្វ័យប្រវត្តបន្ទាប់ពីបើកវេបសាយ 2 នាទី" : "Auto pops up 2 mins after website is opened"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("open-birthday-popup"))}
            className="shrink-0 rounded-pill bg-brand-dark px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-deep active:scale-95"
          >
            {locale === "km" ? "មើលផ្ទាំង Pop-up" : "Preview Pop-up"}
          </button>
        </div>
      </section>

      {/* Order history */}
      <section className="px-4 pt-8 md:px-6 lg:px-8">
        <h2 className="text-base font-semibold">{t.profile.orders}</h2>

        {orders.length === 0 ? (
          <div className="mt-3 flex flex-col items-center rounded-card border border-line bg-surface py-10 text-center">
            <Image
              src="/placeholders/empty-cart.svg"
              alt=""
              width={200}
              height={170}
              className="w-28 opacity-60"
            />
            <p className="mt-3 text-sm text-ink-soft">{t.profile.noOrders}</p>
          </div>
        ) : (
          <div className="mt-3 space-y-2.5">
            {orders.map((order) => (
              <article
                key={order.id}
                className="group flex items-center gap-3 rounded-card border border-line bg-surface p-3.5 transition-colors hover:border-brand-dark/30"
              >
                <div className="grid size-10 shrink-0 place-items-center rounded-full bg-surface-muted text-ink-soft">
                  <PackageIcon className="size-4.5" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">{order.id}</p>
                  <p className="text-xs text-ink-faint">
                    {formatDate(order.date)}
                    {" · "}
                    {order.items} {locale === "km" ? "មុខ" : order.items === 1 ? "item" : "items"}
                  </p>
                </div>

                <div className="shrink-0 text-right">
                  <p className="text-sm font-semibold">{formatUsd(order.totalCents)}</p>
                  <div className="mt-1">
                    <StatusBadge status={order.status} />
                  </div>
                </div>

                <ChevronRightIcon className="size-4 shrink-0 text-ink-faint transition-transform group-hover:translate-x-0.5" />
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Driver app */}
      <section className="px-4 pt-8 md:px-6 lg:px-8">
        <Link
          href="/driver"
          className="flex items-center gap-3 rounded-card border border-line bg-brand-dark p-4 text-white shadow-card transition-colors hover:bg-brand-deep"
        >
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white/15">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-5" aria-hidden="true">
              <path d="M3 7h10v9H3z" />
              <path d="M13 10h4l3 3v3h-7z" />
              <circle cx="7" cy="18.5" r="1.8" />
              <circle cx="16.5" cy="18.5" r="1.8" />
            </svg>
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">{t.delivery.driverApp}</p>
            <p className="text-xs text-white/70">{t.delivery.title}</p>
          </div>
          <ChevronRightIcon className="size-5 shrink-0 text-white/60" />
        </Link>
      </section>

      {/* Actions */}
      <section className="px-4 pt-8 md:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-price transition-colors hover:text-price/80"
        >
          <LogOutIcon className="size-4" />
          {t.profile.logout}
        </Link>
      </section>
    </div>
  );
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 p-4">
      <div className="grid size-9 shrink-0 place-items-center rounded-full bg-surface-muted text-ink-soft">
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <dt className="text-xs text-ink-faint">{label}</dt>
        <dd className="truncate text-sm font-medium">{value}</dd>
      </div>
    </div>
  );
}