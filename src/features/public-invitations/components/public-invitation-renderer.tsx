import Image from "next/image";
import type { ReactNode } from "react";
import { ArrowDown, ArrowUpRight, Calendar, MapPin } from "lucide-react";
import {
  InvitationThemeRenderer,
  resolveInvitationThemeRenderer,
} from "@/features/themes/renderers/registry";
import type { ThemeRecord } from "@/features/themes/types";
import { invitationGiftInformationSchema } from "@/features/invitations/schemas/settings-schema";
import type {
  PublicGuestContext,
  PublicInvitation,
} from "../schemas/public-invitation-schema";
import { CopyAccountButton } from "./copy-account-button";
import { InvitationAmbientStage } from "./invitation-ambient-stage";
import { InvitationGallery } from "./invitation-gallery";
import { InvitationSection } from "./invitation-section";
import { PublicCountdown } from "./public-countdown";
import {
  BotanicalSprig,
  ClassicCrest,
  ClassicFiligreeDivider,
} from "./theme-ornaments";

type PublicInvitationRendererProps = {
  invitation: PublicInvitation;
  guest: PublicGuestContext | null;
  rsvpContent?: ReactNode;
  wishesContent?: ReactNode;
  withThemeWrapper?: boolean;
};

type FormattedDateTime = {
  date: string;
  time: string;
};

const weddingDateFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "full",
  timeZone: "Asia/Jakarta",
});
const weddingTimeFormatter = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
});

function formatWeddingDateTime(value: string): FormattedDateTime | null {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return {
    date: weddingDateFormatter.format(date),
    time: weddingTimeFormatter.format(date),
  };
}

function getUpcomingEvent(invitation: PublicInvitation) {
  const now = Date.now();

  return (
    invitation.events
      .map((event) => ({ event, time: Date.parse(event.start_at) }))
      .filter(({ time }) => Number.isFinite(time) && time > now)
      .sort((left, right) => left.time - right.time)[0]?.event ?? null
  );
}

function getSafeExternalUrl(value: string | null | undefined) {
  if (!value) {
    return null;
  }

  try {
    const url = new URL(value);

    return url.protocol === "https:" || url.protocol === "http:"
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

function getEventTypeLabel(value: string) {
  return value
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function hasGiftInformation(
  gift: ReturnType<typeof invitationGiftInformationSchema.parse>,
) {
  const hasCompleteAccount = Boolean(
    gift.bank_name && gift.account_holder && gift.account_number,
  );

  return hasCompleteAccount || Boolean(gift.note);
}

export function PublicInvitationRenderer({
  invitation,
  guest,
  rsvpContent,
  wishesContent,
  withThemeWrapper = true,
}: PublicInvitationRendererProps) {
  const theme: Pick<ThemeRecord, "slug" | "configuration"> =
    invitation.theme ?? { slug: "generic", configuration: {} };
  const themeKey = resolveInvitationThemeRenderer(theme.slug);
  const settings = invitation.settings;
  const groomInitial =
    invitation.couple?.groom_name?.trim().charAt(0).toUpperCase() || "G";
  const brideInitial =
    invitation.couple?.bride_name?.trim().charAt(0).toUpperCase() || "B";
  const coupleNames = invitation.couple
    ? `${invitation.couple.groom_name} & ${invitation.couple.bride_name}`
    : invitation.title;
  const sectionOrnament =
    themeKey === "classic-elegance" ? (
      <ClassicFiligreeDivider className="invitation-section-ornament" />
    ) : themeKey === "botanical-romance" ? (
      <BotanicalSprig className="invitation-section-ornament" />
    ) : undefined;
  const upcomingEvent = getUpcomingEvent(invitation);
  const upcomingEventDateTime = upcomingEvent
    ? formatWeddingDateTime(upcomingEvent.start_at)
    : null;
  const groomSocialUrl = getSafeExternalUrl(
    invitation.couple?.groom_social_url,
  );
  const brideSocialUrl = getSafeExternalUrl(
    invitation.couple?.bride_social_url,
  );
  const giftParse = settings?.show_gift
    ? invitationGiftInformationSchema.safeParse(settings.configuration.gift)
    : null;
  const giftInformation =
    giftParse?.success && hasGiftInformation(giftParse.data)
      ? giftParse.data
      : null;
  const content = (
    <div className="invitation-split-stage">
      <InvitationAmbientStage
        brideInitial={brideInitial}
        coupleNames={coupleNames}
        eventDateLabel={upcomingEventDateTime?.date ?? null}
        groomInitial={groomInitial}
        invitationTitle={invitation.title}
        media={invitation.media}
        themeKey={themeKey}
      />

      <main className="invitation-content-panel">
        <header
          className="invitation-hero"
          data-invitation-hero
          id="invitation-cover"
        >
          <div className="invitation-hero-copy">
            {themeKey === "classic-elegance" && (
              <ClassicCrest
                brideInitial={brideInitial}
                className="invitation-hero-crest"
                groomInitial={groomInitial}
              />
            )}
            {themeKey === "botanical-romance" && (
              <BotanicalSprig className="invitation-hero-sprig" />
            )}
            <p className="invitation-eyebrow">
              {invitation.couple ? invitation.title : "Wedding invitation"}
            </p>
            <h1
              className={`invitation-title${
                invitation.couple ? " invitation-title--couple" : ""
              }`}
              data-invitation-title
            >
              {invitation.couple ? (
                <>
                  <span className="invitation-title-name">
                    {invitation.couple.groom_name}
                  </span>
                  <span
                    aria-hidden="true"
                    className="invitation-title-ampersand"
                  >
                    &amp;
                  </span>
                  <span className="invitation-title-name">
                    {invitation.couple.bride_name}
                  </span>
                </>
              ) : (
                invitation.title
              )}
            </h1>
            {themeKey === "classic-elegance" && (
              <ClassicFiligreeDivider className="invitation-hero-divider" />
            )}
            {guest && (
              <p className="invitation-guest-greeting">
                A special invitation for {guest.name}
              </p>
            )}
          </div>

          {(upcomingEventDateTime || invitation.events.length > 0) && (
            <div className="invitation-hero-aside">
              {upcomingEvent && upcomingEventDateTime && (
                <div className="space-y-2">
                  <p className="invitation-aside-label">Next celebration</p>
                  <p className="invitation-aside-date">
                    {upcomingEventDateTime.date}
                  </p>
                  <p className="text-sm text-(--invitation-muted)">
                    {upcomingEvent.title}
                  </p>
                </div>
              )}
              {invitation.events.length > 0 && (
                <a className="invitation-scroll-link" href="#wedding-events">
                  <span>View wedding details</span>
                  <ArrowDown aria-hidden="true" size={15} />
                </a>
              )}
            </div>
          )}
        </header>

        <div className="invitation-content">
          {invitation.couple &&
            (invitation.couple.groom_description ||
              invitation.couple.bride_description ||
              groomSocialUrl ||
              brideSocialUrl) && (
              <InvitationSection
                eyebrow={themeKey === "modern-minimal" ? "01 / Couple" : undefined}
                id="couple"
                ornament={sectionOrnament}
                title="The couple"
              >
                <div className="invitation-couple-grid">
                  {(
                    [
                      {
                        role: "The Groom",
                        name: invitation.couple.groom_name,
                        description: invitation.couple.groom_description,
                        socialUrl: groomSocialUrl,
                        label: "Groom's profile",
                      },
                      {
                        role: "The Bride",
                        name: invitation.couple.bride_name,
                        description: invitation.couple.bride_description,
                        socialUrl: brideSocialUrl,
                        label: "Bride's profile",
                      },
                    ] as const
                  ).map((person) => (
                    <article
                      className="invitation-person-card"
                      key={person.label}
                    >
                      <p className="invitation-person-role">{person.role}</p>
                      <h3 className="invitation-person-name">{person.name}</h3>
                      {person.description && (
                        <p className="invitation-person-description">
                          {person.description}
                        </p>
                      )}
                      {person.socialUrl && (
                        <a
                          className="invitation-text-link"
                          href={person.socialUrl}
                          rel="noreferrer"
                          target="_blank"
                        >
                          <span>{person.label}</span>
                          <ArrowUpRight aria-hidden="true" size={14} />
                        </a>
                      )}
                    </article>
                  ))}
                </div>
              </InvitationSection>
            )}

          {settings?.show_countdown && upcomingEvent && (
            <InvitationSection
              eyebrow={
                themeKey === "modern-minimal" ? "02 / Countdown" : undefined
              }
              id="countdown"
              ornament={sectionOrnament}
              title="Until we celebrate"
            >
              <p className="mb-6 text-sm text-(--invitation-muted)">
                {formatWeddingDateTime(upcomingEvent.start_at)?.date}
              </p>
              <PublicCountdown targetDate={upcomingEvent.start_at} />
            </InvitationSection>
          )}

          {invitation.events.length > 0 && (
            <InvitationSection
              eyebrow={
                themeKey === "modern-minimal" ? "03 / Schedule" : undefined
              }
              id="wedding-events"
              ornament={sectionOrnament}
              title="Wedding events"
            >
              <ol className="invitation-events-list">
                {invitation.events.map((event) => {
                  const start = formatWeddingDateTime(event.start_at);
                  const end = event.end_at
                    ? formatWeddingDateTime(event.end_at)
                    : null;
                  const mapsUrl = getSafeExternalUrl(event.maps_url);

                  return (
                    <li className="invitation-event-card" key={event.id}>
                      <div className="invitation-event-content">
                        <p className="invitation-event-type">
                          {getEventTypeLabel(event.event_type)}
                        </p>
                        <h3 className="invitation-event-title">
                          {event.title}
                        </h3>
                        {start && (
                          <p className="invitation-event-datetime">
                            <Calendar
                              aria-hidden="true"
                              className="invitation-event-icon"
                              size={15}
                            />
                            <span>
                              <time dateTime={event.start_at}>
                                {start.date} at {start.time}
                              </time>
                              {end && (
                                <>
                                  {" – "}
                                  <time dateTime={event.end_at ?? undefined}>
                                    {end.date === start.date
                                      ? end.time
                                      : `${end.date} at ${end.time}`}
                                  </time>
                                </>
                              )}
                            </span>
                          </p>
                        )}
                        {event.venue_name.trim() && (
                          <p className="invitation-event-venue">
                            <MapPin
                              aria-hidden="true"
                              className="invitation-event-icon"
                              size={15}
                            />
                            <span>{event.venue_name}</span>
                          </p>
                        )}
                        {event.address.trim() && (
                          <p className="mt-1 text-sm text-(--invitation-muted)">
                            {event.address}
                          </p>
                        )}
                        {mapsUrl && (
                          <a
                            className="invitation-text-link mt-4 inline-flex"
                            href={mapsUrl}
                            rel="noreferrer"
                            target="_blank"
                          >
                            <span>View location</span>
                            <ArrowUpRight aria-hidden="true" size={14} />
                          </a>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </InvitationSection>
          )}

          {settings?.show_gallery && invitation.media.length > 1 && (
            <InvitationSection
              eyebrow={themeKey === "modern-minimal" ? "04 / Gallery" : undefined}
              id="photo-gallery"
              ornament={sectionOrnament}
              title="Photo gallery"
            >
              <InvitationGallery media={invitation.media} />
            </InvitationSection>
          )}

          {giftInformation && (
            <InvitationSection
              eyebrow={themeKey === "modern-minimal" ? "05 / Gift" : undefined}
              id="gift-information"
              ornament={sectionOrnament}
              title="A thoughtful gift"
            >
              <div className="invitation-gift-card">
                {giftInformation.bank_name &&
                  giftInformation.account_holder &&
                  giftInformation.account_number && (
                    <>
                      <article
                        aria-label="Gift account details"
                        className="invitation-bank-card"
                      >
                        <div className="invitation-bank-card-top">
                          <span className="invitation-bank-name">
                            {giftInformation.bank_name}
                          </span>
                          <span className="invitation-bank-card-label">
                            WEDDING GIFT
                          </span>
                        </div>

                        <div
                          className="invitation-bank-card-chip"
                          aria-hidden="true"
                        >
                          <span />
                        </div>

                        <p className="invitation-bank-account-number">
                          {giftInformation.account_number}
                        </p>

                        <div className="invitation-bank-card-bottom">
                          <div>
                            <span className="invitation-bank-card-caption">
                              ACCOUNT HOLDER
                            </span>
                            <p className="invitation-bank-account-holder">
                              {giftInformation.account_holder}
                            </p>
                          </div>
                          <span
                            className="invitation-bank-card-mark"
                            aria-hidden="true"
                          >
                            <Image
                              alt=""
                              height={32}
                              src="/weddinc-mark-light.svg"
                              width={32}
                            />
                          </span>
                        </div>
                      </article>
                      <div className="invitation-gift-actions">
                        <CopyAccountButton
                          accountNumber={giftInformation.account_number}
                        />
                      </div>
                    </>
                  )}
                {giftInformation.note && (
                  <p className="invitation-gift-note">{giftInformation.note}</p>
                )}
              </div>
            </InvitationSection>
          )}

          {settings?.show_rsvp && rsvpContent && (
            <InvitationSection
              eyebrow={themeKey === "modern-minimal" ? "06 / RSVP" : undefined}
              id="rsvp"
              ornament={sectionOrnament}
              title="RSVP"
            >
              {rsvpContent}
            </InvitationSection>
          )}
          {settings?.show_wishes && wishesContent && (
            <InvitationSection
              eyebrow={themeKey === "modern-minimal" ? "07 / Wishes" : undefined}
              id="wishes"
              ornament={sectionOrnament}
              title="Wishes"
            >
              {wishesContent}
            </InvitationSection>
          )}
        </div>
      </main>
    </div>
  );

  if (!withThemeWrapper) {
    return content;
  }

  return (
    <InvitationThemeRenderer
      guest={guest}
      invitation={invitation}
      theme={theme}
    >
      {content}
    </InvitationThemeRenderer>
  );
}
