# Maketarnica.rs

Sajt za 3D štampu arhitektonskih maketa. Next.js, izvezen kao statički sajt.

## Rad na sajtu

```bash
npm ci
npm run dev
```

Sajt je na http://localhost:3000.

## Provera i build

```bash
npm run lint
npm test
npm run build
```

`npm run build` pravi folder `out/` sa gotovim HTML, CSS i JS fajlovima.

## Objava na cPanel

1. Pokrenite `npm run build` na svom računaru.
2. Sadržaj foldera `out/` otpremite u `public_html` (File Manager ili FTP).
3. Node aplikacija na cPanel-u više nije potrebna i može da se isključi.

Kontakt podaci i lokacije su u `src/lib/contact.ts`, a fotke radova u `src/lib/radovi.ts` i `public/radovi/`.
