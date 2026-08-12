"use client";

import Image from "next/image";
import Link from "next/link";
import { useLocale } from "@/lib/locale-context";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import { formatUsd } from "@/lib/format";

/** Mock user data for the demo profile. */
const user = {
  name: { km: "សុខ សំណាង", en: "Sok Sannang" },
  phone: "012 345 678",
  email: "sok.sannang@example.com",
  address: {
    km: "ផ្ទះលេខ ១២, ផ្លូវ ២៧១, បឹងកក់, ភ្នំពេញ",
    en: "House 12, Street 271, Boeung Kak, Phnom Penh",
  },
  memberSince: "2025-03-15",
};

/** Locale-neutral date format (same on server and client — no hydration mismatch). */
function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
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
  const labels: Record<OrderStatus, string> = {
    delivered: t.profile.statusDelivered,
    pending: t.profile.statusPending,
    cancelled: t.profile.statusCancelled,
  };
  return (
    <span className={`inline-flex rounded-pill px-2.5 py-0.5 text-[0.7rem] font-semibold ${styles[status]}`}>
      {labels[status]}
    </span>
  );
}

export default function ProfilePage() {
  const { t, locale } = useLocale();

  return (
    <div className="pb-8">
      {/* Header card */}
      <section className="bg-gradient-to-b from-brand-dark to-brand-deep px-4 py-8 text-white md:px-6 lg:px-8">
        <div className="flex items-center gap-4">
          <div className="grid size-16 shrink-0 place-items-center rounded-full bg-white/20 text-2xl font-bold">
            {user.name[locale].charAt(0)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm text-white/70">{t.profile.greeting},</p>
            <h1 className="truncate text-xl font-bold">{user.name[locale]}</h1>
            <p className="mt-0.5 text-xs text-white/70">
              {t.profile.memberSince} {formatDate(user.memberSince)}
            </p>
          </div>
        </div>

        {/* Language toggle */}
        <div className="mt-5 flex items-center justify-between rounded-card bg-white/10 px-4 py-3 backdrop-blur-sm">
          <div className="flex items-center gap-2">
            <span className="text-base" aria-hidden="true">🌐</span>
            <span className="text-sm font-medium">{t.profile.language}</span>
          </div>
          <LanguageSwitcher />
        </div>
      </section>

      {/* Account info */}
      <section className="px-4 pt-6 md:px-6 lg:px-8">
        <h2 className="text-base font-semibold">{t.profile.info}</h2>
        <div className="mt-3 space-y-3 rounded-card border border-line bg-surface p-4">
          <InfoRow label={t.profile.name} value={user.name[locale]} />
          <InfoRow label={t.profile.phone} value={user.phone} />
          <InfoRow label={t.profile.email} value={user.email} />
          <InfoRow label={t.profile.address} value={user.address[locale]} />
        </div>
        <button
          type="button"
          className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-dark"
        >
          {t.profile.edit}
          <span aria-hidden="true">→</span>
        </button>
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
          <div className="mt-3 space-y-2">
            {orders.map((order) => (
              <article
                key={order.id}
                className="rounded-card border border-line bg-surface p-3.5"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">{order.id}</p>
                    <p className="text-xs text-ink-faint">
                      {formatDate(order.date)}
                      {" · "}{order.items} {locale === "km" ? "មុខ" : order.items === 1 ? "item" : "items"}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-semibold">{formatUsd(order.totalCents)}</p>
                    <StatusBadge status={order.status} />
                  </div>
                </div>
                <button
                  type="button"
                  className="mt-2 text-xs font-semibold text-brand-dark"
                >
                  {t.profile.viewDetails}
                </button>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Actions */}
      <section className="px-4 pt-8 md:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-price"
        >
          {t.profile.logout}
        </Link>
      </section>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5 border-b border-line pb-3 last:border-0 last:pb-0">
      <dt className="text-xs text-ink-faint">{label}</dt>
      <dd className="text-sm font-medium">{value}</dd>
    </div>
  );
}
