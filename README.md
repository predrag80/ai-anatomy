# ai-anatomy

AI Anatomy: an interactive reference for learning AI fundamentals across 8 layers, from math and data to agents, production and security.

Sadržaj je na srpskom, uz engleske termine.

## Šta sadrži

- **Mapa** osam slojeva i put jednog upita kroz sistem
- **Lekcije** sa tri dubine: osnovno, tehnički, arhitektonski
- **Rečnik** sa vezama između pojmova
- **Priprema za intervju i kviz** u svakoj lekciji
- **Primer iz realnog sveta i projekat** za svaki sloj

| Sloj | Naziv | Stanje |
|---|---|---|
| 0 | Priprema | teme određene |
| 1 | Osnove | lekcija 1 od 7 |
| 2 | Podaci | teme određene |
| 3 | Infrastruktura | teme određene |
| 4 | Modeli | teme određene |
| 5 | Kontekst i znanje | teme određene |
| 6 | Agenti i integracije | teme određene |
| 7 | Aplikacija i produkcija | teme određene |
| 8 | Bezbednost i upravljanje | teme određene |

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
