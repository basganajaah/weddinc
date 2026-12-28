import Image from "next/image";
import type { ReactNode } from "react";
import { ArrowDown, ArrowUpRight, MapPin } from "lucide-react";
import { getThemeClosingStatement } from "@/features/themes/content/closing-statements";
import {
  InvitationThemeRenderer,
  resolveInvitationThemeRenderer,
} from "@/features/themes/renderers/registry";
import type { ThemeRecord } from "@/features/themes/types";
import { hasCompleteMusicMetadata } from "@/features/invitations/schemas/settings-schema";
import { SHARED_QURAN_VERSE } from "../content/quran-verse";
import {
  getInvitationTranslations,
  resolveInvitationLanguage,
} from "../i18n/invitation-translations";
import type {
  PublicGuestContext,
  PublicInvitation,
} from "../schemas/public-invitation-schema";
import {
  GIFT_CARD_PRESET_METADATA,
  resolveGiftCardPreset,
} from "../utils/gift-card-presets";
import {
  formatParentNamesLine,
  formatWeddingDateTime,
  getEventTypeLabel,
  getSafeExternalUrl,
  getUpcomingEvent,
  parseVisibleGiftInformation,
} from "../utils/invitation-formatters";
import { CopyAccountButton } from "./copy-account-button";
import { InvitationAmbientStage } from "./invitation-ambient-stage";
import { InvitationGallery } from "./invitation-gallery";
import { InvitationSection } from "./invitation-section";
import { PublicCountdown } from "./public-countdown";
import { PublicMusicSection } from "./public-music-section";
import {
  BotanicalSprig,
  ClassicCrest,
  ClassicFiligreeDivider,
  MidnightCelestialDivider,
  MinimalEditorialRule,
  TerracottaPaperRule,
  TerracottaSunsetEmblem,
} from "./theme-ornaments";

type PublicInvitationRendererProps = {
  invitation: PublicInvitation;
  guest: PublicGuestContext | null;
  rsvpContent?: ReactNode;
  wishesContent?: ReactNode;
  withThemeWrapper?: boolean;
};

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
    themeKey === "modern-minimal" ? (
      <MinimalEditorialRule className="invitation-section-ornament" />
    ) : themeKey === "classic-elegance" ? (
      <ClassicFiligreeDivider className="invitation-section-ornament" />
    ) : themeKey === "botanical-romance" ? (
      <BotanicalSprig className="invitation-section-ornament" />
    ) : themeKey === "terracotta-sunset" ? (
      <TerracottaPaperRule className="invitation-section-ornament" />
    ) : themeKey === "midnight-romance" ? (
      <MidnightCelestialDivider className="invitation-section-ornament" />
    ) : undefined;
  const language = resolveInvitationLanguage(settings?.language);
  const t = getInvitationTranslations(language);
  const upcomingEvent = getUpcomingEvent(invitation);
  const upcomingEventDateTime = upcomingEvent
    ? formatWeddingDateTime(upcomingEvent.start_at, language)
    : null;
  const groomSocialUrl = getSafeExternalUrl(
    invitation.couple?.groom_social_url,
  );
  const brideSocialUrl = getSafeExternalUrl(
    invitation.couple?.bride_social_url,
  );
  const giftInformation = parseVisibleGiftInformation(settings);
  const giftCardPreset = resolveGiftCardPreset(giftInformation?.card_preset);
  const giftCardMarkSrc =
    GIFT_CARD_PRESET_METADATA[giftCardPreset].tone === "light"
      ? "/weddinc-mark.svg"
      : "/weddinc-mark-light.svg";
  const showMusicSection =
    settings !== null &&
    hasCompleteMusicMetadata(settings) &&
    Boolean(settings.music_title) &&
    Boolean(settings.music_artist);
  const closingStatement = getThemeClosingStatement(themeKey, language);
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
            {themeKey === "modern-minimal" && (
              <MinimalEditorialRule className="invitation-hero-minimal-rule" />
            )}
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
            {themeKey === "terracotta-sunset" && (
              <TerracottaSunsetEmblem className="invitation-hero-sprig" />
            )}
            {themeKey === "midnight-romance" && (
              <MidnightCelestialDivider className="invitation-hero-divider" />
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
                {language === "id"
                  ? `Undangan spesial untuk ${guest.name}`
                  : `A special invitation for ${guest.name}`}
              </p>
            )}
          </div>

          {(upcomingEventDateTime || invitation.events.length > 0) && (
            <div className="invitation-hero-aside">
              {upcomingEvent && upcomingEventDateTime && (
                <div className="space-y-2">
                  <p className="invitation-aside-label">
                    {language === "id" ? "Acara selanjutnya" : "Next celebration"}
                  </p>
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
                  <span>
                    {language === "id"
                      ? "Lihat detail acara"
                      : "View wedding details"}
                  </span>
                  <ArrowDown aria-hidden="true" size={15} />
                </a>
              )}
            </div>
          )}
        </header>

        <div className="invitation-content">
          <InvitationSection
            eyebrow={
              themeKey === "modern-minimal" ? "01 / Verse" : undefined
            }
            id="quran-verse"
            ornament={sectionOrnament}
            title={SHARED_QURAN_VERSE.reference}
          >
            <div className="invitation-quran-card">
              <p
                className="invitation-quran-arabic"
                dir="rtl"
                lang="ar"
              >
                {SHARED_QURAN_VERSE.arabic}
              </p>
              <p className="invitation-quran-translation" lang="id">
                &ldquo;{SHARED_QURAN_VERSE.translationId}&rdquo;
              </p>
              <p className="invitation-quran-citation">
                {SHARED_QURAN_VERSE.reference} &middot;{" "}
                {SHARED_QURAN_VERSE.translationSource}
              </p>
            </div>
          </InvitationSection>

          {invitation.couple && (
            <InvitationSection
              eyebrow={
                themeKey === "modern-minimal" ? "02 / Couple" : undefined
              }
              id="couple"
              ornament={sectionOrnament}
              title={t.couple.heading}
            >
              <div className="invitation-couple-grid">
                {(
                  [
                    {
                      role: t.couple.groomRole,
                      name: invitation.couple.groom_name,
                      parentsLine: formatParentNamesLine(
                        "groom",
                        invitation.couple.groom_father_name,
                        invitation.couple.groom_mother_name,
                        language,
                      ),
                      description: invitation.couple.groom_description,
                      socialUrl: groomSocialUrl,
                      label: t.couple.groomProfileLink,
                    },
                    {
                      role: t.couple.brideRole,
                      name: invitation.couple.bride_name,
                      parentsLine: formatParentNamesLine(
                        "bride",
                        invitation.couple.bride_father_name,
                        invitation.couple.bride_mother_name,
                        language,
                      ),
                      description: invitation.couple.bride_description,
                      socialUrl: brideSocialUrl,
                      label: t.couple.brideProfileLink,
                    },
                  ] as const
                ).map((person) => (
                  <article
                    className="invitation-person-card"
                    key={person.label}
                  >
                    <p className="invitation-person-role">{person.role}</p>
                    <h3 className="invitation-person-name">{person.name}</h3>
                    {person.parentsLine && (
                      <p className="invitation-person-parents">
                        {person.parentsLine}
                      </p>
                    )}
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
                themeKey === "modern-minimal" ? "03 / Countdown" : undefined
              }
              id="countdown"
              ornament={sectionOrnament}
              title={t.events.countdownHeading}
            >
              <p className="mb-6 text-sm text-(--invitation-muted)">
                {formatWeddingDateTime(upcomingEvent.start_at, language)?.date}
              </p>
              <PublicCountdown
                language={language}
                targetDate={upcomingEvent.start_at}
              />
            </InvitationSection>
          )}

          {invitation.events.length > 0 && (
            <InvitationSection
              eyebrow={
                themeKey === "modern-minimal" ? "04 / Schedule" : undefined
              }
              id="wedding-events"
              ornament={sectionOrnament}
              title={t.events.landingHeading}
            >
              <ol className="invitation-events-list">
                {invitation.events.map((event) => {
                  const start = formatWeddingDateTime(event.start_at, language);
                  const end = event.end_at
                    ? formatWeddingDateTime(event.end_at, language)
                    : null;
                  const mapsUrl = getSafeExternalUrl(event.maps_url);

                  return (
                    <li className="invitation-event-card" key={event.id}>
                      <div className="invitation-event-content">
                        <p className="invitation-event-type">
                          {getEventTypeLabel(event.event_type, language)}
                        </p>
                        <h3 className="invitation-event-title">
                          {event.title}
                        </h3>
                        {start && (
                          <p className="invitation-event-datetime">
                            <span>
                              <time dateTime={event.start_at}>
                                {start.date} <br />{" "}
                                {language === "id" ? "pukul" : "at"} {start.time}
                              </time>
                              {end && (
                                <>
                                  {" – "}
                                  <time dateTime={event.end_at ?? undefined}>
                                    {end.date === start.date
                                      ? end.time
                                      : `${end.date} ${language === "id" ? "pukul" : "at"} ${end.time}`}
                                  </time>
                                </>
                              )}
                            </span>
                          </p>
                        )}
                        {event.venue_name.trim() && (
                          <p className="invitation-event-venue flex flex-col gap-1">
                            <MapPin
                              aria-hidden="true"
                              className="invitation-event-icon"
                              size={24}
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
                            <span>{t.venue.openMap}</span>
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

          {showMusicSection && settings?.music_title && settings.music_artist && (
            <InvitationSection
              eyebrow={
                themeKey === "modern-minimal" ? "05 / Music" : undefined
              }
              id="music"
              ornament={sectionOrnament}
              title={t.music.heading}
            >
              <PublicMusicSection
                artist={settings.music_artist}
                language={language}
                lyricExcerpt={settings.music_lyric_excerpt}
                title={settings.music_title}
              />
            </InvitationSection>
          )}

          {settings?.show_gallery && invitation.media.length > 1 && (
            <InvitationSection
              eyebrow={
                themeKey === "modern-minimal" ? "06 / Gallery" : undefined
              }
              id="photo-gallery"
              ornament={sectionOrnament}
              title={t.gallery.landingHeading}
            >
              <InvitationGallery media={invitation.media} />
            </InvitationSection>
          )}

          {giftInformation && (
            <InvitationSection
              eyebrow={themeKey === "modern-minimal" ? "07 / Gift" : undefined}
              id="gift-information"
              ornament={sectionOrnament}
              title={t.gift.heading}
            >
              <div className="invitation-gift-card">
                {giftInformation.bank_name &&
                  giftInformation.account_holder &&
                  giftInformation.account_number && (
                    <>
                      <article
                        aria-label="Gift account details"
                        className="invitation-bank-card"
                        data-card-preset={giftCardPreset}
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
                              {t.gift.accountHolderLabel}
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
                              src={giftCardMarkSrc}
                              width={32}
                            />
                          </span>
                        </div>
                      </article>
                      <div className="invitation-gift-actions">
                        <CopyAccountButton
                          accountNumber={giftInformation.account_number}
                          language={language}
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
              eyebrow={themeKey === "modern-minimal" ? "08 / RSVP" : undefined}
              id="rsvp"
              ornament={sectionOrnament}
              title={t.rsvp.landingHeading}
            >
              {rsvpContent}
            </InvitationSection>
          )}
          {settings?.show_wishes && wishesContent && (
            <InvitationSection
              eyebrow={
                themeKey === "modern-minimal" ? "09 / Wishes" : undefined
              }
              id="wishes"
              ornament={sectionOrnament}
              title={t.wishes.landingHeading}
            >
              {wishesContent}
            </InvitationSection>
          )}

          <InvitationSection
            eyebrow={closingStatement.eyebrow}
            id="closing-statement"
            ornament={sectionOrnament}
            title={closingStatement.heading}
          >
            <div className="invitation-closing-card">
              <p className="invitation-closing-body">{closingStatement.body}</p>
              <p className="invitation-closing-signature">{coupleNames}</p>
            </div>
          </InvitationSection>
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
