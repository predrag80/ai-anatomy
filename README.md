# ai-anatomy

AI Anatomy: an interactive reference for learning AI fundamentals across 8 layers, from math and data to agents, production and security.

Sadržaj je na srpskom, uz engleske termine.

## Šta sadrži

- **Mapa** osam slojeva i put jednog upita kroz sistem
- **Lekcije** sa tri dubine: osnovno, tehnički, arhitektonski
- **Rečnik** sa vezama između pojmova
- **Vodič kroz svaki sloj:** sve teme, primer iz realnog sveta, intervju, kviz i projekat
- **Interaktivna vežba** u slojevima 1–8

| Sloj | Naziv | Stanje |
|---|---|---|
| 0 | Priprema | vodič gotov |
| 1 | Osnove | vodič i svih 7 lekcija gotovi |
| 2 | Podaci | vodič gotov |
| 3 | Infrastruktura | vodič gotov |
| 4 | Modeli | vodič gotov |
| 5 | Kontekst i znanje | vodič gotov |
| 6 | Agenti i integracije | vodič gotov |
| 7 | Aplikacija i produkcija | vodič gotov |
| 8 | Bezbednost i upravljanje | vodič gotov |

## Pokretanje

Potreban je Node.js 22.23.4 ili noviji.

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # provera tipova i sadržaja, pa izrada u dist/
```

## Gde se šta menja

| Šta | Gde |
|---|---|
| Vodič kroz sloj | `src/content/vodici/<sloj>.yaml` |
| Vežbe | `src/components/Vezba.tsx`, `VezbeOsnove.tsx` |
| Lekcije | `src/content/lekcije/<sloj>/<lekcija>.mdx` |
| Pojmovi u rečniku | `src/data/pojmovi.json` |
| Slojevi i njihove teme | `src/data/slojevi.json` |
| Put jednog upita | `src/data/upit.ts` |
| Obavezni delovi lekcije | `src/content.config.ts` |

Uputstvo za novu lekciju i redosled rada: [docs/plan.md](docs/plan.md).

## Tehnologije

Astro, TypeScript, MDX, React i Tailwind CSS.

## Objava

Svaki `push` na granu `main` pokreće `.github/workflows/objava.yml`: provera, izrada i slanje foldera `dist` preko FTPS-a na https://ai-anatomy.prowebsystems.rs.

U podešavanjima repozitorijuma (Settings > Secrets and variables > Actions) moraju da postoje `FTP_SERVER`, `FTP_USERNAME` i `FTP_PASSWORD`. FTP nalog treba da vidi samo folder ovog sajta.

## Pristup

Sajt je zaštićen korisničkim imenom i lozinkom (HTTP auth). Korisnici se dodaju i menjaju u cPanelu: Privatnost direktorijuma > `ai-anatomy.prowebsystems.rs`. Za uklanjanje zaštite treba je isključiti u cPanelu i obrisati blok `cp:ppd` iz `public/.htaccess`.
