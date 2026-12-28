import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { watercolorAssets } from "../content/assets";

/**
 * Still life of the Watercolor Voyage opening scene composed from the theme's
 * real source-controlled artwork. Decorative only; surrounding copy supplies
 * the accessible description.
 */
export function WatercolorVoyagePreview() {
  return (
    <div aria-hidden="true" className="mk-wv">
      <Image
        alt=""
        className="mk-wv-backdrop"
        fill
        sizes="(min-width: 60rem) 420px, (min-width: 40rem) 45vw, 90vw"
        src={watercolorAssets.alpineLakePortrait.url}
        unoptimized
      />
      <span className="mk-wv-veil" />
      <Image
        alt=""
        className="mk-wv-swallow"
        height={watercolorAssets.swallow.entry.height}
        src={watercolorAssets.swallow.url}
        unoptimized
        width={watercolorAssets.swallow.entry.width}
      />
      <div className="mk-wv-copy">
        <p className="mk-wv-eyebrow">Wedding Invitation</p>
        <p className="mk-wv-name">Sagara</p>
        <p className="mk-wv-amp">&amp;</p>
        <p className="mk-wv-name">Ayudya</p>
        <p className="mk-wv-date">Saturday, 15 May 2027</p>
        <span className="mk-wv-envelope">
          <Image
            alt=""
            className="mk-wv-envelope-layer"
            fill
            sizes="180px"
            src={watercolorAssets.closedEnvelope.url}
            unoptimized
          />
          <Image
            alt=""
            className="mk-wv-ribbon"
            height={watercolorAssets.ribbon.entry.height}
            src={watercolorAssets.ribbon.url}
            unoptimized
            width={watercolorAssets.ribbon.entry.width}
          />
          <Image
            alt=""
            className="mk-wv-seal"
            height={watercolorAssets.waxSeal.entry.height}
            src={watercolorAssets.waxSeal.url}
            unoptimized
            width={watercolorAssets.waxSeal.entry.width}
          />
        </span>
        <span className="mk-wv-cta">
          Open Invitation
          <ArrowRight aria-hidden="true" size={12} strokeWidth={1.6} />
        </span>
      </div>
    </div>
  );
}
