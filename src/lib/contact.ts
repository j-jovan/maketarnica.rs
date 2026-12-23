/** Kontakt podaci na jednom mestu: footer, kontakt stranica i kalkulator. */
export const CONTACT = {
  email: "jovan@maketarnica.rs",
  phoneDisplay: "+381 64 584 7802",
  phoneE164: "+381645847802",
  instagram: "maketarnica.rs",
  pib: "100318567",
  legalName: "Jovan Jovanović PR Zmaj",
  mb: "52281768",
  street: "Kneza Višeslava 88",
} as const;

/** Načini plaćanja, za početnu, kontakt i podatke za Google. */
export const PAYMENT = "keš pri preuzimanju, uplata na račun ili IPS QR";

const phoneDigits = CONTACT.phoneE164.slice(1);

export const telHref = `tel:${CONTACT.phoneE164}`;
export const viberHref = `viber://chat?number=%2B${phoneDigits}`;
export const instagramHref = `https://www.instagram.com/${CONTACT.instagram}/`;

export function whatsappHref(text?: string) {
  const base = `https://wa.me/${phoneDigits}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

/** Otvara WhatsApp sa započetom porukom, za opšta pitanja. */
export const whatsappQuestionHref = whatsappHref("Zdravo, imam pitanje za maketu.");

export function mailtoHref(subject: string, body?: string) {
  const q = `subject=${encodeURIComponent(subject)}`;
  return `mailto:${CONTACT.email}?${body ? `${q}&body=${encodeURIComponent(body)}` : q}`;
}

/** Mesta preuzimanja. `id` se poklapa sa PickupLocationId u kalkulatoru. */
export const LOCATIONS = [
  {
    id: "vidikovac",
    title: "Vidikovac",
    address: "Kneza Višeslava 88",
    query: "Kneza Višeslava 88, Beograd",
  },
  {
    id: "medakovic_2",
    title: "Medaković 2",
    address: "Radovana Simića Cige, kod Maxija",
    query: "Radovana Simića Cige Maxi, Beograd",
  },
  {
    id: "centar",
    title: "Centar grada",
    address: "Studentski trg",
    query: "Studentski trg, Beograd",
  },
] as const;

export const mapsHref = (query: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
