import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { useLocale } from "@/lib/locale-context";

export interface LogoProps {
  className?: string;
  /** Larger treatment for the drawer header. */
  size?: "sm" | "md";
}

export function Logo({ className, size = "sm" }: LogoProps) {
  const { t } = useLocale();

  const brandName = t.brand.name || t.brand.short || "Phsar Khmer";

  return (
    <Link
      href="/"
      className={cn("inline-flex items-center gap-2", className)}
      aria-label={brandName}
    >
      <Image
        src="/phsar-khmer-logo.png"
        alt={brandName}
        width={size === "sm" ? 40 : 52}
        height={size === "sm" ? 52 : 68}
        className={cn(
          "shrink-0 object-contain",
          size === "sm" ? "h-9 w-auto md:h-10" : "h-11 w-auto md:h-12",
        )}
        priority
      />
      {t.brand.name && (
        <span
          className={cn(
            "font-bold leading-tight text-brand-dark",
            size === "sm" ? "text-base" : "text-lg",
          )}
        >
          {t.brand.name}
        </span>
      )}
    </Link>
  );
}
