/** Kontakt podaci na jednom mestu: footer, kontakt stranica i kalkulator. */
export const CONTACT = {
  email: "jovan@maketarnica.rs",
  phoneDisplay: "+381 64 584 7802",
  phoneE164: "+381645847802",
  whatsapp: "381645847802",
  instagram: "maketarnica.rs",
  pib: "100318567",
} as const;

export const telHref = `tel:${CONTACT.phoneE164}`;
export const viberHref = `viber://chat?number=%2B${CONTACT.whatsapp}`;
export const instagramHref = `https://www.instagram.com/${CONTACT.instagram}/`;

export function whatsappHref(text?: string) {
  const base = `https://wa.me/${CONTACT.whatsapp}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export function mailtoHref(subject: string, body?: string) {
  const q = new URLSearchParams({ subject, ...(body ? { body } : {}) });
  // URLSearchParams pretvara razmak u "+", a mail klijenti ga ne vraćaju u razmak.
  return `mailto:${CONTACT.email}?${q.toString().replace(/\+/g, "%20")}`;
}
