"use client";

import { Check, ChevronDown, type LucideIcon } from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import { createPortal } from "react-dom";

export type AdminSelectOption = {
  value: string;
  label: string;
  Icon?: LucideIcon;
};

type AdminSelectProps = {
  id: string;
  label: string;
  options: readonly AdminSelectOption[];
  value: string;
  onValueChange: (value: string) => void;
  disabled?: boolean;
  error?: string;
  triggerLabel?: string;
  name?: string;
  required?: boolean;
  ariaDescribedBy?: string;
  ariaInvalid?: boolean;
  variant?: "admin" | "invitation";
  compact?: boolean;
};

export function AdminSelect({
  id,
  label,
  options,
  value,
  onValueChange,
  disabled = false,
  error,
  triggerLabel,
  name,
  required = false,
  ariaDescribedBy,
  ariaInvalid,
  compact = false,
  variant = "admin",
}: AdminSelectProps) {
  const [open, setOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState<CSSProperties>({});
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const selectedOption = options.find((option) => option.value === value);
  const SelectedIcon = selectedOption?.Icon;
  const menuId = `${id}-options`;
  const isInvalid = ariaInvalid ?? Boolean(error);
  const describedBy = ariaDescribedBy ?? (error ? `${id}-error` : undefined);

  const updateMenuPosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) {
      return;
    }

    const triggerBounds = trigger.getBoundingClientRect();
    const viewportPadding = 8;
    const menuGap = 8;
    const estimatedMenuHeight = Math.min(240, options.length * 44 + 16);
    const spaceAbove = Math.max(0, triggerBounds.top - viewportPadding - menuGap);
    const spaceBelow = Math.max(
      0,
      window.innerHeight - triggerBounds.bottom - viewportPadding - menuGap,
    );
    const placeAbove =
      spaceBelow < estimatedMenuHeight && spaceAbove > spaceBelow;
    const maxHeight = Math.max(
      120,
      Math.min(240, placeAbove ? spaceAbove : spaceBelow),
    );

    const minWidth = compact ? Math.max(144, triggerBounds.width) : triggerBounds.width;
    const clampedWidth = Math.min(
      minWidth,
      Math.max(144, window.innerWidth - viewportPadding * 2),
    );
    const rawLeft = compact
      ? triggerBounds.right - clampedWidth
      : triggerBounds.left;
    const left = Math.max(
      viewportPadding,
      Math.min(rawLeft, window.innerWidth - clampedWidth - viewportPadding),
    );

    const nextStyle: Record<string, string | number> = {
      position: "fixed",
      left: `${left}px`,
      width: `${clampedWidth}px`,
      maxHeight: `${maxHeight}px`,
      zIndex: 60,
      touchAction: "pan-y",
    };

    if (placeAbove) {
      nextStyle.bottom = `${Math.max(
        viewportPadding,
        window.innerHeight - triggerBounds.top + menuGap,
      )}px`;
    } else {
      nextStyle.top = `${triggerBounds.bottom + menuGap}px`;
    }

    // Preserve scoped invitation theme tokens when portaled to document.body
    if (variant === "invitation") {
      const computed = window.getComputedStyle(trigger);
      for (const token of [
        "--invitation-surface",
        "--invitation-foreground",
        "--invitation-border",
        "--invitation-accent",
        "--invitation-muted",
      ]) {
        const tokenValue = computed.getPropertyValue(token).trim();
        if (tokenValue) {
          nextStyle[token] = tokenValue;
        }
      }
    }

    setMenuStyle(nextStyle as CSSProperties);
  }, [compact, options.length, variant]);

  function openMenu() {
    updateMenuPosition();
    setOpen(true);
  }

  useEffect(() => {
    if (!open) {
      return;
    }

    const selectedIndex = options.findIndex((option) => option.value === value);
    optionRefs.current[Math.max(selectedIndex, 0)]?.focus();
  }, [open, options, value]);

  useEffect(() => {
    if (!open) {
      return;
    }

    function closeOnOutsidePointer(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !containerRef.current?.contains(event.target) &&
        !menuRef.current?.contains(event.target)
      ) {
        setOpen(false);
      }
    }

    document.addEventListener("pointerdown", closeOnOutsidePointer);
    return () =>
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
  }, [open]);

  useEffect(() => {
    if (!open) {
      return;
    }

    window.addEventListener("resize", updateMenuPosition);
    document.addEventListener("scroll", updateMenuPosition, true);

    return () => {
      window.removeEventListener("resize", updateMenuPosition);
      document.removeEventListener("scroll", updateMenuPosition, true);
    };
  }, [open, updateMenuPosition]);

  function focusOption(index: number) {
    if (options.length === 0) {
      return;
    }

    const nextIndex =
      ((index % options.length) + options.length) % options.length;
    optionRefs.current[nextIndex]?.focus();
  }

  function handleTriggerKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      openMenu();
    }
  }

  function handleMenuKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const currentIndex = optionRefs.current.findIndex(
      (option) => option === document.activeElement,
    );

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        focusOption(currentIndex + 1);
        break;
      case "ArrowUp":
        event.preventDefault();
        focusOption(currentIndex - 1);
        break;
      case "Home":
        event.preventDefault();
        focusOption(0);
        break;
      case "End":
        event.preventDefault();
        focusOption(options.length - 1);
        break;
      case "Escape":
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
        break;
      case "Tab":
        setOpen(false);
        break;
    }
  }

  function chooseOption(optionValue: string) {
    onValueChange(optionValue);
    setOpen(false);
    triggerRef.current?.focus();
  }

  return (
    <div className="relative min-w-0" ref={containerRef}>
      {name && (
        <input disabled={disabled} name={name} type="hidden" value={value} />
      )}
      <button
        aria-controls={menuId}
        aria-describedby={describedBy}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={`${label}: ${selectedOption?.label ?? "Select an option"}`}
        aria-invalid={isInvalid}
        aria-required={required || undefined}
        data-placeholder={value === "" ? "true" : undefined}
        className={
          variant === "invitation"
            ? "invitation-select-trigger"
            : `admin-select-trigger flex min-h-11 items-center justify-between gap-3 rounded-control border bg-surface text-left text-sm font-medium text-foreground transition-colors hover:bg-interactive-hover active:bg-interactive-pressed disabled:cursor-not-allowed disabled:opacity-60 ${
                compact
                  ? "w-11 justify-center px-0 sm:w-full sm:justify-between sm:px-3"
                  : "w-full px-3"
              } ${error ? "border-destructive" : "border-border"}`
        }
        disabled={disabled}
        id={id}
        onClick={() => {
          if (open) {
            setOpen(false);
          } else {
            openMenu();
          }
        }}
        onKeyDown={handleTriggerKeyDown}
        ref={triggerRef}
        role="combobox"
        type="button"
      >
        {SelectedIcon && (
          <SelectedIcon aria-hidden="true" className="h-4 w-4 shrink-0" />
        )}

        {triggerLabel ? (
          <>
            <span className={compact ? "hidden sm:inline" : ""}>
              {triggerLabel}
            </span>
            <span
              className={`min-w-0 flex-1 truncate text-muted-foreground ${
                compact ? "hidden sm:inline" : ""
              }`}
            >
              {selectedOption?.label ?? "Select an option"}
            </span>
          </>
        ) : (
          <span
            className={`min-w-0 flex-1 truncate ${
              compact ? "hidden sm:inline" : ""
            }`}
          >
            {selectedOption?.label ?? "Select an option"}
          </span>
        )}

        <ChevronDown
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 transition-transform ${
            compact ? "hidden sm:block" : ""
          } ${
            variant === "invitation" ? "" : "text-muted-foreground"
          } ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && typeof document !== "undefined"
        ? createPortal(
            <div
              aria-label={label}
              className={`overflow-y-auto rounded-card p-1.5 shadow-panel ${
                variant === "invitation"
                  ? "invitation-select-menu"
                  : "border border-border bg-surface text-foreground"
              }`}
              data-swipe-ignore="true"
              id={menuId}
              onKeyDown={handleMenuKeyDown}
              ref={menuRef}
              role="listbox"
              style={menuStyle}
            >
              {options.map((option, index) => {
                const isSelected = option.value === value;
                const OptionIcon = option.Icon;
                const optionClassName =
                  variant === "invitation"
                    ? `invitation-select-option ${isSelected ? "is-selected" : ""}`
                    : `flex min-h-10 w-full items-center gap-3 rounded-control px-3 text-left text-sm transition-colors focus-visible:bg-interactive-hover ${
                        isSelected
                          ? "bg-accent text-accent-foreground"
                          : "text-foreground hover:bg-interactive-hover active:bg-interactive-pressed"
                      }`;

                return (
                  <button
                    aria-selected={isSelected}
                    className={optionClassName}
                    key={option.value}
                    onClick={() => chooseOption(option.value)}
                    ref={(element) => {
                      optionRefs.current[index] = element;
                    }}
                    role="option"
                    tabIndex={-1}
                    type="button"
                  >
                    {OptionIcon && (
                      <OptionIcon
                        aria-hidden="true"
                        className="h-4 w-4 shrink-0"
                      />
                    )}
                    <span className="min-w-0 flex-1 truncate">
                      {option.label}
                    </span>
                    {isSelected && (
                      <Check aria-hidden="true" className="h-4 w-4 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
