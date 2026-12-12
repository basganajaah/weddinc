"use client";

import { useEffect, useState } from "react";
import type { InvitationLanguage } from "@/features/invitations/schemas/settings-schema";
import { getInvitationTranslations } from "../i18n/invitation-translations";

type PublicCountdownProps = {
  targetDate: string;
  language?: InvitationLanguage;
};

type CountdownValues = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

const paddedNumberFormatter = new Intl.NumberFormat("en-US", {
  minimumIntegerDigits: 2,
});

function getCountdownValues(milliseconds: number): CountdownValues {
  const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000));

  return {
    days: Math.floor(totalSeconds / 86_400),
    hours: Math.floor((totalSeconds % 86_400) / 3_600),
    minutes: Math.floor((totalSeconds % 3_600) / 60),
    seconds: totalSeconds % 60,
  };
}

export function PublicCountdown({
  targetDate,
  language = "en",
}: PublicCountdownProps) {
  const t = getInvitationTranslations(language);
  const [remaining, setRemaining] = useState<number | null>(null);

  useEffect(() => {
    const targetTime = new Date(targetDate).getTime();

    if (!Number.isFinite(targetTime)) {
      return;
    }

    const updateCountdown = () => {
      setRemaining(Math.max(0, targetTime - Date.now()));
    };

    updateCountdown();
    const intervalId = window.setInterval(updateCountdown, 1000);

    return () => window.clearInterval(intervalId);
  }, [targetDate]);

  if (remaining === null) {
    return (
      <p className="text-sm text-(--invitation-muted)" role="status">
        {t.events.countdownPending}
      </p>
    );
  }

  if (remaining === 0) {
    return (
      <p className="text-sm text-(--invitation-muted)">
        {t.events.countdownStarted}
      </p>
    );
  }

  const values = getCountdownValues(remaining);
  const units = [
    { label: t.events.days, value: values.days, padded: false },
    { label: t.events.hours, value: values.hours, padded: true },
    { label: t.events.minutes, value: values.minutes, padded: true },
    { label: t.events.seconds, value: values.seconds, padded: true },
  ];

  return (
    <dl
      aria-label={t.events.countdownAriaLabel}
      aria-live="off"
      className="invitation-countdown-grid"
    >
      {units.map(({ label, value, padded }) => (
        <div className="invitation-countdown-unit" key={label}>
          <dt className="invitation-countdown-label">
            {label}
          </dt>
          <dd className="invitation-countdown-value">
            {padded ? paddedNumberFormatter.format(value) : value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
