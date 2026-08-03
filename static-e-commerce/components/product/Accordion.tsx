"use client";

import { useState, type ReactNode } from "react";
import { ChevronDownIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

export interface AccordionProps {
  title: string;
  children: ReactNode;
  /** Open on first render. */
  defaultOpen?: boolean;
}

/**
 * Disclosure row.
 *
 * Content stays mounted and is hidden with `hidden` rather than removed, so
 * in-page find still reaches it.
 */
export function Accordion({ title, children, defaultOpen = false }: AccordionProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-line">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className="flex min-h-12 w-full items-center justify-between gap-3 text-left text-sm font-semibold"
      >
        {title}
        <ChevronDownIcon
          className={cn(
            "size-5 shrink-0 text-ink-soft transition-transform",
            open && "rotate-180",
          )}
        />
      </button>
      <div hidden={!open} className="pb-3.5 text-sm leading-relaxed text-ink-soft">
        {children}
      </div>
    </div>
  );
}
