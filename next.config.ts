import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  // Statički sajt: `npm run build` pravi folder out/ koji ide u public_html.
  output: "export",
  // /kalkulator/ postaje kalkulator/index.html, pa Apache radi bez .htaccess pravila.
  trailingSlash: true,
  // Statički export nema server za obradu slika; fotke su već pripremljene kao WebP.
  images: { unoptimized: true },
  outputFileTracingRoot: path.join(process.cwd()),
};

export default nextConfig;
