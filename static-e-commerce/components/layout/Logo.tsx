import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { km } from "@/lib/i18n/km";

export interface LogoProps {
  className?: string;
  /** Larger treatment for the drawer header. */
  size?: "sm" | "md";
}

export function Logo({ className, size = "sm" }: LogoProps) {
  return (
    <Link
      href="/"
      className={cn("inline-flex items-center gap-1.5", className)}
      aria-label={km.brand.name}
    >
      <Image
        src="/placeholders/logo-basket.svg"
        alt=""
        width={size === "sm" ? 26 : 32}
        height={size === "sm" ? 26 : 32}
        className="shrink-0"
      />
      <span
        className={cn(
          "font-bold leading-none text-ink",
          size === "sm" ? "text-lg" : "text-xl",
        )}
      >
        {km.brand.short}
      </span>
    </Link>
  );
}
