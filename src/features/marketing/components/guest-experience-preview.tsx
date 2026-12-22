import Image from "next/image";
import {
  CalendarPlus,
  ChevronDown,
  Download,
  Quote,
} from "lucide-react";
import { watercolorAssets } from "../content/assets";
import type { GuestExperienceStepKind } from "../content/guest-experience";

type GuestExperiencePreviewProps = {
  kind: GuestExperienceStepKind;
};

/**
 * Decorative vignettes illustrating each step of the guest journey, composed
 * from Watercolor Voyage's source-controlled artwork and the real labels used
 * by the public invitation. Sample content only.
 */
export function GuestExperiencePreview({ kind }: GuestExperiencePreviewProps) {
  switch (kind) {
    case "opening":
      return (
        <div aria-hidden="true" className="mk-v mk-v--opening">
          <Image
            alt=""
            className="mk-v-bg"
            fill
            sizes="(min-width: 72rem) 360px, (min-width: 48rem) 45vw, 92vw"
            src={watercolorAssets.alpineLakePortrait.url}
            unoptimized
          />
          <span className="mk-v-veil" />
          <Image
            alt=""
            className="mk-v-swallow"
            height={watercolorAssets.swallow.entry.height}
            src={watercolorAssets.swallow.url}
            unoptimized
            width={watercolorAssets.swallow.entry.width}
          />
          <div className="mk-v-opening-copy">
            <p className="mk-v-eyebrow">Wedding Invitation</p>
            <p className="mk-v-opening-names">
              Aksa <span>&amp;</span> Nadira
            </p>
            <span className="mk-v-envelope">
              <Image
                alt=""
                className="mk-v-envelope-layer"
                fill
                sizes="160px"
                src={watercolorAssets.closedEnvelope.url}
                unoptimized
              />
              <Image
                alt=""
                className="mk-v-envelope-ribbon"
                height={watercolorAssets.ribbon.entry.height}
                src={watercolorAssets.ribbon.url}
                unoptimized
                width={watercolorAssets.ribbon.entry.width}
              />
              <Image
                alt=""
                className="mk-v-envelope-seal"
                height={watercolorAssets.waxSeal.entry.height}
                src={watercolorAssets.waxSeal.url}
                unoptimized
                width={watercolorAssets.waxSeal.entry.width}
              />
            </span>
            <span className="mk-v-pill">Open Invitation</span>
          </div>
        </div>
      );

    case "couple":
      return (
        <div aria-hidden="true" className="mk-v mk-v--couple">
          <Image
            alt=""
            className="mk-v-roses"
            height={watercolorAssets.roses.entry.height}
            src={watercolorAssets.roses.url}
            unoptimized
            width={watercolorAssets.roses.entry.width}
          />
          <Image
            alt=""
            className="mk-v-rosebuds"
            height={watercolorAssets.rosebuds.entry.height}
            src={watercolorAssets.rosebuds.url}
            unoptimized
            width={watercolorAssets.rosebuds.entry.width}
          />
          <div className="mk-v-couple-card">
            <p className="mk-v-eyebrow">The Couple</p>
            <div className="mk-v-couple">
              <div className="mk-v-person">
                <span className="mk-v-medallion">A</span>
                <p className="mk-v-role">The Groom</p>
                <p className="mk-v-person-name">Aksa</p>
              </div>
              <div className="mk-v-person">
                <span className="mk-v-medallion">N</span>
                <p className="mk-v-role">The Bride</p>
                <p className="mk-v-person-name">Nadira</p>
              </div>
            </div>
          </div>
        </div>
      );

    case "events":
      return (
        <div aria-hidden="true" className="mk-v mk-v--events">
          <Image
            alt=""
            className="mk-v-bg"
            fill
            sizes="(min-width: 72rem) 360px, (min-width: 48rem) 45vw, 92vw"
            src={watercolorAssets.alpineLakeDesktop.url}
            unoptimized
          />
          <span className="mk-v-veil mk-v-veil--strong" />
          <div className="mk-v-events-copy">
            <Image
              alt=""
              className="mk-v-clock"
              height={watercolorAssets.clock.entry.height}
              src={watercolorAssets.clock.url}
              unoptimized
              width={watercolorAssets.clock.entry.width}
            />
            <p className="mk-v-events-date">Saturday, 15 May 2027</p>
            <p className="mk-v-events-detail">10:00 WIB &middot; Wedding Ceremony</p>
            <div className="mk-v-chips">
              <span className="mk-v-chip">
                <CalendarPlus aria-hidden="true" size={10} />
                Add to Google Calendar
              </span>
              <span className="mk-v-chip">
                <Download aria-hidden="true" size={10} />
                Download Calendar File
              </span>
            </div>
          </div>
        </div>
      );

    case "rsvp":
      return (
        <div aria-hidden="true" className="mk-v mk-v--rsvp">
          <div className="mk-v-form">
            <p className="mk-v-eyebrow mk-v-eyebrow--tight">RSVP</p>
            <p className="mk-v-form-title">Confirm Attendance</p>
            <p className="mk-v-form-line">
              RSVP for <strong>Rafi</strong>
            </p>
            <p className="mk-v-form-label">Your response</p>
            <div className="mk-v-form-control">
              <span>Attending</span>
              <ChevronDown aria-hidden="true" size={12} />
            </div>
            <p className="mk-v-form-label">Attending guests</p>
            <div className="mk-v-form-control">
              <span>2</span>
            </div>
            <span className="mk-v-form-submit">Save RSVP</span>
          </div>
        </div>
      );

    case "gallery-wishes":
      return (
        <div aria-hidden="true" className="mk-v mk-v--gallery">
          <div className="mk-v-photo-frame">
            <Image
              alt=""
              className="mk-v-photo"
              fill
              sizes="(min-width: 72rem) 320px, (min-width: 48rem) 40vw, 80vw"
              src={watercolorAssets.alpineLakeDesktop.url}
              unoptimized
            />
            <Image
              alt=""
              className="mk-v-floral-frame"
              fill
              sizes="(min-width: 72rem) 320px, (min-width: 48rem) 40vw, 80vw"
              src={watercolorAssets.floralFrame.url}
              unoptimized
            />
          </div>
          <div className="mk-v-wish">
            <Quote aria-hidden="true" size={12} />
            <p>Wishing you a lifetime of love and happiness.</p>
          </div>
        </div>
      );

    case "closing":
      return (
        <div aria-hidden="true" className="mk-v mk-v--closing">
          <Image
            alt=""
            className="mk-v-bg"
            fill
            sizes="(min-width: 72rem) 360px, (min-width: 48rem) 45vw, 92vw"
            src={watercolorAssets.alpineLakeDesktop.url}
            unoptimized
          />
          <span className="mk-v-veil mk-v-veil--strong" />
          <div className="mk-v-closing-copy">
            <Image
              alt=""
              className="mk-v-boat"
              height={watercolorAssets.boat.entry.height}
              src={watercolorAssets.boat.url}
              unoptimized
              width={watercolorAssets.boat.entry.width}
            />
            <p className="mk-v-eyebrow">Until the Horizon Meets</p>
            <p className="mk-v-closing-title">
              Thank you for sailing with us
            </p>
            <p className="mk-v-closing-sign">Aksa &amp; Nadira</p>
          </div>
        </div>
      );
  }
}
