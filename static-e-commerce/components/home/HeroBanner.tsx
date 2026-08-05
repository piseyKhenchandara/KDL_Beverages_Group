"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { CheckIcon } from "@/components/ui/icons";
import { useLocale } from "@/lib/locale-context";

/**
 * Mint hero with the headline, subtitle and newsletter capture.
 *
 * Mobile keeps the stacked layout. From `md` the copy and basket sit side by side.
 * The subscribe form does not send anything — there is no backend — but it does
 * acknowledge the submission locally so it is not a dead control.
 */
export function HeroBanner() {
  const { t } = useLocale();
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (email.trim()) setSubmitted(true);
  }

  return (
    <section className="relative overflow-hidden bg-mint px-4 pt-7 md:px-6 lg:px-8 md:pt-10 lg:pt-12">
      <div className="md:grid md:grid-cols-2 md:items-center md:gap-8 lg:gap-12">
        <div className="md:pb-10">
          <h1 className="text-[1.75rem] font-bold leading-tight md:text-3xl lg:text-4xl lg:leading-tight">
            {t.hero.titleLine1}
            <br />
            <span className="text-brand-dark">{t.hero.titleLine2}</span>
          </h1>
          <p className="mt-2 text-sm text-ink-soft md:mt-3 md:text-base">
            {t.hero.subtitle}
          </p>

          {submitted ? (
            <div className="mt-4 flex flex-wrap items-center gap-2 rounded-pill bg-surface px-4 py-2.5 shadow-card md:mt-6 md:max-w-md">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand-dark text-white">
                <CheckIcon className="size-4" strokeWidth={2.6} />
              </span>
              <p className="text-sm font-medium">{t.hero.subscribeThanks}</p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setEmail("");
                }}
                className="ml-auto text-xs font-semibold text-brand-dark underline"
              >
                {t.hero.subscribeAgain}
              </button>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="mt-4 md:mt-6 md:max-w-md">
              <div className="flex items-center gap-1 rounded-pill bg-surface p-1 pl-4 shadow-card focus-within:ring-2 focus-within:ring-brand/40">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder={t.hero.emailPlaceholder}
                  aria-label={t.hero.emailPlaceholder}
                  className="min-h-10 w-full bg-transparent text-sm outline-none placeholder:text-ink-faint"
                />
                <Button type="submit" size="sm" className="shrink-0">
                  {t.hero.subscribe}
                </Button>
              </div>
            </form>
          )}

          <p className="mt-2 text-[0.7rem] text-brand-deep/70">
            {t.hero.subscribeNote}
          </p>
        </div>

        <Image
          src="/placeholders/hero-basket.svg"
          alt=""
          width={400}
          height={310}
          priority
          className="mx-auto mt-3 w-full max-w-[330px] md:mt-0 md:max-w-none lg:max-w-[420px]"
        />
      </div>
    </section>
  );
}
