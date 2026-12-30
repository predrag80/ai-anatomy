import { useEffect, useRef, useState, type ReactNode } from 'react';
import { steps, query } from '../data/query';

export interface MapLayer { id: string; number: number; name: string; color: string; bodyPart: string }

const LAYER_SPACING = 64;
// These drawings follow the sheet edges; the others turn to face the viewer.
const EDGE_ALIGNED = new Set(['data', 'infrastructure']);
const c = { fill: 'none', stroke: '#fff', strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

// Drawings live on a flat 200×200 plane that the sheet tilts into space.
const drawings: Record<string, ReactNode> = {
  foundations: <g {...c}><path d="M30 20V170H180" /><path d="M42 36C62 150 96 158 172 160" /><circle cx="78" cy="131" r="8" fill="#fff" /></g>,
  data: <g {...c}><path d="M30 30H170V170H30ZM30 65H170M30 100H170M30 135H170M77 30V170M123 30V170" /></g>,
  infrastructure: <g {...c}><path d="M55 55H145V145H55ZM80 80H120V120H80Z" />{[70, 100, 130].map((v) => <path key={v} d={`M${v} 55V25M${v} 145V175M55 ${v}H25M145 ${v}H175`} />)}</g>,
  models: <g {...c}>{[50, 100, 150].flatMap((a) => [70, 130].flatMap((b) => [<path key={`${a}${b}`} strokeWidth="1.5" d={`M35 ${a}L100 ${b}L165 ${a}`} />]))}{[50, 100, 150].flatMap((a) => [35, 165].map((x) => <circle key={`${x}${a}`} cx={x} cy={a} r="9" fill="#fff" />))}<circle cx="100" cy="70" r="9" fill="#fff" /><circle cx="100" cy="130" r="9" fill="#fff" /></g>,
  context: <g {...c}><path d="M35 30H95V110H35ZM47 50H83M47 68H83M47 86H70" /><circle cx="125" cy="125" r="32" /><path d="M149 149L175 175" /></g>,
  agents: <g {...c}><path d="M160 100A60 60 0 1 1 135 51" /><path d="M112 47L137 51L132 76" /><circle cx="100" cy="100" r="14" fill="#fff" /></g>,
  production: <g {...c}><path d="M25 40H175V160H25ZM25 65H175" /><path d="M42 135L75 105L100 122L155 82" /></g>,
  security: <g {...c}><path d="M100 28L160 50V100C160 140 130 162 100 175C70 162 40 140 40 100V50Z" /><path d="M75 100L95 120L128 82" /></g>,
};

export default function LayerMap({ layers }: { layers: MapLayer[] }) {
  const [step, setStep] = useState<number | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);

  // The step panel sticks to the bottom of the screen, so scroll the active layer above it.
  useEffect(() => {
    if (step === null) return;
    mapRef.current?.querySelector('li.active')?.scrollIntoView({ block: 'nearest' });
  }, [step]);

  const topDown = [...layers].sort((a, b) => b.number - a.number);
  const current = step === null ? null : steps[step];
  const stepLayer = layers.find((s) => s.id === current?.layer);

  return (
    <div>
      <div ref={mapRef} className={`layer-map${current ? ' tracing' : ''}`}>
        <svg viewBox="0 0 360 576" aria-hidden="true">
          {[...topDown].reverse().map((s) => {
            const y = 32 + (8 - s.number) * LAYER_SPACING + LAYER_SPACING / 2;
            return (
              <g key={s.id} className={`sheet${current?.layer === s.id ? ' active' : ''}`}>
                <g transform={`matrix(.87 .31 -.87 .31 180 ${y - 62})`}>
                  <rect width="200" height="200" fill={s.color} fillOpacity=".86" stroke={s.color} strokeWidth="2" />
                  <g transform={EDGE_ALIGNED.has(s.id) ? undefined : 'rotate(-45 100 100) translate(100 100) scale(.82) translate(-100 -100)'}>{drawings[s.id]}</g>
                </g>
                <path d={`M354 ${y}H370`} stroke="#152a38" strokeWidth="1.5" />
              </g>
            );
          })}
        </svg>
        <ol reversed aria-label="Slojevi, od spoljašnjeg ka najdubljem">
          {topDown.map((s) => (
            <li key={s.id} className={current?.layer === s.id ? 'active' : ''}>
              <a href={`/layers/${s.id}`}>
                <span className="layer-number">{s.number}</span>
                <span><span className="layer-name">{s.name}</span><span className="body-part">{s.bodyPart}</span></span>
              </a>
            </li>
          ))}
        </ol>
      </div>

      <section aria-label="Put jednog upita" className={`${current ? 'sticky bottom-0 z-10' : ''} -mx-5 border-y-2 border-ink bg-paper px-5 py-4 md:mx-0 md:mt-6 md:border-x-2`}>
        {current === null ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="max-w-md">Šta se desi kad kupac pita {query} <span className="text-muted">Deset koraka, sa kratkim tehničkim objašnjenjem. Brojevi su primer.</span></p>
            <button className="btn" onClick={() => setStep(0)}>Prati upit</button>
          </div>
        ) : (
          <>
            <div aria-live="polite" className="min-h-64 md:min-h-44">
              <p className="font-extrabold">{stepLayer?.name} <span className="font-normal text-muted">korak {step! + 1} od {steps.length}</span></p>
              <p>{current.text}</p>
              <div className="mt-2 border-l-4 pl-3 text-base leading-snug" style={{ borderColor: stepLayer?.color }}>
                <p><strong>Tehnički:</strong> {current.technical}</p>
                <p className="mt-1.5 font-mono text-sm text-muted">{current.sample}</p>
              </div>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              <button className="btn quiet" disabled={step === 0} onClick={() => setStep(step! - 1)}>Nazad</button>
              {step! < steps.length - 1
                ? <button className="btn" onClick={() => setStep(step! + 1)}>Sledeći korak</button>
                : <button className="btn" onClick={() => setStep(0)}>Ispočetka</button>}
              <button className="btn quiet ml-auto" onClick={() => setStep(null)}>Zatvori</button>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
