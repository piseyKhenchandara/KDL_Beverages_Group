"use client";

import Image from "next/image";
import Link from "next/link";

export interface PromoPanelProps {
  title: string;
  /** Lowest price in the promoted range, in cents. */
  fromCents: number;
  href: string;
  image: string;
  tone: "green" | "meat";
}

/**
 * Full-width promo banner image — clickable, links to the category.
 */
export function PromoPanel({ image, href }: PromoPanelProps) {
  return (
    <Link href={href} className="relative block w-full">
      <Image
        src={image}
        alt=""
        width={1200}
        height={400}
        className="h-auto w-full object-cover"
      />
    </Link>
  );
}
