"use client";

import {
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock3,
} from "lucide-react";
import { DayPicker, type ChevronProps } from "react-day-picker";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";

type LocalDateTimePickerProps = {
  id: string;
  label: string;
  date: string;
  time: string;
  optional?: boolean;
  disabled?: boolean;
  error?: string;
  onDateChange: (value: string) => void;
  onTimeChange: (value: string) => void;
};

export function LocalDateTimePicker({
  id,
  label,
  date,
  time,
  optional = false,
  disabled = false,
  error,
  onDateChange,
  onTimeChange,
}: LocalDateTimePickerProps) {
  const dateId = `${id}-date`;
  const timeId = `${id}-time`;
  const errorId = `${id}-error`;
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [timePickerOpen, setTimePickerOpen] = useState(false);
  const [displayMonth, setDisplayMonth] = useState(
    () => parseLocalDate(date) ?? new Date(2000, 0, 1),
  );
  const [hourOverride, setHourOverride] = useState<string>();
  const [minuteOverride, setMinuteOverride] = useState<string>();
  const [popoverPlacement, setPopoverPlacement] = useState<"above" | "below">(
    "below",
  );
  const [popoverMaxHeight, setPopoverMaxHeight] = useState(400);
  const calendarContainerRef = useRef<HTMLDivElement>(null);
  const calendarTriggerRef = useRef<HTMLButtonElement>(null);
  const timeContainerRef = useRef<HTMLDivElement>(null);
  const timeTriggerRef = useRef<HTMLButtonElement>(null);
  const selectedDate = parseLocalDate(date);
  const currentTime = parseLocalTime(time);
  const selectedHour = hourOverride ?? currentTime.hour;
  const selectedMinute = minuteOverride ?? currentTime.minute;
  const selectedDateLabel = selectedDate
    ? new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(
        selectedDate,
      )
    : "Select a date";
  const selectedTimeLabel = time
    ? time
    : selectedHour
      ? `${selectedHour}:--`
      : selectedMinute
        ? `--:${selectedMinute}`
        : "Select a time";

  useEffect(() => {
    if (!calendarOpen && !timePickerOpen) {
      return;
    }

    function closeOnOutsidePointer(event: PointerEvent) {
      if (event.target instanceof Node) {
        if (!calendarContainerRef.current?.contains(event.target)) {
          setCalendarOpen(false);
        }
        if (!timeContainerRef.current?.contains(event.target)) {
          setTimePickerOpen(false);
        }
      }
    }

    document.addEventListener("pointerdown", closeOnOutsidePointer);
    return () =>
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
  }, [calendarOpen, timePickerOpen]);

  function setPopoverPosition(trigger: HTMLButtonElement | null) {
    const triggerBounds = trigger?.getBoundingClientRect();

    if (!triggerBounds) {
      return;
    }

    const spaceAbove = triggerBounds.top;
    const spaceBelow = window.innerHeight - triggerBounds.bottom;
    const placement =
      spaceBelow >= 400 || spaceBelow >= spaceAbove ? "below" : "above";

    setPopoverPlacement(placement);
    setPopoverMaxHeight(
      Math.max(
        96,
        Math.min(
          Math.max(spaceAbove, spaceBelow) - 16,
          window.innerHeight - 32,
        ),
      ),
    );
  }

  function openCalendar() {
    setPopoverPosition(calendarTriggerRef.current);
    setDisplayMonth(selectedDate ?? new Date());
    setTimePickerOpen(false);
    setCalendarOpen(true);
  }

  function openTimePicker() {
    setPopoverPosition(timeTriggerRef.current);
    setCalendarOpen(false);
    setTimePickerOpen(true);
  }

  function closeCalendar(restoreFocus = false) {
    setCalendarOpen(false);

    if (restoreFocus) {
      calendarTriggerRef.current?.focus();
    }
  }

  function closeTimePicker(restoreFocus = false) {
    setTimePickerOpen(false);

    if (restoreFocus) {
      timeTriggerRef.current?.focus();
    }
  }

  function handleCalendarKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      closeCalendar(true);
    }
  }

  function handleTimePickerKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      closeTimePicker(true);
    }
  }

  function handleDateSelect(selected: Date | undefined) {
    onDateChange(selected ? formatLocalDate(selected) : "");
    closeCalendar(true);
  }

  function handleHourChange(hour: string) {
    if (selectedMinute) {
      setHourOverride(undefined);
      setMinuteOverride(undefined);
      onTimeChange(`${hour}:${selectedMinute}`);
      return;
    }

    setHourOverride(hour);
  }

  function handleMinuteChange(minute: string) {
    if (selectedHour) {
      setHourOverride(undefined);
      setMinuteOverride(undefined);
      onTimeChange(`${selectedHour}:${minute}`);
      return;
    }

    setMinuteOverride(minute);
  }

  function clearTime() {
    setHourOverride(undefined);
    setMinuteOverride(undefined);
    onTimeChange("");
    closeTimePicker(true);
  }

  return (
    <fieldset
      aria-describedby={error ? errorId : undefined}
      className="min-w-0 space-y-3"
    >
      <legend className="flex items-center gap-2 text-sm font-medium text-foreground">
        <CalendarDays
          aria-hidden="true"
          className="h-4 w-4 text-muted-foreground"
        />
        {label}
        {optional ? (
          <span className="font-normal text-muted-foreground">(optional)</span>
        ) : (
          <>
            <span aria-hidden="true" className="text-destructive">
              *
            </span>
            <span className="sr-only"> (required)</span>
          </>
        )}
      </legend>

      <div className="grid min-w-0 gap-3 sm:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <label
            className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground"
            htmlFor={dateId}
          >
            Date
          </label>
          <div className="relative min-w-0" ref={calendarContainerRef}>
            <button
              aria-controls={`${dateId}-calendar`}
              aria-describedby={error ? errorId : undefined}
              aria-expanded={calendarOpen}
              aria-haspopup="dialog"
              aria-label={`${label} date: ${selectedDateLabel}`}
              className={`admin-control flex items-center justify-between gap-3 text-left text-sm ${
                error ? "border-destructive" : ""
              }`}
              disabled={disabled}
              id={dateId}
              onClick={() => {
                if (calendarOpen) {
                  closeCalendar();
                } else {
                  openCalendar();
                }
              }}
              ref={calendarTriggerRef}
              type="button"
            >
              <span
                className={
                  selectedDate ? "text-foreground" : "text-muted-foreground"
                }
              >
                {selectedDateLabel}
              </span>
              <CalendarDays
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-muted-foreground"
              />
            </button>

            {calendarOpen && (
              <div
                aria-label={`${label} calendar`}
                className={`absolute left-0 z-30 w-80 max-w-[calc(100vw-5rem)] overflow-y-auto rounded-card border border-border bg-surface p-3 text-foreground shadow-panel sm:p-4 ${
                  popoverPlacement === "above"
                    ? "bottom-full mb-2"
                    : "top-full mt-2"
                }`}
                id={`${dateId}-calendar`}
                onKeyDown={handleCalendarKeyDown}
                role="dialog"
                style={{ maxHeight: `${popoverMaxHeight}px` }}
              >
                <DayPicker
                  autoFocus
                  classNames={calendarClassNames}
                  components={{ Chevron: CalendarChevron }}
                  disabled={disabled}
                  mode="single"
                  month={displayMonth}
                  navLayout="around"
                  onMonthChange={setDisplayMonth}
                  onSelect={handleDateSelect}
                  required={!optional}
                  selected={selectedDate}
                  fixedWeeks
                  showOutsideDays
                />
                {optional && date && (
                  <div className="mt-3 border-t border-border pt-3">
                    <button
                      className="min-h-9 rounded-control px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-interactive-hover hover:text-foreground"
                      onClick={() => {
                        onDateChange("");
                        closeCalendar(true);
                      }}
                      disabled={disabled}
                      type="button"
                    >
                      Clear date
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
        <div className="min-w-0 space-y-2">
          <label
            className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground"
            htmlFor={timeId}
          >
            Time
          </label>
          <div className="relative min-w-0" ref={timeContainerRef}>
            <button
              aria-controls={`${timeId}-popover`}
              aria-describedby={error ? errorId : undefined}
              aria-expanded={timePickerOpen}
              aria-haspopup="dialog"
              aria-label={`${label} time: ${selectedTimeLabel}`}
              className={`admin-control flex items-center justify-between gap-3 text-left text-sm ${
                error ? "border-destructive" : ""
              }`}
              disabled={disabled}
              id={timeId}
              onClick={() => {
                if (timePickerOpen) {
                  closeTimePicker();
                } else {
                  openTimePicker();
                }
              }}
              ref={timeTriggerRef}
              type="button"
            >
              <span
                className={time ? "text-foreground" : "text-muted-foreground"}
              >
                {selectedTimeLabel}
              </span>
              <Clock3
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-muted-foreground"
              />
            </button>

            {timePickerOpen && (
              <div
                aria-label={`${label} time selection`}
                className={`absolute left-0 z-30 w-80 max-w-[calc(100vw-5rem)] overflow-y-auto rounded-card border border-border bg-surface p-3 text-foreground shadow-panel sm:p-4 ${
                  popoverPlacement === "above"
                    ? "bottom-full mb-2"
                    : "top-full mt-2"
                }`}
                id={`${timeId}-popover`}
                onKeyDown={handleTimePickerKeyDown}
                role="dialog"
                style={{ maxHeight: `${popoverMaxHeight}px` }}
              >
                <div className="grid min-w-0 grid-cols-2 gap-3">
                  <TimeOptionList
                    autoFocus
                    disabled={disabled}
                    label={`Hour`}
                    onValueChange={handleHourChange}
                    value={selectedHour}
                    values={hourOptions}
                  />
                  <TimeOptionList
                    disabled={disabled}
                    label={`Minute`}
                    onValueChange={handleMinuteChange}
                    value={selectedMinute}
                    values={minuteOptions}
                  />
                </div>
                {optional && (time || selectedHour || selectedMinute) && (
                  <div className="mt-3 border-t border-border pt-3">
                    <button
                      className="min-h-9 rounded-control px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-interactive-hover hover:text-foreground"
                      onClick={clearTime}
                      disabled={disabled}
                      type="button"
                    >
                      Clear time
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {error && (
        <p aria-live="polite" className="text-sm text-destructive" id={errorId}>
          {error}
        </p>
      )}
    </fieldset>
  );
}

const calendarClassNames = {
  root: "w-full",
  months: "w-full",
  month:
    "grid w-full grid-cols-[2.25rem_minmax(0,1fr)_2.25rem] items-center gap-x-2",
  month_caption: "min-w-0",
  caption_label:
    "block truncate text-center text-sm font-semibold text-foreground",
  nav: "flex items-center justify-between",
  button_previous:
    "inline-flex h-9 w-9 items-center justify-center rounded-control text-muted-foreground transition-colors hover:bg-interactive-hover hover:text-foreground focus-visible:outline",
  button_next:
    "inline-flex h-9 w-9 items-center justify-center rounded-control text-muted-foreground transition-colors hover:bg-interactive-hover hover:text-foreground focus-visible:outline",
  chevron: "h-4 w-4",
  month_grid: "col-span-3 w-full border-collapse",
  weekdays: "h-8",
  weekday: "p-1 text-center text-xs font-medium text-muted-foreground",
  week: "h-9",
  day: "h-9 p-0 text-center",
  day_button:
    "mx-auto flex h-9 w-9 items-center justify-center rounded-control p-0 text-sm text-foreground transition-colors hover:bg-interactive-hover focus-visible:bg-interactive-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus",
  selected:
    "[&>button]:bg-primary [&>button]:font-semibold [&>button]:text-primary-foreground [&>button]:hover:bg-primary",
  today: "[&>button]:font-semibold [&>button]:text-primary",
  outside: "[&>button]:text-muted-foreground [&>button]:opacity-50",
  disabled:
    "cursor-not-allowed [&>button]:text-muted-foreground [&>button]:opacity-40",
  focused: "",
};

const hourOptions = Array.from({ length: 24 }, (_, hour) =>
  formatTimePart(hour),
);
const minuteOptions = Array.from({ length: 60 }, (_, minute) =>
  formatTimePart(minute),
);

type TimeOptionListProps = {
  label: string;
  values: readonly string[];
  value: string;
  onValueChange: (value: string) => void;
  disabled: boolean;
  autoFocus?: boolean;
};

function TimeOptionList({
  label,
  values,
  value,
  onValueChange,
  disabled,
  autoFocus = false,
}: TimeOptionListProps) {
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    if (!autoFocus || values.length === 0) {
      return;
    }

    const selectedIndex = values.findIndex((option) => option === value);
    optionRefs.current[Math.max(selectedIndex, 0)]?.focus();
  }, [autoFocus, value, values]);

  function focusOption(index: number) {
    if (values.length === 0) {
      return;
    }

    const nextIndex = ((index % values.length) + values.length) % values.length;
    optionRefs.current[nextIndex]?.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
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
        focusOption(values.length - 1);
        break;
    }
  }

  const firstTabStop = Math.max(
    values.findIndex((option) => option === value),
    0,
  );

  return (
    <div className="min-w-0 space-y-2">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <div
        aria-label={label}
        className="max-h-52 overflow-y-auto rounded-control border border-border bg-surface-muted p-1"
        onKeyDown={handleKeyDown}
        role="listbox"
      >
        {values.map((option, index) => {
          const isSelected = option === value;

          return (
            <button
              aria-selected={isSelected}
              className={`flex min-h-9 w-full items-center justify-center rounded-control px-2 text-sm transition-colors focus-visible:bg-interactive-hover disabled:cursor-not-allowed disabled:opacity-60 ${
                isSelected
                  ? "bg-accent font-semibold text-accent-foreground"
                  : "text-foreground hover:bg-interactive-hover active:bg-interactive-pressed"
              }`}
              disabled={disabled}
              key={option}
              onClick={() => onValueChange(option)}
              ref={(element) => {
                optionRefs.current[index] = element;
              }}
              role="option"
              tabIndex={index === firstTabStop ? 0 : -1}
              type="button"
            >
              {option}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function CalendarChevron({
  orientation = "right",
  className,
  size = 16,
}: ChevronProps) {
  const Icon =
    orientation === "left"
      ? ChevronLeft
      : orientation === "up"
        ? ChevronUp
        : orientation === "down"
          ? ChevronDown
          : ChevronRight;

  return <Icon aria-hidden="true" className={className} size={size} />;
}

function parseLocalDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  if (!match) {
    return undefined;
  }

  const [, yearValue, monthValue, dayValue] = match;
  const year = Number(yearValue);
  const month = Number(monthValue);
  const day = Number(dayValue);
  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return undefined;
  }

  return date;
}

function formatLocalDate(date: Date) {
  return `${date.getFullYear()}-${formatTimePart(date.getMonth() + 1)}-${formatTimePart(date.getDate())}`;
}

function parseLocalTime(value: string) {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value);

  if (!match) {
    return { hour: "", minute: "" };
  }

  return { hour: match[1], minute: match[2] };
}

function formatTimePart(value: number) {
  return String(value).padStart(2, "0");
}
