/** Put jednog upita kroz sistem. Redosled je pojednostavljen, ali tipičan. */
export const upit = '„Mogu li da vratim patike posle 20 dana?“';

export const koraci: { sloj: string; tekst: string }[] = [
  { sloj: 'produkcija', tekst: 'Aplikacija prima pitanje, proverava ko je korisnik i beleži početak obrade.' },
  { sloj: 'bezbednost', tekst: 'Ulaz se proverava: ima li ličnih podataka ili pokušaja da se zaobiđu pravila.' },
  { sloj: 'podaci', tekst: 'Pitanje postaje vektor (embedding), da bi moglo da se uporedi sa dokumentima.' },
  { sloj: 'kontekst', tekst: 'Pretraga nalazi pravilnik: „Povraćaj je moguć u roku od 30 dana.“ Taj deo ulazi u prompt.' },
  { sloj: 'agenti', tekst: 'Sistem poziva alat za porudžbine i saznaje da su patike isporučene pre 20 dana.' },
  { sloj: 'modeli', tekst: 'Jezički model čita pitanje, pravilnik i datum, pa sastavlja odgovor token po token.' },
  { sloj: 'infrastruktura', tekst: 'Za svaki token grafički procesor množi velike matrice. Ovde nastaje veliki deo troška.' },
  { sloj: 'osnove', tekst: 'Ispod svega je isti princip: model računa verovatnoće i iz njih se bira sledeći token.' },
  { sloj: 'bezbednost', tekst: 'Odgovor se proverava pre slanja: da li se slaže sa pravilnikom i ne otkriva tuđe podatke.' },
  { sloj: 'produkcija', tekst: 'Korisnik dobija: „Da, imate još 10 dana.“ Beleže se trajanje, trošak i ocena odgovora.' },
];
