import { useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react';

export interface Step {
  title: string;
  /** Two or three short sentences below the visual. */
  text: ReactNode;
  scene: ComponentType;
  /** A term introduced in this step. */
  word?: { name: string; en?: string; meaning: string };
  /** Optional depth for readers who want the technical side. */
  engineer?: ReactNode;
  /** Projects only: the part this step adds to the product. */
  adds?: string;
}
export interface Chapter { name: string; steps: Step[] }

/** Progress through the chapters. Each segment jumps to the first step of its chapter. */
export function ChapterBar({ chapters, at, color, partWord, onSelect }: { chapters: { name: string; steps: number }[]; at: number; color: string; partWord: string; onSelect: (step: number) => void }) {
  let first = 0;
  return (
    <nav aria-label="Delovi" className="flex gap-1 p-4 pb-0 sm:px-6">
      {chapters.map((c, i) => {
        const start = first;
        first += c.steps;
        const done = Math.max(0, Math.min(1, (at - start + 1) / c.steps));
        const current = at >= start && at < start + c.steps;
        return (
          <button key={c.name} onClick={() => onSelect(start)} aria-label={`${partWord} ${i + 1}: ${c.name}`} aria-current={current ? 'step' : undefined} className="min-w-0 flex-1 pt-2 pb-3 text-left">
            <span className="block h-2 bg-rule"><span className="block h-full transition-all duration-300" style={{ width: `${done * 100}%`, background: color }} /></span>
            <span className={`mt-1 hidden text-base leading-tight sm:block ${current ? 'font-bold' : 'text-muted'}`}>{c.name}</span>
          </button>
        );
      })}
    </nav>
  );
}

/** One idea per screen: title, visual, short explanation, next. Progress is kept in this browser. */
export default function Walkthrough({ chapters, storageKey, color, finish, partWord = 'Deo' }: { chapters: Chapter[]; storageKey: string; color: string; finish: ReactNode; partWord?: string }) {
  const steps = chapters.flatMap((c, ci) => c.steps.map((s, si) => ({ ...s, ci, si })));
  const total = steps.length;
  const [at, setAt] = useState(0); // equals total on the finish screen
  const top = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    try {
      const n = Number(localStorage.getItem(storageKey));
      if (Number.isInteger(n) && n > 0 && n <= total) setAt(n);
    } catch { /* Storage is unavailable; start from the first step. */ }
  }, [storageKey, total]);

  const go = (n: number) => {
    setAt(n);
    try { localStorage.setItem(storageKey, String(n)); } catch { /* Progress is kept for this visit only. */ }
    requestAnimationFrame(() => {
      if ((top.current?.getBoundingClientRect().top ?? 0) < 0) top.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
      heading.current?.focus({ preventScroll: true });
    });
  };

  const s = steps[at];
  const Scene = s?.scene;
  const nextChapter = s && steps[at + 1] && steps[at + 1].ci !== s.ci ? chapters[s.ci + 1].name : null;
  const built = steps.slice(0, at).flatMap((x) => x.adds ?? []);
  const isProject = steps.some((x) => x.adds);
  return (
    <div ref={top} className="scroll-mt-2 border-2 border-ink bg-paper">
      <ChapterBar chapters={chapters.map((c) => ({ name: c.name, steps: c.steps.length }))} at={at} color={color} partWord={partWord} onSelect={go} />
      {isProject && (
        <div className="mx-4 mb-4 border-y border-rule py-2.5 sm:mx-6">
          <p className="text-base font-bold">{built.length ? 'Do sada u projektu' : 'Projekat je otvoren i još je prazan.'}</p>
          {built.length > 0 && <ul className="mt-1.5 flex flex-wrap gap-1.5">{built.length > 3 && <li className="px-1 py-0.5 text-base text-muted sm:hidden">još {built.length - 3} i</li>}{built.map((b, i) => <li key={b} className={`border-2 border-ink px-2 py-0.5 text-base leading-tight ${i < built.length - 3 ? 'max-sm:hidden' : ''} ${i === built.length - 1 ? 'line-in bg-[#fbe3db] font-bold' : 'bg-white'}`}>{b}</li>)}</ul>}
        </div>
      )}
      {s && Scene ? (
        <div className="px-4 pb-5 sm:px-6 sm:pb-6">
          <p className="text-muted"><span className="sm:hidden">{partWord} {s.ci + 1}: {chapters[s.ci].name}. </span>Korak {s.si + 1} od {chapters[s.ci].steps.length}</p>
          <h3 ref={heading} tabIndex={-1} className="mt-0.5 text-3xl outline-none">{s.title}</h3>
          <div key={at} className="mt-4 grid min-h-[24rem] content-center border border-rule bg-page/60 px-3 py-5 sm:px-6"><Scene /></div>
          <div className="mt-4 max-w-2xl text-xl leading-snug">{s.text}</div>
          {s.word && <p className="mt-4 max-w-2xl border-l-4 pl-3" style={{ borderColor: color }}><strong>{s.word.name}</strong>{s.word.en && <span className="nomen"> {s.word.en}</span>}: {s.word.meaning}</p>}
          {s.engineer && <details key={`e${at}`} className="mt-4 max-w-2xl border-y border-rule py-3"><summary className="font-bold">Kako to vidi inženjer</summary><div className="mt-2 space-y-2">{s.engineer}</div></details>}
          <div className="mt-6 flex items-center justify-between gap-3">
            <button className="btn quiet" disabled={at === 0} onClick={() => go(at - 1)}>Nazad</button>
            <button className="btn" onClick={() => go(at + 1)}>{s.adds ? `+ Dodaj: ${s.adds}` : at === total - 1 ? 'Završi' : nextChapter ? `Dalje: ${nextChapter}` : 'Dalje'}</button>
          </div>
        </div>
      ) : (
        <div className="px-4 pb-5 sm:px-6 sm:pb-6">
          <h3 ref={heading} tabIndex={-1} className="text-3xl outline-none">To je sve</h3>
          <div className="mt-3">{finish}</div>
          <div className="mt-6 flex flex-wrap gap-3"><button className="btn quiet" onClick={() => go(total - 1)}>Nazad</button><button className="btn quiet" onClick={() => go(0)}>Kreni ispočetka</button></div>
        </div>
      )}
    </div>
  );
}
