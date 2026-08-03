"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { CheckIcon } from "@/components/ui/icons";
import { km } from "@/lib/i18n/km";

/**
 * Mint hero with the headline, subtitle and newsletter capture.
 *
 * The subscribe form does not send anything — there is no backend — but it does
 * acknowledge the submission locally so it is not a dead control. The note under
 * it says as much.
 */
export function HeroBanner() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (email.trim()) setSubmitted(true);
  }

  return (
    <section className="relative overflow-hidden bg-mint px-4 pt-7">
      <h1 className="text-[1.75rem] font-bold leading-tight">
        {km.hero.titleLine1}
        <br />
        <span className="text-brand-dark">{km.hero.titleLine2}</span>
      </h1>
      <p className="mt-2 text-sm text-ink-soft">{km.hero.subtitle}</p>

      {submitted ? (
        <div className="mt-4 flex flex-wrap items-center gap-2 rounded-pill bg-surface px-4 py-2.5 shadow-card">
          <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand-dark text-white">
            <CheckIcon className="size-4" strokeWidth={2.6} />
          </span>
          <p className="text-sm font-medium">{km.hero.subscribeThanks}</p>
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setEmail("");
            }}
            className="ml-auto text-xs font-semibold text-brand-dark underline"
          >
            {km.hero.subscribeAgain}
          </button>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="mt-4">
          <div className="flex items-center gap-1 rounded-pill bg-surface p-1 pl-4 shadow-card focus-within:ring-2 focus-within:ring-brand/40">
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder={km.hero.emailPlaceholder}
              aria-label={km.hero.emailPlaceholder}
              className="min-h-10 w-full bg-transparent text-sm outline-none placeholder:text-ink-faint"
            />
            <Button type="submit" size="sm" className="shrink-0">
              {km.hero.subscribe}
            </Button>
          </div>
        </form>
      )}

      <p className="mt-2 text-[0.7rem] text-brand-deep/70">
        {km.hero.subscribeNote}
      </p>

      <Image
        src="/placeholders/hero-basket.svg"
        alt=""
        width={400}
        height={310}
        priority
        className="mx-auto mt-3 w-full max-w-[330px]"
      />
    </section>
  );
}
