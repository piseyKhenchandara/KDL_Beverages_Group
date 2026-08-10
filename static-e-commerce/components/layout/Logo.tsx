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

  const dimension = size === "sm" ? 28 : 36;

  return (
    <Link
      href="/"
      className={cn("inline-flex items-center", className)}
      aria-label={t.brand.name}
    >
      <Image
        src="/logo.png"
        alt={t.brand.name}
        width={dimension}
        height={dimension}
        className="shrink-0"
        priority
      />
    </Link>
  );
}
