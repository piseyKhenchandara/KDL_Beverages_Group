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

  const dimension = size === "xs" ? 36 : size === "sm" ? 56 : 72;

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
        className="shrink-0 rounded-full"
        priority
      />
      <span
        className={cn(
          "font-bold leading-tight text-brand-dark",
          size === "xs" ? "text-sm" : size === "sm" ? "text-base" : "text-lg",
        )}
      >
        {t.brand.name}
      </span>
    </Link>
  );
}
