"use client";

import { type CSSProperties, useEffect, useState } from "react";

/**
 * VoiLabs family bar: a tab for every VoiLabs product, above the site nav.
 *
 * The list, brand colours and logos come from voilabs.com/api/products, which
 * the VoiLabs admin manages, so a new product shows up here without a deploy.
 * FALLBACK renders first (server and client agree, so no hydration mismatch)
 * and stays if voilabs.com can't be reached.
 */

type FamilyProduct = {
  slug: string;
  name: string;
  url: string;
  color: string;
  colorInk: string;
  logo: string | null;
};

const VOILABS = (
  process.env.NEXT_PUBLIC_VOILABS_URL ?? "https://voilabs.com"
).replace(/\/$/, "");
const CACHE_KEY = "voilabs-family-v1";
const TTL = 60 * 60 * 1000;

const FALLBACK: FamilyProduct[] = [
  {
    slug: "open-password",
    name: "Open Password",
    url: "https://www.open-password.com",
    color: "#5f0bdc",
    colorInk: "#ffffff",
    logo: "/voilabs-family/open-password.png",
  },
  {
    slug: "pagiera",
    name: "Pagiera",
    url: "https://pagiera.com",
    color: "#471eb2",
    colorInk: "#ffffff",
    logo: "/voilabs-family/pagiera.png",
  },
  {
    slug: "nexthive",
    name: "NextHive",
    url: "https://nexthive.app",
    color: "#1d6b46",
    colorInk: "#ffffff",
    logo: "/voilabs-family/nexthive.png",
  },
];

function withCurrent(list: FamilyProduct[], current: string) {
  if (list.some((p) => p.slug === current)) return list;
  const own = FALLBACK.find((p) => p.slug === current);
  return own ? [own, ...list] : list;
}

export function VoiLabsBar({
  current,
  locale,
}: {
  current: string;
  locale: string;
}) {
  const [products, setProducts] = useState(FALLBACK);

  useEffect(() => {
    try {
      const hit = JSON.parse(sessionStorage.getItem(CACHE_KEY) ?? "null");
      if (hit && Date.now() - hit.at < TTL && Array.isArray(hit.products)) {
        setProducts(withCurrent(hit.products, current));
        return;
      }
    } catch {}
    const ctrl = new AbortController();
    fetch(`${VOILABS}/api/products?bar=1`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((data: { products?: FamilyProduct[] }) => {
        const list = (data.products ?? []).filter((p) => p.url && p.name);
        if (!list.length) return;
        setProducts(withCurrent(list, current));
        try {
          sessionStorage.setItem(
            CACHE_KEY,
            JSON.stringify({ at: Date.now(), products: list }),
          );
        } catch {}
      })
      .catch(() => {});
    return () => ctrl.abort();
  }, [current]);

  const active = products.find((p) => p.slug === current);
  const tr = locale.toLowerCase().startsWith("tr");
  const style = {
    "--vl-accent": active?.color ?? "#111111",
    "--vl-accent-ink": active?.colorInk ?? "#ffffff",
  } as CSSProperties;

  return (
    <div className="vl-bar" style={style}>
      <div className="vl-bar-inner">
        <a className="vl-bar-home" href={VOILABS}>
          {/* biome-ignore lint/performance/noImgElement: tiny static logo */}
          <img
            src="/voilabs-family/voilabs.png"
            alt="VoiLabs"
            width={360}
            height={88}
          />
        </a>
        <nav
          className="vl-bar-tabs"
          aria-label={tr ? "VoiLabs ürünleri" : "VoiLabs products"}
        >
          {products.map((p) => {
            const here = p.slug === current;
            return (
              <a
                key={p.slug}
                className="vl-tab"
                href={here ? "/" : p.url}
                aria-current={here ? "page" : undefined}
              >
                {p.logo ? (
                  // biome-ignore lint/performance/noImgElement: remote product logo
                  <img src={p.logo} alt="" width={18} height={18} />
                ) : (
                  <span
                    className="vl-tab-dot"
                    style={{ background: p.color }}
                    aria-hidden="true"
                  />
                )}
                {p.name}
              </a>
            );
          })}
        </nav>
        <a className="vl-bar-all" href={`${VOILABS}/products`}>
          {tr ? "Tüm ürünler" : "All products"}
          <span aria-hidden="true">→</span>
        </a>
      </div>
    </div>
  );
}

/** "A [VoiLabs] product." for the footer. `light` for dark footers. */
export function VoiLabsMade({
  locale,
  light = false,
}: {
  locale: string;
  light?: boolean;
}) {
  const tr = locale.toLowerCase().startsWith("tr");
  const logo = (
    // biome-ignore lint/performance/noImgElement: tiny static logo
    <img
      src={
        light
          ? "/voilabs-family/voilabs-light.png"
          : "/voilabs-family/voilabs.png"
      }
      alt="VoiLabs"
      width={360}
      height={88}
    />
  );
  return (
    <a className="vl-made" href={VOILABS}>
      {tr ? "Bir" : "A"} {logo} {tr ? "ürünüdür." : "product."}
    </a>
  );
}
