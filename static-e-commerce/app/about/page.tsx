"use client";

import Image from "next/image";
import Link from "next/link";
import { SiteFooter } from "@/components/layout/SiteFooter";
import {
  AwardIcon,
  CheckIcon,
  ClockIcon,
  LeafIcon,
  MapPinIcon,
  PhoneIcon,
  SendIcon,
  ShieldCheckIcon,
  SparklesIcon,
  TagIcon,
  TruckIcon,
  UsersIcon,
} from "@/components/ui/icons";
import { useLocale } from "@/lib/locale-context";

export default function AboutPage() {
  const { t } = useLocale();

  const provinces = [
    { km: "ខេត្តកណ្តាល", en: "Kandal Province", type: { km: "បន្លែស្លឹក និងត្រកួន", en: "Leafy Greens & Spinach" } },
    { km: "ខេត្តកំពត", en: "Kampot Province", type: { km: "ម្រេច និងបន្លែសរីរាង្គ", en: "Organic Herbs & Pepper" } },
    { km: "ខេត្តបាត់ដំបង", en: "Battambang", type: { km: "ផ្លែឈើ និងបន្លែឫស", en: "Fruits & Root Crops" } },
    { km: "ខេត្តមណ្ឌលគិរី", en: "Mondulkiri", type: { km: "ការ៉ុត និងផ្កាខាត់ណា", en: "Carrots & Broccoli" } },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      {/* Main Content Container */}
      <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 md:py-10 space-y-10 md:space-y-14">
        
        {/* ================================================================= */}
        {/* HERO SECTION                                                      */}
        {/* ================================================================= */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-deep via-brand-dark to-[#0f4728] p-6 text-white shadow-xl md:p-12">
          {/* Subtle decorative glow & patterns */}
          <div
            className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-mint/15 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-20 -left-20 size-72 rounded-full bg-brand-light/10 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative z-10 flex flex-col items-center text-center md:flex-row md:items-center md:text-left gap-6 md:gap-10">
            {/* Logo Badge */}
            <div className="relative flex size-28 shrink-0 items-center justify-center rounded-full bg-white p-2.5 shadow-2xl ring-4 ring-white/20 sm:size-32 md:size-36">
              <Image
                src="/company logo.png"
                alt="KDL Beverages Group Logo"
                width={120}
                height={120}
                className="h-full w-full object-contain rounded-full"
                priority
              />
            </div>

            {/* Hero Text */}
            <div className="flex-1 space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold backdrop-blur-md">
                <SparklesIcon className="size-3.5 text-yellow-300" />
                <span>{t.about.heroTag}</span>
              </div>

              <h1 className="text-2xl font-black tracking-tight sm:text-3xl md:text-4xl text-white">
                {t.about.heroTitle}
              </h1>

              <p className="max-w-2xl text-sm sm:text-base leading-relaxed text-white/90 font-normal">
                {t.about.heroSubtitle}
              </p>

              {/* Quick Actions */}
              <div className="pt-2 flex flex-wrap justify-center md:justify-start gap-3">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-brand-dark shadow-md transition-transform hover:scale-105 active:scale-95"
                >
                  <LeafIcon className="size-4 text-brand-dark" />
                  {t.about.contact.shopNow}
                </Link>
                <a
                  href="#contact"
                  className="inline-flex items-center gap-2 rounded-full bg-white/20 border border-white/30 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/30 active:scale-95"
                >
                  <PhoneIcon className="size-4" />
                  {t.footer.links.contact}
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* STATS OVERVIEW                                                    */}
        {/* ================================================================= */}
        <section className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
          <div className="flex flex-col items-center justify-center rounded-2xl border border-line bg-surface p-4 text-center shadow-xs transition-transform hover:border-brand/40">
            <span className="text-2xl font-black text-brand-dark sm:text-3xl md:text-4xl">
              {t.about.stats.years.value}
            </span>
            <span className="mt-1 text-xs sm:text-sm font-medium text-ink-soft">
              {t.about.stats.years.label}
            </span>
          </div>

          <div className="flex flex-col items-center justify-center rounded-2xl border border-line bg-surface p-4 text-center shadow-xs transition-transform hover:border-brand/40">
            <span className="text-2xl font-black text-brand-dark sm:text-3xl md:text-4xl">
              {t.about.stats.farmers.value}
            </span>
            <span className="mt-1 text-xs sm:text-sm font-medium text-ink-soft">
              {t.about.stats.farmers.label}
            </span>
          </div>

          <div className="flex flex-col items-center justify-center rounded-2xl border border-line bg-surface p-4 text-center shadow-xs transition-transform hover:border-brand/40">
            <span className="text-2xl font-black text-brand-dark sm:text-3xl md:text-4xl">
              {t.about.stats.products.value}
            </span>
            <span className="mt-1 text-xs sm:text-sm font-medium text-ink-soft">
              {t.about.stats.products.label}
            </span>
          </div>

          <div className="flex flex-col items-center justify-center rounded-2xl border border-line bg-surface p-4 text-center shadow-xs transition-transform hover:border-brand/40">
            <span className="text-2xl font-black text-brand-dark sm:text-3xl md:text-4xl">
              {t.about.stats.satisfaction.value}
            </span>
            <span className="mt-1 text-xs sm:text-sm font-medium text-ink-soft">
              {t.about.stats.satisfaction.label}
            </span>
          </div>
        </section>

        {/* ================================================================= */}
        {/* TWO CORE PILLARS: CHIP MONG DEALERSHIP & FARM-FRESH SOURCING      */}
        {/* ================================================================= */}
        <section className="grid gap-6 md:grid-cols-2">
          {/* Card 1: 10+ Years Chip Mong Dealership */}
          <div className="flex flex-col justify-between rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-card transition-all hover:shadow-raised">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 border border-red-200 px-3 py-1 text-xs font-bold text-red-700">
                  <AwardIcon className="size-3.5 text-red-600" />
                  {t.about.dealership.badge}
                </span>
                <span className="text-xs font-semibold text-ink-faint">10+ Years</span>
              </div>

              <h2 className="text-lg sm:text-xl font-bold text-ink leading-snug">
                {t.about.dealership.title}
              </h2>

              <p className="text-sm leading-relaxed text-ink-soft">
                {t.about.dealership.description}
              </p>

              <ul className="space-y-2.5 pt-2 border-t border-line">
                <li className="flex items-start gap-2.5 text-xs sm:text-sm text-ink font-medium">
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-700">
                    <CheckIcon className="size-3.5 stroke-[2.5]" />
                  </span>
                  <span>{t.about.dealership.bullet1}</span>
                </li>
                <li className="flex items-start gap-2.5 text-xs sm:text-sm text-ink font-medium">
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-700">
                    <CheckIcon className="size-3.5 stroke-[2.5]" />
                  </span>
                  <span>{t.about.dealership.bullet2}</span>
                </li>
                <li className="flex items-start gap-2.5 text-xs sm:text-sm text-ink font-medium">
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-700">
                    <CheckIcon className="size-3.5 stroke-[2.5]" />
                  </span>
                  <span>{t.about.dealership.bullet3}</span>
                </li>
              </ul>
            </div>

            <div className="mt-6 rounded-2xl bg-surface-muted p-4 border border-line flex items-center gap-3">
              <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-white shadow-xs border border-line">
                <AwardIcon className="size-5 text-red-600" />
              </div>
              <p className="text-xs text-ink-soft">
                <strong className="font-semibold text-ink block">Official Chip Mong Partner</strong>
                Guaranteed genuine factory supply with wholesale support.
              </p>
            </div>
          </div>

          {/* Card 2: Fresh Farm Produce Direct from Cambodian Farmers (WITH PHOTO PROOF) */}
          <div className="flex flex-col justify-between rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-card transition-all hover:shadow-raised overflow-hidden">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-mint border border-brand/20 px-3 py-1 text-xs font-bold text-brand-dark">
                  <LeafIcon className="size-3.5 text-brand" />
                  {t.about.farmerSourcing.badge}
                </span>
                <span className="text-xs font-semibold text-ink-faint">Fresh Daily</span>
              </div>

              {/* Photo Proof: Farmer Harvest */}
              <div className="relative overflow-hidden rounded-2xl border border-line shadow-xs group">
                <Image
                  src="/about/cambodian-farmer-harvest.jpg"
                  alt="Cambodian farmer proudly holding fresh vegetable harvest basket"
                  width={600}
                  height={450}
                  className="h-48 sm:h-52 w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute bottom-2 left-2 right-2 rounded-xl bg-black/60 backdrop-blur-md px-3 py-1.5 text-white flex items-center gap-2">
                  <UsersIcon className="size-3.5 text-mint" />
                  <span className="text-[0.7rem] font-medium leading-tight line-clamp-1">
                    {t.about.farmerStory.photoProofBadge}
                  </span>
                </div>
              </div>

              <h2 className="text-lg sm:text-xl font-bold text-ink leading-snug">
                {t.about.farmerSourcing.title}
              </h2>

              <p className="text-sm leading-relaxed text-ink-soft">
                {t.about.farmerSourcing.description}
              </p>

              <ul className="space-y-2.5 pt-2 border-t border-line">
                <li className="flex items-start gap-2.5 text-xs sm:text-sm text-ink font-medium">
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-mint text-brand-dark">
                    <CheckIcon className="size-3.5 stroke-[2.5]" />
                  </span>
                  <span>{t.about.farmerSourcing.bullet1}</span>
                </li>
                <li className="flex items-start gap-2.5 text-xs sm:text-sm text-ink font-medium">
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-mint text-brand-dark">
                    <CheckIcon className="size-3.5 stroke-[2.5]" />
                  </span>
                  <span>{t.about.farmerSourcing.bullet2}</span>
                </li>
                <li className="flex items-start gap-2.5 text-xs sm:text-sm text-ink font-medium">
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-mint text-brand-dark">
                    <CheckIcon className="size-3.5 stroke-[2.5]" />
                  </span>
                  <span>{t.about.farmerSourcing.bullet3}</span>
                </li>
              </ul>
            </div>

            <div className="mt-6 rounded-2xl bg-surface-muted p-4 border border-line flex items-center gap-3">
              <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-white shadow-xs border border-line">
                <UsersIcon className="size-5 text-brand-dark" />
              </div>
              <p className="text-xs text-ink-soft">
                <strong className="font-semibold text-ink block">Direct Farmer Support</strong>
                Empowering Cambodian farmers across Kandal, Kampot, Battambang & Mondulkiri.
              </p>
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* WHY CHOOSE KDL: 4 TRUST & QUALITY PILLARS                         */}
        {/* ================================================================= */}
        <section className="space-y-6 rounded-3xl bg-surface-muted p-6 sm:p-10 border border-line">
          <div className="text-center space-y-1.5 max-w-xl mx-auto">
            <h2 className="text-xl sm:text-2xl font-bold text-ink">
              {t.about.pillars.title}
            </h2>
            <p className="text-xs sm:text-sm text-ink-soft">
              {t.about.pillars.subtitle}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* Pillar 1 */}
            <div className="flex flex-col gap-2 rounded-2xl bg-surface p-5 border border-line shadow-xs">
              <div className="grid size-11 place-items-center rounded-xl bg-mint text-brand-dark">
                <LeafIcon className="size-5" />
              </div>
              <h3 className="text-sm font-bold text-ink">
                {t.about.pillars.pillar1Title}
              </h3>
              <p className="text-xs leading-relaxed text-ink-soft">
                {t.about.pillars.pillar1Desc}
              </p>
            </div>

            {/* Pillar 2 */}
            <div className="flex flex-col gap-2 rounded-2xl bg-surface p-5 border border-line shadow-xs">
              <div className="grid size-11 place-items-center rounded-xl bg-red-50 text-red-600">
                <ShieldCheckIcon className="size-5" />
              </div>
              <h3 className="text-sm font-bold text-ink">
                {t.about.pillars.pillar2Title}
              </h3>
              <p className="text-xs leading-relaxed text-ink-soft">
                {t.about.pillars.pillar2Desc}
              </p>
            </div>

            {/* Pillar 3 */}
            <div className="flex flex-col gap-2 rounded-2xl bg-surface p-5 border border-line shadow-xs">
              <div className="grid size-11 place-items-center rounded-xl bg-amber-50 text-amber-700">
                <TagIcon className="size-5" />
              </div>
              <h3 className="text-sm font-bold text-ink">
                {t.about.pillars.pillar3Title}
              </h3>
              <p className="text-xs leading-relaxed text-ink-soft">
                {t.about.pillars.pillar3Desc}
              </p>
            </div>

            {/* Pillar 4 */}
            <div className="flex flex-col gap-2 rounded-2xl bg-surface p-5 border border-line shadow-xs">
              <div className="grid size-11 place-items-center rounded-xl bg-blue-50 text-blue-600">
                <TruckIcon className="size-5" />
              </div>
              <h3 className="text-sm font-bold text-ink">
                {t.about.pillars.pillar4Title}
              </h3>
              <p className="text-xs leading-relaxed text-ink-soft">
                {t.about.pillars.pillar4Desc}
              </p>
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* LOCAL FARMER STORY & PLANTATION FIELD PROOF                       */}
        {/* ================================================================= */}
        <section className="relative overflow-hidden rounded-3xl border border-line bg-surface p-6 sm:p-10 shadow-card space-y-6">
          <div className="max-w-3xl space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand-dark">
              <UsersIcon className="size-3.5" />
              {t.about.farmerStory.badge}
            </span>

            <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-ink">
              {t.about.farmerStory.title}
            </h2>

            <p className="text-sm sm:text-base leading-relaxed text-ink-soft font-normal">
              {t.about.farmerStory.body}
            </p>
          </div>

          {/* Big Plantation Proof Banner */}
          <div className="relative overflow-hidden rounded-2xl border border-line shadow-md group">
            <Image
              src="/about/cambodia-organic-farm.jpg"
              alt="Cambodian organic vegetable farm plantation harvest during sunrise"
              width={1200}
              height={675}
              className="h-64 sm:h-80 md:h-96 w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent flex flex-col justify-end p-4 sm:p-6 text-white">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-mint">
                <LeafIcon className="size-4" />
                <span>{t.about.farmerStory.photoProofBadge}</span>
              </div>
              <p className="mt-1 text-xs sm:text-sm text-white/90 font-medium">
                {t.about.farmerStory.quote}
              </p>
            </div>
          </div>

          {/* Key Farming Provinces Grid */}
          <div className="space-y-3 pt-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-ink-soft">
              {t.about.farmerStory.provincesTitle}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {provinces.map((prov) => (
                <div
                  key={prov.en}
                  className="flex flex-col gap-1 rounded-xl bg-surface-muted p-3 border border-line"
                >
                  <span className="flex items-center gap-1.5 text-xs font-bold text-ink">
                    <MapPinIcon className="size-3.5 text-brand-dark" />
                    {prov.km}
                  </span>
                  <span className="text-[0.7rem] text-ink-soft">
                    {prov.type.km}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* CONTACT & ORDERING HUB (ID="contact")                             */}
        {/* ================================================================= */}
        <section
          id="contact"
          className="scroll-mt-20 rounded-3xl border border-line bg-surface p-6 sm:p-10 shadow-card space-y-8"
        >
          <div className="text-center space-y-1.5 max-w-xl mx-auto">
            <h2 className="text-xl sm:text-2xl font-bold text-ink">
              {t.about.contact.title}
            </h2>
            <p className="text-xs sm:text-sm text-ink-soft">
              {t.about.contact.subtitle}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
            {/* Phone Hotline 1 */}
            <div className="flex flex-col justify-between rounded-2xl bg-surface-muted p-5 border border-line">
              <div className="space-y-2">
                <div className="flex size-10 items-center justify-center rounded-xl bg-brand text-white shadow-xs">
                  <PhoneIcon className="size-5" />
                </div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-soft">
                  {t.about.contact.hotline}
                </h3>
                <p className="text-lg sm:text-xl font-black text-brand-dark">
                  {t.about.contact.phone}
                </p>
              </div>
              <a
                href={`tel:${t.about.contact.phone.replace(/\s+/g, "")}`}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-brand-dark active:scale-98"
              >
                <PhoneIcon className="size-3.5" />
                {t.about.contact.callNow}
              </a>
            </div>

            {/* Alternate Phone / Telegram */}
            <div className="flex flex-col justify-between rounded-2xl bg-surface-muted p-5 border border-line">
              <div className="space-y-2">
                <div className="flex size-10 items-center justify-center rounded-xl bg-[#0088cc] text-white shadow-xs">
                  <SendIcon className="size-5" />
                </div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-soft">
                  Telegram & Sales Line
                </h3>
                <p className="text-lg sm:text-xl font-black text-ink">
                  {t.about.contact.secondaryPhone}
                </p>
              </div>
              <a
                href="https://t.me/kdlbeverages"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0088cc] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#0077b5] active:scale-98"
              >
                <SendIcon className="size-3.5" />
                {t.about.contact.chatTelegram}
              </a>
            </div>

            {/* Address & Working Hours */}
            <div className="flex flex-col justify-between rounded-2xl bg-surface-muted p-5 border border-line sm:col-span-2 md:col-span-1">
              <div className="space-y-3">
                <div className="flex size-10 items-center justify-center rounded-xl bg-surface text-ink border border-line shadow-xs">
                  <MapPinIcon className="size-5 text-brand-dark" />
                </div>
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-soft">
                    {t.about.contact.addressLabel}
                  </h3>
                  <p className="text-xs sm:text-sm font-medium text-ink mt-0.5">
                    {t.about.contact.addressValue}
                  </p>
                </div>
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-soft flex items-center gap-1">
                    <ClockIcon className="size-3 text-ink-soft" />
                    {t.about.contact.hoursLabel}
                  </h3>
                  <p className="text-xs sm:text-sm font-medium text-ink mt-0.5">
                    {t.about.contact.hoursValue}
                  </p>
                </div>
              </div>

              <Link
                href="/shop"
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-surface border border-brand-dark/30 px-4 py-2.5 text-xs font-bold text-brand-dark transition-colors hover:bg-mint active:scale-98"
              >
                <LeafIcon className="size-3.5 text-brand-dark" />
                {t.about.contact.shopNow}
              </Link>
            </div>
          </div>
        </section>

      </div>

      {/* Footer */}
      <SiteFooter />
    </div>
  );
}
