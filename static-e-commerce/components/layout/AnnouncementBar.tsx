import { useLocale } from "@/lib/locale-context";
import { TagIcon } from "@/components/ui/icons";

/**
 * Slim promo strip above the header. Intentionally outside the sticky region so
 * it scrolls away and gives the header its full height back.
 */
export function AnnouncementBar() {
  const { t } = useLocale();

  return (
    <div className="bg-brand-deep px-4 py-1.5 text-center text-white pt-safe md:px-6 lg:px-8">
      <p
        className="inline-flex items-center justify-center gap-1.5 text-xs font-medium"
        suppressHydrationWarning
      >
        <TagIcon className="size-3.5 shrink-0" />
        {t.promo.organicFoodsOrange}
      </p>
    </div>
  );
}
