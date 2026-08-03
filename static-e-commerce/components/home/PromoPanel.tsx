import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { ArrowRightIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { formatUsd } from "@/lib/format";
import { km } from "@/lib/i18n/km";

export interface PromoPanelProps {
  title: string;
  /** Lowest price in the promoted range, in cents. */
  fromCents: number;
  href: string;
  image: string;
  tone: "green" | "meat";
}

const toneClasses = {
  green: "bg-gradient-to-b from-brand-dark to-brand-deep",
  meat: "bg-gradient-to-b from-meat to-meat-deep",
} as const;

/**
 * Full-width feature panel, standing in for the reference layout's tall side
 * panels — those sit beside a product grid on desktop, which does not fit at
 * 390px.
 */
export function PromoPanel({
  title,
  fromCents,
  href,
  image,
  tone,
}: PromoPanelProps) {
  return (
    <section className="px-4 pt-7">
      <div
        className={cn(
          "relative overflow-hidden rounded-card px-5 pt-5 text-white",
          toneClasses[tone],
        )}
      >
        <h2 className="max-w-[11rem] text-xl font-bold leading-snug">{title}</h2>

        <p className="mt-2.5 text-sm text-white/85">
          {km.promo.startingFrom}{" "}
          <span className="text-lg font-bold text-white">
            {formatUsd(fromCents)}
          </span>
        </p>

        <ButtonLink href={href} variant="white" size="sm" className="mt-3.5">
          {km.promo.shopNow}
          <ArrowRightIcon className="size-4" strokeWidth={2.2} />
        </ButtonLink>

        <Image
          src={image}
          alt=""
          width={400}
          height={280}
          className="mx-auto mt-3 w-[74%] max-w-[240px]"
        />
      </div>
    </section>
  );
}
