import { CheckIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { useLocale } from "@/lib/locale-context";

export interface StepperProps {
  /** 0-based index of the active step. */
  current: number;
  labels: string[];
}

/** Progress indicator for the checkout steps. */
export function Stepper({ current, labels }: StepperProps) {
  const { t } = useLocale();
  return (
    <div>
      {/* Announces progress to screen readers. `status` rather than `alert`:
          advancing a step is informational, not an error. */}
      <p className="sr-only" role="status">
        {t.checkout.stepOf(current + 1, labels.length)}
      </p>
      <ol className="flex items-center gap-1.5">
        {labels.map((label, index) => {
          const done = index < current;
          const active = index === current;
          return (
            <li key={label} className="flex flex-1 flex-col items-center gap-1.5">
              <div className="flex w-full items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-1 flex-1 rounded-full",
                    index === 0 && "opacity-0",
                    done || active ? "bg-brand-dark" : "bg-line",
                  )}
                />
                <span
                  className={cn(
                    "grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold",
                    done && "bg-brand-dark text-white",
                    active && "bg-brand-dark text-white ring-4 ring-mint",
                    !done && !active && "bg-surface-muted text-ink-faint",
                  )}
                >
                  {done ? <CheckIcon className="size-4" strokeWidth={3} /> : index + 1}
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-1 flex-1 rounded-full",
                    index === labels.length - 1 && "opacity-0",
                    done ? "bg-brand-dark" : "bg-line",
                  )}
                />
              </div>
              <span
                className={cn(
                  "text-center text-[0.7rem] leading-tight",
                  active ? "font-semibold text-ink" : "text-ink-soft",
                )}
              >
                {label}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
