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

Sajt se objavljuje sam preko GitHub Actions (`.github/workflows/deploy.yml`). Svaki push na `main` pokreće lint, testove i build, pa folder `out/` šalje u `public_html` preko FTP-a. Objava može da se pokrene i ručno, na kartici Actions.

Jednom treba podesiti:

1. U cPanel-u isključite Node aplikaciju za maketarnica.rs. Sajt je statički i ne treba mu Node.
2. U GitHub repozitorijumu otvorite Settings > Secrets and variables > Actions i dodajte tri tajne:
   - `FTP_SERVER`: adresa FTP servera, obično `ftp.maketarnica.rs` ili ime servera hostinga;
   - `FTP_USERNAME`: korisničko ime za FTP (cPanel nalog ili poseban FTP nalog);
   - `FTP_PASSWORD`: lozinka tog naloga.
3. Ako FTP nalog odmah otvara `public_html`, u workflow-u promenite `server-dir` u `./`.

Ručna objava i dalje radi: `npm run build`, pa sadržaj `out/` otpremite u `public_html`.

Kontakt podaci, podaci o firmi i lokacije su u `src/lib/contact.ts`, a fotke radova u `src/lib/radovi.ts` i `public/radovi/`. Kuća koja se vrti na početnoj je `public/3d/kuca.stl`; zamenite je bilo kojim STL-om istog imena.
