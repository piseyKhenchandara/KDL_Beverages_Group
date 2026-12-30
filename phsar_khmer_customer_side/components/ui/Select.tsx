"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";
import { CheckIcon, ChevronDownIcon } from "./icons";

export interface SelectProps {
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder?: string;
  invalid?: boolean;
  ariaDescribedBy?: string;
  /** Optional icon rendered at the left of the trigger. */
  icon?: ReactNode;
}

/**
 * Custom single-select dropdown. Replaces the native `<select>` so the closed
 * trigger and the option panel can be styled on-brand instead of falling back
 * to the OS default.
 *
 * Accessibility: the trigger is a `button` with `aria-haspopup="listbox"` and
 * `aria-expanded`; the panel is a `listbox` with `option` children, and the
 * implementation supports the same Arrow/Home/Enter/Escape keys a native
 * select does.
 */
export function Select({
  value,
  onChange,
  options,
  placeholder,
  invalid = false,
  ariaDescribedBy,
  icon,
}: SelectProps) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const ids = useId();

  const selectedIndex = options.indexOf(value);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Close on any click outside the component.
  useEffect(() => {
    if (!open) return;
    function handlePointerDown(event: PointerEvent) {
      const target = event.target as Node;
      if (wrapperRef.current && !wrapperRef.current.contains(target)) {
        setOpen(false);
      }
    }
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open]);

  function openList() {
    setOpen(true);
    // Highlight the current selection when opening so Enter re-confirms it.
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0);
  }

  function closeList() {
    setOpen(false);
    triggerRef.current?.focus();
  }

  function selectOption(index: number) {
    if (index < 0 || index >= options.length) return;
    onChange(options[index]);
    closeList();
  }

  function handleTriggerClick() {
    if (open) closeList();
    else openList();
  }

  function handleTriggerKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    switch (event.key) {
      case "Enter":
      case " ":
      case "ArrowDown":
      case "ArrowUp":
        event.preventDefault();
        if (!open) openList();
        break;
      case "Escape":
        event.preventDefault();
        closeList();
        break;
    }
  }

  function handleListKeyDown(event: KeyboardEvent<HTMLUListElement>) {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setActiveIndex((i) => Math.min(options.length - 1, i + 1));
        break;
      case "ArrowUp":
        event.preventDefault();
        setActiveIndex((i) => Math.max(0, i - 1));
        break;
      case "Home":
        event.preventDefault();
        setActiveIndex(0);
        break;
      case "End":
        event.preventDefault();
        setActiveIndex(options.length - 1);
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        selectOption(activeIndex);
        break;
      case "Escape":
        event.preventDefault();
        closeList();
        break;
    }
  }

  // Keep the highlighted option scrolled into view.
  function focusOption(index: number) {
    const list = listRef.current;
    if (!list) return;
    const item = list.children[index] as HTMLElement | undefined;
    item?.scrollIntoView({ block: "nearest" });
  }

  const triggerClasses = cn(
    "min-h-11 w-full rounded-lg border bg-surface pl-3.5 pr-10 text-sm text-start outline-none",
    "flex items-center gap-2.5",
    "focus:border-brand-dark",
    invalid ? "border-price" : "border-line-strong",
  );

  return (
    <div ref={wrapperRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={`${ids}-listbox`}
        aria-invalid={invalid}
        aria-describedby={ariaDescribedBy}
        onClick={handleTriggerClick}
        onKeyDown={handleTriggerKeyDown}
        className={triggerClasses}
      >
        {icon && (
          <span className="shrink-0 text-brand-dark">{icon}</span>
        )}
        <span
          className={cn(
            "flex-1 truncate",
            !value && "text-ink-faint",
          )}
        >
          {value || placeholder || "—"}
        </span>
        <ChevronDownIcon
          className={cn(
            "absolute right-3 top-1/2 size-4 -translate-y-1/2 text-ink-soft transition-transform duration-200",
            open && "rotate-180",
          )}
          strokeWidth={2.2}
        />
      </button>

      {open && (
        <ul
          ref={listRef}
          id={`${ids}-listbox`}
          role="listbox"
          aria-activedescendant={`${ids}-option-${activeIndex}`}
          tabIndex={-1}
          onKeyDown={handleListKeyDown}
          onMouseLeave={() => setActiveIndex(-1)}
          className={cn(
            "absolute z-50 mt-1.5 max-h-60 w-full overflow-y-auto rounded-xl border border-line-strong bg-surface py-1 shadow-raised",
            "animate-[select-in_120ms_ease-out]",
          )}
        >
          {options.map((option, index) => {
            const isSelected = option === value;
            const isActive = index === activeIndex;
            return (
              <li
                key={option}
                id={`${ids}-option-${index}`}
                role="option"
                aria-selected={isSelected}
                onClick={() => selectOption(index)}
                onMouseEnter={() => {
                  setActiveIndex(index);
                  focusOption(index);
                }}
                onFocus={() => setActiveIndex(index)}
                className={cn(
                  "flex cursor-pointer items-center justify-between gap-2 px-3.5 py-2.5 text-sm transition-colors",
                  isActive && "bg-surface-muted",
                  isSelected ? "font-medium text-brand-dark" : "text-ink",
                )}
              >
                <span className="truncate">{option}</span>
                {isSelected && (
                  <CheckIcon className="size-4 shrink-0" strokeWidth={2.4} />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
