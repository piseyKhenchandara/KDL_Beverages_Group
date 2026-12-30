import Link from "next/link";
import { cn } from "@/lib/cn";
import { useLocale } from "@/lib/locale-context";
import { ChevronRightIcon } from "./icons";

export interface SectionHeaderProps {
  title: string;
  /** When set, a "view all" link is rendered on the trailing edge. */
  href?: string;
  /** Overrides the default "view all" wording. */
  actionLabel?: string;
  className?: string;
}

export function SectionHeader({
  title,
  href,
  actionLabel,
  className,
}: SectionHeaderProps) {
  const { t } = useLocale();
  return (
    <div className={cn("flex items-end justify-between gap-3", className)}>
      <h2 className="text-lg font-bold leading-tight">{title}</h2>
      {href && (
        <Link
          href={href}
          className="inline-flex shrink-0 items-center gap-0.5 text-sm font-medium text-brand-dark hover:text-brand-deep"
        >
          {actionLabel ?? t.sections.viewAll}
          <ChevronRightIcon className="size-4" />
        </Link>
      )}
    </div>
  );
}
