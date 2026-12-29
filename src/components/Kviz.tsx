import { useState } from 'react';

export interface Pitanje { pitanje: string; opcije: string[]; tacan: number; objasnjenje: string }

export default function Kviz({ pitanja }: { pitanja: Pitanje[] }) {
  const [odgovori, setOdgovori] = useState<Record<number, number>>({});
  return (
    <ol className="space-y-8">
      {pitanja.map((p, i) => {
        const o = odgovori[i];
        return (
          <li key={p.pitanje}>
            <fieldset disabled={o !== undefined}>
              <legend className="text-xl font-bold">{i + 1}. {p.pitanje}</legend>
              <div className="mt-3 space-y-2">
                {p.opcije.map((op, n) => {
                  const stil = o === undefined ? 'border-linija hover:border-mastilo'
                    : n === p.tacan ? 'border-limfa bg-limfa text-white'
                    : n === o ? 'border-arterija bg-arterija text-white' : 'border-linija';
                  return (
                    <button key={op} onClick={() => setOdgovori({ ...odgovori, [i]: n })}
                      className={`block w-full border-2 px-4 py-2.5 text-left ${stil}`}>{op}</button>
                  );
                })}
              </div>
            </fieldset>
            <p aria-live="polite" className="mt-3">
              {o !== undefined && <><strong>{o === p.tacan ? 'Tačno.' : 'Netačno.'}</strong> {p.objasnjenje}</>}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
