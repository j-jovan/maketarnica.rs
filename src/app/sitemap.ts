import type { MetadataRoute } from "next";

export const dynamic = "force-static";

const pages = ["", "kalkulator/", "modeli/", "uputstvo/", "kontakt/"];

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map((p) => ({ url: `https://maketarnica.rs/${p}` }));
}
