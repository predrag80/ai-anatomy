import { useEffect, useRef, useState, type ReactNode } from 'react';
import { koraci, upit } from '../data/upit';

export interface SlojNaMapi { id: string; broj: number; naziv: string; boja: string; uTelu: string }

const RAZMAK = 64;
// Ovi crteži prate ivice folije; ostali se okreću ka posmatraču.
const MREZE = new Set(['podaci', 'infrastruktura']);
const c = { fill: 'none', stroke: '#fff', strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

// Crteži su u ravni 200×200, a folija ih naginje u prostor.
const crtezi: Record<string, ReactNode> = {
  osnove: <g {...c}><path d="M30 20V170H180" /><path d="M42 36C62 150 96 158 172 160" /><circle cx="78" cy="131" r="8" fill="#fff" /></g>,
  podaci: <g {...c}><path d="M30 30H170V170H30ZM30 65H170M30 100H170M30 135H170M77 30V170M123 30V170" /></g>,
  infrastruktura: <g {...c}><path d="M55 55H145V145H55ZM80 80H120V120H80Z" />{[70, 100, 130].map((v) => <path key={v} d={`M${v} 55V25M${v} 145V175M55 ${v}H25M145 ${v}H175`} />)}</g>,
  modeli: <g {...c}>{[50, 100, 150].flatMap((a) => [70, 130].flatMap((b) => [<path key={`${a}${b}`} strokeWidth="1.5" d={`M35 ${a}L100 ${b}L165 ${a}`} />]))}{[50, 100, 150].flatMap((a) => [35, 165].map((x) => <circle key={`${x}${a}`} cx={x} cy={a} r="9" fill="#fff" />))}<circle cx="100" cy="70" r="9" fill="#fff" /><circle cx="100" cy="130" r="9" fill="#fff" /></g>,
  kontekst: <g {...c}><path d="M35 30H95V110H35ZM47 50H83M47 68H83M47 86H70" /><circle cx="125" cy="125" r="32" /><path d="M149 149L175 175" /></g>,
  agenti: <g {...c}><path d="M160 100A60 60 0 1 1 135 51" /><path d="M112 47L137 51L132 76" /><circle cx="100" cy="100" r="14" fill="#fff" /></g>,
  produkcija: <g {...c}><path d="M25 40H175V160H25ZM25 65H175" /><path d="M42 135L75 105L100 122L155 82" /></g>,
  bezbednost: <g {...c}><path d="M100 28L160 50V100C160 140 130 162 100 175C70 162 40 140 40 100V50Z" /><path d="M75 100L95 120L128 82" /></g>,
};

export default function MapaSlojeva({ slojevi }: { slojevi: SlojNaMapi[] }) {
  const [korak, setKorak] = useState<number | null>(null);
  const mapa = useRef<HTMLDivElement>(null);

  // Opis koraka je zalepljen za dno ekrana, pa aktivni sloj treba dovesti iznad njega.
  useEffect(() => {
    if (korak === null) return;
    mapa.current?.querySelector('li.aktivan')?.scrollIntoView({ block: 'nearest' });
  }, [korak]);

  const odozgo = [...slojevi].sort((a, b) => b.broj - a.broj);
  const aktivan = korak === null ? null : koraci[korak];
  const slojKoraka = slojevi.find((s) => s.id === aktivan?.sloj);

  return (
    <div>
      <div ref={mapa} className={`mapa${aktivan ? ' prati' : ''}`}>
        <svg viewBox="0 0 360 576" aria-hidden="true">
          {[...odozgo].reverse().map((s) => {
            const y = 32 + (8 - s.broj) * RAZMAK + RAZMAK / 2;
            return (
              <g key={s.id} className={`list-folije${aktivan?.sloj === s.id ? ' aktivan' : ''}`}>
                <g transform={`matrix(.87 .31 -.87 .31 180 ${y - 62})`}>
                  <rect width="200" height="200" fill={s.boja} fillOpacity=".86" stroke={s.boja} strokeWidth="2" />
                  <g transform={MREZE.has(s.id) ? undefined : 'rotate(-45 100 100) translate(100 100) scale(.82) translate(-100 -100)'}>{crtezi[s.id]}</g>
                </g>
                <path d={`M354 ${y}H370`} stroke="#152a38" strokeWidth="1.5" />
              </g>
            );
          })}
        </svg>
        <ol reversed aria-label="Slojevi, od spoljašnjeg ka najdubljem">
          {odozgo.map((s) => (
            <li key={s.id} className={aktivan?.sloj === s.id ? 'aktivan' : ''}>
              <a href={`/sloj/${s.id}`}>
                <span className="broj">{s.broj}</span>
                <span><span className="naziv">{s.naziv}</span><span className="u-telu">{s.uTelu}</span></span>
              </a>
            </li>
          ))}
        </ol>
      </div>

      <section aria-label="Put jednog upita" className={`${aktivan ? 'sticky bottom-0 z-10' : ''} -mx-5 border-y-2 border-mastilo bg-papir px-5 py-4 md:mx-0 md:mt-6 md:border-x-2`}>
        {aktivan === null ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="max-w-md">Šta se desi kad kupac pita {upit} <span className="text-sivo">Deset koraka, sa kratkim tehničkim objašnjenjem. Brojevi su primer.</span></p>
            <button className="dugme" onClick={() => setKorak(0)}>Prati upit</button>
          </div>
        ) : (
          <>
            <div aria-live="polite" className="min-h-64 md:min-h-44">
              <p className="font-extrabold">{slojKoraka?.naziv} <span className="font-normal text-sivo">korak {korak! + 1} od {koraci.length}</span></p>
              <p>{aktivan.tekst}</p>
              <div className="mt-2 border-l-4 pl-3 text-base leading-snug" style={{ borderColor: slojKoraka?.boja }}>
                <p><strong>Tehnički:</strong> {aktivan.tehnicki}</p>
                <p className="mt-1.5 font-mono text-sm text-sivo">{aktivan.podatak}</p>
              </div>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              <button className="dugme tiho" disabled={korak === 0} onClick={() => setKorak(korak! - 1)}>Nazad</button>
              {korak! < koraci.length - 1
                ? <button className="dugme" onClick={() => setKorak(korak! + 1)}>Sledeći korak</button>
                : <button className="dugme" onClick={() => setKorak(0)}>Ispočetka</button>}
              <button className="dugme tiho ml-auto" onClick={() => setKorak(null)}>Zatvori</button>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
