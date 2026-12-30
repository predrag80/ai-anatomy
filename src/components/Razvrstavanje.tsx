import { useState } from 'react';

/** t: tekst primera, g: redni broj tačne grupe, z: objašnjenje */
interface Primer { t: string; g: number; z: string }

const podrazumevaneGrupe = ['Nije AI', 'AI sa pravilima', 'Klasični ML', 'Duboko učenje', 'Generativni AI'];
const podrazumevaniPrimeri: Primer[] = [
  { t: 'Kalkulator računa kamatu po formuli.', g: 0, z: 'Formula je poznata i tačna. Nema ni rasuđivanja ni učenja.' },
  { t: 'Program igra šah pretražujući poteze po ručno napisanoj oceni pozicije.', g: 1, z: 'Zadatak traži rasuđivanje, ali je ocenu napisao čovek. Ništa nije naučeno iz podataka.' },
  { t: 'Stablo odlučivanja, naučeno iz ranijih kredita, procenjuje rizik klijenta.', g: 2, z: 'Pravilo je naučeno iz tabele, ali bez neuronske mreže.' },
  { t: 'Višeslojna mreža na snimku pluća označava sumnjivo mesto.', g: 3, z: 'Mreža uči obeležja iz piksela. Rezultat je oznaka, a ne nov sadržaj.' },
  { t: 'Sistem iz kratkog opisa piše prvu verziju ugovora.', g: 4, z: 'Izlaz je nov tekst.' },
];

export default function Razvrstavanje({ grupe = podrazumevaneGrupe, primeri = podrazumevaniPrimeri }: { grupe?: string[]; primeri?: Primer[] }) {
  const [i, setI] = useState(0);
  const [odgovor, setOdgovor] = useState<number | null>(null);
  const [tacnih, setTacnih] = useState(0);
  const p = primeri[i];
  const kraj = i === primeri.length;

  if (!p || kraj) {
    return (
      <div className="my-6 border-2 border-mastilo bg-papir p-5">
        <p className="text-xl font-bold">Tačno: {tacnih} od {primeri.length}</p>
        <button className="dugme mt-3" onClick={() => { setI(0); setOdgovor(null); setTacnih(0); }}>Ponovi vežbu</button>
      </div>
    );
  }
  return (
    <div className="my-6 border-2 border-mastilo bg-papir p-5">
      <p className="text-sivo">Primer {i + 1} od {primeri.length}</p>
      <p className="mt-1 text-xl font-bold">{p.t}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {grupe.map((g, n) => {
          const stanje = odgovor === null ? '' : n === p.g ? '!opacity-100 !bg-limfa !border-limfa !text-white' : n === odgovor ? '!opacity-100 !bg-arterija !border-arterija !text-white' : '';
          return (
            <button key={g} disabled={odgovor !== null} className={`dugme tiho ${stanje}`}
              onClick={() => { setOdgovor(n); if (n === p.g) setTacnih(tacnih + 1); }}>{g}</button>
          );
        })}
      </div>
      <div aria-live="polite">
        {odgovor !== null && (
          <>
            <p className="mt-4"><strong>{odgovor === p.g ? 'Tačno.' : `Netačno. Odgovor je: ${grupe[p.g]}.`}</strong> {p.z}</p>
            <button className="dugme mt-3" onClick={() => { setI(i + 1); setOdgovor(null); }}>{i === primeri.length - 1 ? 'Vidi rezultat' : 'Sledeći primer'}</button>
          </>
        )}
      </div>
    </div>
  );
}
