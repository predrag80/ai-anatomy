import { useEffect, useState, type ReactNode } from 'react';

/** Counts from 0 to `limit` while running. Animations read their state from the tick. */
export function useTicks(limit: number, ms: number, autoStart = false) {
  const [tick, setTick] = useState(0);
  const [running, setRunning] = useState(autoStart);
  useEffect(() => {
    if (!running) return;
    if (tick >= limit) { setRunning(false); return; }
    const id = setTimeout(() => setTick(tick + 1), ms);
    return () => clearTimeout(id);
  }, [running, tick, limit, ms]);
  return { tick, running, done: tick >= limit, start: () => { setTick(0); setRunning(true); }, reset: () => { setTick(0); setRunning(false); } };
}

/** The one thing the reader does in a scene. It pulses until it is used for the first time. */
export function Act({ children, onClick, disabled, pulse = true }: { children: ReactNode; onClick: () => void; disabled?: boolean; pulse?: boolean }) {
  return <button className={`btn act ${pulse && !disabled ? 'act-pulse' : ''}`} disabled={disabled} onClick={onClick}>{children}</button>;
}

/** Result of an action. Keeps its height so the page does not jump. */
export function Say({ children }: { children?: ReactNode }) {
  return <p aria-live="polite" className="mt-4 min-h-[3.4rem] text-center font-bold">{children && <span className="line-in block">{children}</span>}</p>;
}

export function Pick<T extends string | number>({ label, options, value, onChange }: { label: string; options: [T, string][]; value: T | null; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap justify-center gap-2">
      {options.map(([v, text]) => <button key={v} aria-pressed={v === value} onClick={() => onChange(v)} className={`btn ${v === value ? '' : 'quiet'}`}>{text}</button>)}
    </div>
  );
}

export function Row({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mt-5 flex flex-wrap items-center justify-center gap-2 ${className}`}>{children}</div>;
}

export function Code({ children }: { children: string }) {
  return <pre className="mt-3 overflow-x-auto bg-ink p-3 font-mono text-sm leading-relaxed text-white">{children}</pre>;
}

/** A labelled box used for every part of a system. */
export function Part({ name, note, on, bad, faded, className = '', children }: { name: string; note?: string; on?: boolean; bad?: boolean; faded?: boolean; className?: string; children?: ReactNode }) {
  return (
    <div className={`border-2 p-3 transition-all duration-500 ${bad ? 'border-artery' : on ? 'border-ink bg-[#fbe3db]' : 'border-ink bg-white'} ${faded ? 'opacity-30' : ''} ${className}`}>
      <p className="leading-tight font-bold">{name}</p>
      {note && <p className={`text-base leading-tight ${bad ? 'text-artery' : 'text-muted'}`}>{note}</p>}
      {children}
    </div>
  );
}

export const Down = ({ on = true }: { on?: boolean }) => (
  <svg viewBox="0 0 20 24" className={`mx-auto my-0.5 h-6 transition-opacity duration-500 ${on ? '' : 'opacity-20'}`} aria-hidden="true"><path d="M10 0V20M4 13L10 21L16 13" fill="none" stroke="#152a38" strokeWidth="2.5" /></svg>
);
