# Plan

## Tok svakog sloja

Lekcije → primer iz realnog sveta → intervju → kviz → projekat na GitHub-u

Primer iz realnog sveta ima istu strukturu: problem, rešenje, zašto baš tako, šta može da pođe naopako.

## Nova lekcija

1. Kopiraj `src/content/lekcije/osnove/sta-je-ai.mdx` u folder svog sloja.
2. Popuni zaglavlje. `redosled` je redni broj teme iz `slojevi.json`.
3. Nove pojmove prvo dodaj u `pojmovi.json`, sa poljem `oslanja` za ono što treba znati pre njih.
4. Napiši delove **Osnovno**, **Tehnički** i **Arhitektonski**.
5. Dodaj bar jedan interaktivni prikaz i odeljak „Česte greške“.
6. Pokreni sav kod iz lekcije i upiši datum u `provereno`.
7. `npm run build` prijavljuje grešku ako nedostaju intervju, tri pitanja u kvizu ili tri pojma.

## Održavanje

Propisi i rang-liste se menjaju. U vodiču `bezbednost.yaml` proveri datume iz Akta EU, status zakona u Srbiji i izdanje liste OWASP, pa osveži `provereno`.

## Redosled

- [x] Kostur sajta, mapa, put upita, rečnik
- [x] Lekcija 1: Šta je AI
- [x] Vodiči kroz svih devet slojeva: teme, primer, intervju, kviz, projekat
- [x] Interaktivna vežba u slojevima 1–8
- [ ] Pregled šablona pre pisanja ostalih lekcija
- [ ] Lekcije 2–7 sloja Osnove
- [ ] Python vežbe u pregledaču (Pyodide)
- [ ] Detaljne lekcije za slojeve 2–8, redom
- [ ] Pretraga celog sajta (Pagefind), kada bude više lekcija
- [ ] Matrica veština: znam da objasnim, umem da napravim, umem da projektujem
- [ ] Završni projekat kroz svih osam slojeva
