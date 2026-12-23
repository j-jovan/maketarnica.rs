import type { Metadata } from "next";
import { Sofia_Sans, Sofia_Sans_Extra_Condensed } from "next/font/google";
import "./globals.css";
import { SiteFooter } from "@/components/site-footer";
import { WhatsappButton } from "@/components/whatsapp-button";
import { SiteHeader } from "@/components/site-header";
import { StylesheetRecovery } from "@/components/stylesheet-recovery";
import { CONTACT, PAYMENT, instagramHref } from "@/lib/contact";

const SITE_URL = "https://maketarnica.rs";

const sofia = Sofia_Sans({
  variable: "--font-sofia",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});
const sofiaCondensed = Sofia_Sans_Extra_Condensed({
  variable: "--font-sofia-condensed",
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
  paymentAccepted: PAYMENT,
  sameAs: [instagramHref],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="sr-Latn" className={`${sofia.variable} ${sofiaCondensed.variable}`}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusiness) }}
        />
        <StylesheetRecovery />
        <SiteHeader />
        {children}
        <SiteFooter />
        <WhatsappButton />
      </body>
    </html>
  );
}
