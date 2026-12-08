import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { StylesheetRecovery } from "@/components/stylesheet-recovery";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CONTACT, instagramHref } from "@/lib/contact";

const SITE_URL = "https://maketarnica.rs";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Maketarnica.rs",
    template: "%s | Maketarnica.rs",
  },
  description:
    "FDM i SLA 3D štampa arhitektonskih maketa za studente u Beogradu. Izrada za jedan do dva radna dana.",
  openGraph: { siteName: "Maketarnica.rs", locale: "sr_RS", type: "website" },
};

// Podaci o firmi za Google pretragu.
const localBusiness = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: "Maketarnica",
  legalName: CONTACT.legalName,
  taxID: CONTACT.pib,
  url: SITE_URL,
  image: `${SITE_URL}/opengraph-image.jpg`,
  description: "3D štampa arhitektonskih maketa, FDM i SLA, za studente i biroe.",
  telephone: CONTACT.phoneE164,
  email: CONTACT.email,
  address: {
    "@type": "PostalAddress",
    streetAddress: CONTACT.street,
    addressLocality: "Beograd",
    addressCountry: "RS",
  },
  areaServed: "Beograd",
  sameAs: [instagramHref],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="sr" className="bg-background">
      <body
        className={`${inter.variable} min-h-screen bg-background font-sans text-foreground antialiased`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusiness) }}
        />
        <StylesheetRecovery />
        <TooltipProvider delay={200}>
          <SiteHeader />
          {children}
          <SiteFooter />
        </TooltipProvider>
      </body>
    </html>
  );
}
