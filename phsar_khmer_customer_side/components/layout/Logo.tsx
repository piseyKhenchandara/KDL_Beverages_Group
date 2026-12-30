import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { useLocale } from "@/lib/locale-context";

export interface LogoProps {
  className?: string;
  size?: "xs" | "sm" | "md";
}

export function Logo({ className, size = "sm" }: LogoProps) {
  const { t } = useLocale();

  const dimension = size === "xs" ? 48 : size === "sm" ? 72 : 96;

  return (
    <Link
      href="/"
      className={cn("inline-flex items-center gap-2", className)}
      aria-label={t.brand.name}
    >
      <Image
        src="/company logo.png"
        alt={t.brand.name}
        width={dimension}
        height={dimension}
        className="shrink-0 object-contain"
        priority
      />
      <span
        className={cn(
          "font-bold leading-tight text-brand-dark",
          size === "xs" ? "text-base" : size === "sm" ? "text-lg" : "text-xl",
        )}
      >
        {t.brand.name}
      </span>
    </Link>
  );
}
