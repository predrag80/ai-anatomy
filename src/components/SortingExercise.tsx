import { useState } from 'react';

/** t: example text, g: index of the correct group, z: explanation */
interface Example { t: string; g: number; z: string }

const defaultGroups = ['Nije AI', 'AI sa pravilima', 'Klasični ML', 'Duboko učenje', 'Generativni AI'];
const defaultExamples: Example[] = [
  { t: 'Kalkulator računa kamatu po formuli.', g: 0, z: 'Formula je poznata i tačna. Nema ni rasuđivanja ni učenja.' },
  { t: 'Program igra šah pretražujući poteze po ručno napisanoj oceni pozicije.', g: 1, z: 'Zadatak traži rasuđivanje, ali je ocenu napisao čovek. Ništa nije naučeno iz podataka.' },
  { t: 'Stablo odlučivanja, naučeno iz ranijih kredita, procenjuje rizik klijenta.', g: 2, z: 'Pravilo je naučeno iz tabele, ali bez neuronske mreže.' },
  { t: 'Višeslojna mreža na snimku pluća označava sumnjivo mesto.', g: 3, z: 'Mreža uči obeležja iz piksela. Rezultat je oznaka, a ne nov sadržaj.' },
  { t: 'Sistem iz kratkog opisa piše prvu verziju ugovora.', g: 4, z: 'Izlaz je nov tekst.' },
];

export default function SortingExercise({ groups = defaultGroups, examples = defaultExamples }: { groups?: string[]; examples?: Example[] }) {
  const [i, setI] = useState(0);
  const [answer, setAnswer] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const p = examples[i];
  const done = i === examples.length;

  if (!p || done) {
    return (
      <div className="my-6 border-2 border-ink bg-paper p-5">
        <p className="text-xl font-bold">Tačno: {correctCount} od {examples.length}</p>
        <button className="btn mt-3" onClick={() => { setI(0); setAnswer(null); setCorrectCount(0); }}>Ponovi vežbu</button>
      </div>
    );
  }
  return (
    <div className="my-6 border-2 border-ink bg-paper p-5">
      <p className="text-muted">Primer {i + 1} od {examples.length}</p>
      <p className="mt-1 text-xl font-bold">{p.t}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {groups.map((g, n) => {
          const stateClass = answer === null ? '' : n === p.g ? '!opacity-100 !bg-lymph !border-lymph !text-white' : n === answer ? '!opacity-100 !bg-artery !border-artery !text-white' : '';
          return (
            <button key={g} disabled={answer !== null} className={`btn quiet ${stateClass}`}
              onClick={() => { setAnswer(n); if (n === p.g) setCorrectCount(correctCount + 1); }}>{g}</button>
          );
        })}
      </div>
      <div aria-live="polite">
        {answer !== null && (
          <>
            <p className="mt-4"><strong>{answer === p.g ? 'Tačno.' : `Netačno. Odgovor je: ${groups[p.g]}.`}</strong> {p.z}</p>
            <button className="btn mt-3" onClick={() => { setI(i + 1); setAnswer(null); }}>{i === examples.length - 1 ? 'Vidi rezultat' : 'Sledeći primer'}</button>
          </>
        )}
      </div>
    </div>
  );
}
