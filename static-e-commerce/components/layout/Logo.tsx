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

  return (
    <Link
      href="/"
      className={cn("inline-flex items-center gap-1.5", className)}
      aria-label={t.brand.name}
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
        {t.brand.short}
      </span>
    </Link>
  );
}
