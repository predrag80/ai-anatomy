import { useEffect, useRef, useState, type ReactNode } from 'react';

const INK = '#152a38';

export interface Box { name: string; detail: string; x: number; y: number; w: number; h: number }
export interface Phase extends Box {
  title: string;
  /** What has to be done now and why. */
  task: string;
  /** Label of the add button, without the plus sign. */
  add: string;
  /** Shown once the part is in place. */
  added: string;
  /** Optional decision. Exactly one option is right; the others explain why they fail. */
  options?: { text: string; right?: boolean; why?: string }[];
}
export interface Link { d: string; from: number }
export interface Requirement { text: string; from: number }

interface BoardProps {
  phases: Phase[];
  given: Box[];
  links: Link[];
  height: number;
  /** Area the parts live in, for example a private network. */
  frame: { y: number; h: number; name: string };
  count: number;
  color: string;
  active?: string[];
  failed?: string;
  corner?: string;
  label: string;
  onAdd?: () => void;
  onSelect?: (i: number) => void;
  children?: ReactNode;
}

const onKey = (f: () => void) => (e: React.KeyboardEvent) => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  e.preventDefault();
  f();
};

/** The system drawn so far. The next free slot carries a plus sign. */
export function Board({ phases, given, links, height, frame, count, color, active = [], failed, corner, label, onAdd, onSelect, children }: BoardProps) {
  const next = onAdd ? phases[count] : undefined;
  const box = (b: Box, isGiven = false) => {
    const bad = failed === b.name;
    const on = active.includes(b.name);
    return (
      <>
        <rect x={b.x} y={b.y} width={b.w} height={b.h} fill={isGiven ? '#d3e0e8' : on ? '#fbe3db' : '#fff'} stroke={bad ? '#b32a35' : on ? color : INK} strokeWidth={bad || on ? 4 : 2} />
        <text x={b.x + 10} y={b.y + 20} fontWeight="700">{b.name}</text>
        <text x={b.x + 10} y={b.y + 38} fontSize="13" fill={bad ? '#b32a35' : '#4c606c'} fontWeight={bad ? 700 : 400}>{bad ? 'ne radi' : b.detail}</text>
      </>
    );
  };
  return (
    <svg viewBox={`0 0 360 ${height}`} role="group" aria-label={label} className="w-full" fontSize="15" fill={INK}>
      <defs><marker id="arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z" fill={INK} /></marker></defs>
      <rect x="4" y={frame.y} width="352" height={frame.h} fill="none" stroke={INK} strokeWidth="2" strokeDasharray="7 5" />
      <text x="16" y={frame.y + 20} fontWeight="700">{frame.name}</text>
      {corner && <text x="344" y={frame.y + 20} textAnchor="end" fontWeight="700">{corner}</text>}
      {given.map((b) => <g key={b.name}>{box(b, true)}</g>)}
      {phases.slice(0, count).map((b, i) => onSelect
        ? <g key={b.name} className="part line-in cursor-pointer" role="button" tabIndex={0} aria-label={`Objašnjenje: ${b.name}`} onClick={() => onSelect(i)} onKeyDown={onKey(() => onSelect(i))}>{box(b)}</g>
        : <g key={b.name}>{box(b)}</g>)}
      {links.filter((l) => l.from <= count).map((l) => <path key={l.d} d={l.d} fill="none" stroke={INK} strokeWidth="2" markerEnd="url(#arrow)" />)}
      {next && onAdd && (
        <g key={`next-${count}`} className="part cursor-pointer" role="button" tabIndex={0} aria-label={`Dodaj na šemu: ${next.name}`} onClick={onAdd} onKeyDown={onKey(onAdd)}>
          <rect x={next.x} y={next.y} width={next.w} height={next.h} fill="#fbe3db" stroke={color} strokeWidth="2.5" strokeDasharray="6 4" />
          <g className="plus-pulse" style={{ transformOrigin: `${next.x + next.w / 2}px ${next.y + next.h / 2}px` }}>
            <circle cx={next.x + next.w / 2} cy={next.y + next.h / 2} r="17" fill={INK} />
            <path d={`M${next.x + next.w / 2 - 8} ${next.y + next.h / 2}h16m-8 -8v16`} stroke="#fff" strokeWidth="3" />
          </g>
        </g>
      )}
      {children}
    </svg>
  );
}

interface BuilderProps extends Pick<BoardProps, 'phases' | 'given' | 'links' | 'height' | 'frame' | 'color'> {
  storageKey: string;
  requirements: Requirement[];
  /** Shown when every part is in place. */
  ready: string;
  renderRun: (close: () => void) => ReactNode;
}

/** Brief, then phases: each plus adds one part to the project, and at the end the finished system can be run. */
export default function ProjectBuilder({ storageKey, requirements, ready, renderRun, ...board }: BuilderProps) {
  const { phases } = board;
  const [count, setCount] = useState(0);
  const [asking, setAsking] = useState(false);
  const [wrong, setWrong] = useState<number | null>(null);
  const [info, setInfo] = useState<number | null>(null);
  const [running, setRunning] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const phase = phases[count];

  useEffect(() => {
    try {
      const n = Number(localStorage.getItem(storageKey));
      if (Number.isInteger(n) && n > 0 && n <= phases.length) { setCount(n); setInfo(n - 1); }
    } catch {
      // Storage is unavailable; the project simply starts from the beginning.
    }
  }, [storageKey, phases.length]);

  const move = (n: number) => {
    setCount(n);
    setAsking(false);
    setWrong(null);
    setInfo(n > 0 ? n - 1 : null);
    try { localStorage.setItem(storageKey, String(n)); } catch { /* Progress is kept for this visit only. */ }
  };
  const add = () => {
    if (!phase) return;
    if (!phase.options) return move(count + 1);
    setAsking(true);
    panel.current?.scrollIntoView({ block: 'nearest' });
  };
  const choose = (i: number) => (phase?.options?.[i].right ? move(count + 1) : setWrong(i));

  return (
    <div className="border-2 border-ink bg-paper">
      <ul className="grid gap-x-6 gap-y-1 border-b-2 border-ink p-4 sm:grid-cols-2 sm:px-6" aria-label="Šta sistem mora da ispuni">
        {requirements.map((r) => {
          const met = count >= r.from;
          return (
            <li key={r.text} className="flex items-start gap-2.5">
              <span aria-hidden="true" className={`mt-1 grid size-5 shrink-0 place-items-center border-2 text-sm leading-none font-extrabold ${met ? 'border-lymph bg-lymph text-white' : 'border-ink'}`}>{met && '✓'}</span>
              <span>{r.text}<span className="sr-only">{met ? ' (ispunjeno)' : ' (još nije ispunjeno)'}</span></span>
            </li>
          );
        })}
      </ul>
      {running ? <div className="p-4 sm:p-6">{renderRun(() => setRunning(false))}</div> : (
        <div className="grid gap-5 p-4 sm:p-6 md:grid-cols-2 md:gap-8">
          <div ref={panel} className="flex scroll-mt-4 flex-col">
            <div className="flex gap-1" aria-hidden="true">{phases.map((x, i) => <span key={x.name} className={`h-2 flex-1 transition-colors ${i < count ? 'bg-ink' : 'bg-rule'}`} />)}</div>
            <div aria-live="polite" className="flex-1">
              {info !== null && <p key={info} className="line-in mt-4 border-l-4 border-lymph pl-3"><strong>{phases[info].name}:</strong> {phases[info].added}</p>}
              {phase ? (
                <div key={count} className="mt-4">
                  <p className="text-muted">Faza {count + 1} od {phases.length}</p>
                  <h3 className="text-2xl">{phase.title}</h3>
                  <p className="mt-1">{phase.task}</p>
                  {asking && phase.options ? (
                    <div className="mt-3 space-y-2">
                      {phase.options.map((o, i) => (
                        <div key={o.text}>
                          <button onClick={() => choose(i)} className={`w-full border-2 px-3 py-2 text-left font-bold ${wrong === i ? 'border-artery' : 'border-ink hover:bg-page'}`}>{o.text}</button>
                          {wrong === i && <p className="line-in mt-1 mb-3"><strong className="text-artery">Ne odgovara.</strong> {o.why}</p>}
                        </div>
                      ))}
                    </div>
                  ) : <button className="btn mt-4" onClick={add}>+ {phase.add}</button>}
                </div>
              ) : (
                <div className="mt-4">
                  <h3 className="text-2xl">Sistem je spreman</h3>
                  <p className="mt-1">{ready}</p>
                  <button className="btn mt-4" onClick={() => setRunning(true)}>Pusti sistem</button>
                </div>
              )}
            </div>
            {count > 0 && (
              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-1">
                <button className="py-1 text-vein underline" onClick={() => move(count - 1)}>Vrati prethodnu fazu</button>
                <button className="py-1 text-vein underline" onClick={() => move(0)}>Počni ispočetka</button>
              </div>
            )}
          </div>
          <Board {...board} count={count} label={`Šema projekta, dodato ${count} od ${phases.length} delova`} onAdd={phase && add} onSelect={setInfo} />
        </div>
      )}
    </div>
  );
}
