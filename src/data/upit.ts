/** Put jednog upita kroz sistem. Redosled je pojednostavljen, ali tipičan. */
export const upit = '„Mogu li da vratim patike posle 20 dana?“';

export interface Korak {
  sloj: string;
  /** Šta se dešava, jednostavnim jezikom. */
  tekst: string;
  /** Kako to radi, u jednoj ili dve rečenice. */
  tehnicki: string;
  /** Kako podatak izgleda u tom trenutku. Brojevi su ilustracija. */
  podatak: string;
}

export const koraci: Korak[] = [
  {
    sloj: 'produkcija',
    tekst: 'Aplikacija prima pitanje i proverava ko je korisnik.',
    tehnicki: 'HTTP zahtev stiže na API. Server proverava prijavu i dodeljuje upitu ID, po kome se prati kroz sve korake.',
    podatak: 'POST /api/pitanja, id: 7f3a',
  },
  {
    sloj: 'bezbednost',
    tekst: 'Ulaz se proverava pre nego što stigne do modela.',
    tehnicki: 'Pravila i klasifikator traže prompt injection, a lični podaci se maskiraju.',
    podatak: 'prompt injection: 0.02, propušteno',
  },
  {
    sloj: 'podaci',
    tekst: 'Pitanje postaje niz brojeva, da bi moglo da se uporedi sa dokumentima.',
    tehnicki: 'Tekst se deli na tokene, a embedding model od njih pravi jedan vektor koji predstavlja značenje.',
    podatak: '[0.021, -0.134, 0.087, …] ukupno 1024 broja',
  },
  {
    sloj: 'kontekst',
    tekst: 'Pretraga nalazi pravilnik: „Povraćaj je moguć u roku od 30 dana.“',
    tehnicki: 'Vektorska baza vraća delove dokumenata čiji su vektori najbliži pitanju. Oni se dodaju u prompt.',
    podatak: 'sličnost 0.89: Pravilnik, član 4',
  },
  {
    sloj: 'agenti',
    tekst: 'Sistem saznaje da su patike isporučene pre 20 dana.',
    tehnicki: 'Model ne pristupa bazi sam. On vraća ime alata i parametre, a aplikacija izvršava poziv i vraća mu rezultat.',
    podatak: 'stanje_porudzbine(4821) = isporučeno pre 20 dana',
  },
  {
    sloj: 'modeli',
    tekst: 'Jezički model čita pitanje, pravilnik i datum, pa sastavlja odgovor token po token.',
    tehnicki: 'Mehanizam pažnje povezuje delove teksta, npr. „20 dana“ i „rok od 30 dana“. Izlaz je ocena za svaki mogući sledeći token.',
    podatak: 'ocene: Da 4.1, Možete 1.2, Ne 0.3',
  },
  {
    sloj: 'infrastruktura',
    tekst: 'Za svaki token grafički procesor množi velike matrice. Ovde nastaje veliki deo troška.',
    tehnicki: 'Parametri modela stoje u memoriji grafičke kartice. KV keš čuva već izračunate vrednosti, pa se ne računa sve ispočetka.',
    podatak: 'prvi token za 350 ms, zatim 60 tokena u sekundi',
  },
  {
    sloj: 'osnove',
    tekst: 'Ispod svega je verovatnoća: iz ocena se bira sledeći token.',
    tehnicki: 'Funkcija softmax pretvara ocene u verovatnoće čiji je zbir 1. Temperatura određuje koliko će izbor biti raznovrstan.',
    podatak: 'softmax(4.1, 1.2, 0.3) = 0.93, 0.05, 0.02',
  },
  {
    sloj: 'bezbednost',
    tekst: 'Odgovor se proverava pre slanja.',
    tehnicki: 'Pravila ili drugi model proveravaju da li tvrdnje imaju oslonac u pravilniku i da li se otkrivaju tuđi podaci.',
    podatak: 'oslonac u izvoru: da, tuđi podaci: ne',
  },
  {
    sloj: 'produkcija',
    tekst: 'Korisnik dobija: „Da, imate još 10 dana.“',
    tehnicki: 'Beleže se broj tokena, trajanje i verzija prompta. Iz tih zapisa se kasnije računa trošak i meri kvalitet.',
    podatak: 'ulaz 812 tokena, izlaz 9, ukupno 1.9 s',
  },
];
