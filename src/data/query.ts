/** The path of one query through the system. The order is simplified but typical. */
export const query = '„Mogu li da vratim patike posle 20 dana?“';

export interface Step {
  layer: string;
  /** What happens, in plain language. */
  text: string;
  /** How it works, in one or two sentences. */
  technical: string;
  /** What the data looks like at this point. The numbers are illustrative. */
  sample: string;
}

export const steps: Step[] = [
  {
    layer: 'production',
    text: 'Aplikacija prima pitanje i proverava ko je korisnik.',
    technical: 'HTTP zahtev stiže na API. Server proverava prijavu i dodeljuje upitu ID, po kome se prati kroz sve korake.',
    sample: 'POST /api/pitanja, id: 7f3a',
  },
  {
    layer: 'security',
    text: 'Ulaz se proverava pre nego što stigne do modela.',
    technical: 'Pravila i klasifikator traže prompt injection, a lični podaci se maskiraju.',
    sample: 'prompt injection: 0.02, propušteno',
  },
  {
    layer: 'data',
    text: 'Pitanje postaje niz brojeva, da bi moglo da se uporedi sa dokumentima.',
    technical: 'Tekst se deli na tokene, a embedding model od njih pravi jedan vektor koji predstavlja značenje.',
    sample: '[0.021, -0.134, 0.087, …] ukupno 1024 broja',
  },
  {
    layer: 'context',
    text: 'Pretraga nalazi pravilnik: „Povraćaj je moguć u roku od 30 dana.“',
    technical: 'Vektorska baza vraća delove dokumenata čiji su vektori najbliži pitanju. Oni se dodaju u prompt.',
    sample: 'sličnost 0.89: Pravilnik, član 4',
  },
  {
    layer: 'agents',
    text: 'Sistem saznaje da su patike isporučene pre 20 dana.',
    technical: 'Model ne pristupa bazi sam. On vraća ime alata i parametre, a aplikacija izvršava poziv i vraća mu rezultat.',
    sample: 'stanje_porudzbine(4821) = isporučeno pre 20 dana',
  },
  {
    layer: 'models',
    text: 'Jezički model čita pitanje, pravilnik i datum, pa sastavlja odgovor token po token.',
    technical: 'Mehanizam pažnje povezuje delove teksta, npr. „20 dana“ i „rok od 30 dana“. Izlaz je ocena za svaki mogući sledeći token.',
    sample: 'ocene: Da 4.1, Možete 1.2, Ne 0.3',
  },
  {
    layer: 'infrastructure',
    text: 'Za svaki token grafički procesor množi velike matrice. Ovde nastaje veliki deo troška.',
    technical: 'Parametri modela stoje u memoriji grafičke kartice. KV keš čuva već izračunate vrednosti, pa se ne računa sve ispočetka.',
    sample: 'prvi token za 350 ms, zatim 60 tokena u sekundi',
  },
  {
    layer: 'foundations',
    text: 'Ispod svega je verovatnoća: iz ocena se bira sledeći token.',
    technical: 'Funkcija softmax pretvara ocene u verovatnoće čiji je zbir 1. Temperatura određuje koliko će izbor biti raznovrstan.',
    sample: 'softmax(4.1, 1.2, 0.3) = 0.93, 0.05, 0.02',
  },
  {
    layer: 'security',
    text: 'Odgovor se proverava pre slanja.',
    technical: 'Pravila ili drugi model proveravaju da li tvrdnje imaju oslonac u pravilniku i da li se otkrivaju tuđi podaci.',
    sample: 'oslonac u izvoru: da, tuđi podaci: ne',
  },
  {
    layer: 'production',
    text: 'Korisnik dobija: „Da, imate još 10 dana.“',
    technical: 'Beleže se broj tokena, trajanje i verzija prompta. Iz tih zapisa se kasnije računa trošak i meri kvalitet.',
    sample: 'ulaz 812 tokena, izlaz 9, ukupno 1.9 s',
  },
];
