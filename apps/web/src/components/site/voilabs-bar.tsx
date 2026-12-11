/**
 * VoiLabs endorsement, shared by every VoiLabs product site.
 *
 * VoiLabsParent: the VoiLabs wordmark and a thin rule, set before the product
 * brand in the nav ("VOILABS | Product"). Drawn as a mask in currentColor, so
 * it follows the nav's text colour on light and dark headers alike.
 * VoiLabsMade: "A [VoiLabs] product." for the footer.
 */

const VOILABS = "https://voilabs.com";

export function VoiLabsParent() {
  return (
    <>
      <a className="vl-parent" href={VOILABS}>
        <span className="vl-parent-word" aria-hidden="true" />
        <span className="vl-parent-mark" aria-hidden="true" />
        <span className="sr-only">VoiLabs</span>
      </a>
      <span className="vl-divider" aria-hidden="true" />
    </>
  );
}

/** `light` for dark footers. */
export function VoiLabsMade({
  locale,
  light = false,
}: {
  locale: string;
  light?: boolean;
}) {
  const tr = locale.toLowerCase().startsWith("tr");
  return (
    <a className="vl-made" href={VOILABS}>
      {tr ? "Bir" : "A"}{" "}
      {/* biome-ignore lint/performance/noImgElement: tiny static logo */}
      <img
        src={
          light
            ? "/voilabs-family/voilabs-light.png"
            : "/voilabs-family/voilabs.png"
        }
        alt="VoiLabs"
        width={360}
        height={88}
      />{" "}
      {tr ? "ürünüdür." : "product."}
    </a>
  );
}
