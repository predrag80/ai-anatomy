import { useEffect, useRef, useState } from 'react';
import type { ProjectSpec } from '../../data/project-schema';
import { ChapterBar } from '../walkthrough/Walkthrough';
import Diagram from './Diagram';
import { previews } from './previews';

type Tab = 'app' | 'diagram' | 'code' | 'tests';
/** idle → working → review → (fixing → fixed) */
type Stage = 'idle' | 'working' | 'review' | 'fixing' | 'fixed';

const Bubble = ({ who, me, children }: { who: string; me?: boolean; children: React.ReactNode }) => (
  <div className={`line-in border-2 border-ink p-3 ${me ? 'bg-ink text-white' : 'bg-white'}`}><p className={`text-base font-bold ${me ? 'text-white/80' : 'text-muted'}`}>{who}</p><div className="leading-snug">{children}</div></div>
);

/** Plays a project spec: the engineer asks, the AI works, the engineer checks and sends problems back. */
export default function ProjectSimulator({ spec, storageKey }: { spec: ProjectSpec; storageKey: string }) {
  const steps = spec.phases.flatMap((p, pi) => p.steps.map((s, si) => ({ ...s, pi, si })));
  const total = steps.length;
  const hasCode = steps.some((x) => x.code);
  const [at, setAt] = useState(0);
  const [stage, setStage] = useState<Stage>('idle');
  const [tick, setTick] = useState(0);
  const [tab, setTab] = useState<Tab>('app');
  const [answer, setAnswer] = useState<number | null>(null);
  const top = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const s = steps[Math.min(at, total - 1)];
  const finished = at >= total;

  useEffect(() => {
    try {
      const n = Number(localStorage.getItem(storageKey));
      if (Number.isInteger(n) && n > 0 && n <= total) setAt(n);
    } catch { /* Storage is unavailable; start from the first step. */ }
  }, [storageKey, total]);

  // The AI at work: one line of its plan at a time, while the workspace shows what is changing.
  const busy = stage === 'working' || stage === 'fixing';
  const last = stage === 'fixing' ? 3 : s.work.length + 1;
  useEffect(() => {
    if (!busy) return;
    if (tick >= last) {
      setStage(stage === 'fixing' ? 'fixed' : 'review');
      setTab(stage === 'fixing' ? (s.issue?.tests ? 'tests' : 'app') : s.tests ? 'tests' : s.features.length || !s.code ? 'app' : 'code');
      return;
    }
    if (tick === last - 1 && stage === 'working' && s.adds.length) setTab('diagram');
    const id = setTimeout(() => setTick(tick + 1), tick === last - 1 ? 1500 : 850);
    return () => clearTimeout(id);
  }, [busy, tick, last, stage, s]);

  const go = (n: number) => {
    setAt(n); setStage('idle'); setTick(0); setAnswer(null); setTab(n === 0 && hasCode ? 'code' : 'app');
    try { localStorage.setItem(storageKey, String(n)); } catch { /* Progress is kept for this visit only. */ }
    requestAnimationFrame(() => {
      if ((top.current?.getBoundingClientRect().top ?? 0) < 0) top.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
      heading.current?.focus({ preventScroll: true });
    });
  };
  const work = (next: 'working' | 'fixing') => { setStage(next); setTick(0); setTab(hasCode ? 'code' : next === 'working' && s.adds.length ? 'diagram' : 'app'); };

  const reached = stage === 'review' || stage === 'fixing' || stage === 'fixed' || finished;
  const upTo = steps.slice(0, reached ? at + 1 : at);
  const features = upTo.flatMap((x) => x.features);
  const showNewParts = reached || (stage === 'working' && tick >= last - 1);
  const built = steps.slice(0, showNewParts ? at + 1 : at).flatMap((x) => x.adds);
  const bug = !finished && s.bug && (stage === 'review' || stage === 'fixing') ? s.bug : undefined;
  const App = previews[spec.preview.kind];
  const inFix = stage === 'fixing' || stage === 'fixed';
  const code = finished || stage === 'idle' ? undefined : inFix && s.issue?.code ? s.issue.code : s.code;
  const lines = code?.lines.trimEnd().split('\n') ?? [];
  const visible = busy ? Math.ceil((lines.length * Math.min(tick + 1, last - 1)) / Math.max(1, last - 1)) : lines.length;
  const files = [...new Set(upTo.flatMap((x) => [x.code?.path, x.issue?.code?.path]).filter((x): x is string => !!x))];
  const tests = finished || !reached ? undefined : inFix && s.issue?.tests && stage === 'fixed' ? s.issue.tests : s.tests;
  const solved = stage === 'fixed' || (stage === 'review' && !s.issue && (!s.check.options || (answer !== null && !!s.check.options[answer].right)));
  const tabs: [Tab, string][] = [['app', 'Aplikacija'], ['diagram', 'Šema'], ...(hasCode ? [['code', 'Kod'] as [Tab, string]] : []), ...(tests ? [['tests', 'Testovi'] as [Tab, string]] : [])];

  const workspace = (
    <div className="border-2 border-ink bg-white">
      <div role="tablist" aria-label="Radni prostor" className="flex border-b-2 border-ink">
        {tabs.map(([id, name]) => <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`min-h-11 flex-1 px-1 font-bold ${tab === id ? 'bg-ink text-white' : 'hover:bg-page'}`}>{name}</button>)}
      </div>
      <div className="min-h-80 p-3 sm:p-4">
        <div hidden={tab !== 'app'}><App features={features} bug={bug} fixed={!bug && features.length > 0} step={at} done={finished} /></div>
        {tab === 'diagram' && <Diagram spec={spec} built={built} fresh={showNewParts && !finished ? s.adds : []} flow={reached && !finished ? s.flow : []} color={spec.color} />}
        {tab === 'code' && (
          <div>
            {code ? <>
              <p className="font-mono text-sm font-bold">{code.path}</p>
              <pre className="mt-2 min-h-56 overflow-x-auto bg-ink py-3 font-mono text-sm leading-relaxed text-white">{lines.slice(0, visible).map((l, i) => <span key={`${stage === 'fixing' || stage === 'fixed'}-${i}`} className={`line-in block w-max min-w-full px-3 ${l.startsWith('+') ? 'bg-[#1f5a41]' : l.startsWith('-') ? 'bg-[#7d2430]' : ''}`}>{l || ' '}</span>)}</pre>
            </> : <p className="grid min-h-56 place-items-center text-center text-muted">{files.length ? 'Pošalji zahtev da vidiš izmenu.' : 'Projekat je prazan.'}</p>}
            {files.length > 0 && <p className="mt-3 text-base text-muted">Fajlovi u projektu: <span className="font-mono text-sm">{files.join(', ')}</span></p>}
          </div>
        )}
        {tab === 'tests' && tests && <ul className="space-y-2">{tests.map((t, i) => <li key={`${stage}-${t.name}`} className={`line-in flex items-center gap-3 border-2 p-2.5 ${t.ok ? 'border-lymph' : 'border-artery'}`} style={{ animationDelay: `${i * 220}ms` }}><span className={`grid size-7 shrink-0 place-items-center font-extrabold text-white ${t.ok ? 'bg-lymph' : 'bg-artery'}`}>{t.ok ? '✓' : '×'}</span><span>{t.name}<span className="sr-only">{t.ok ? ' (prolazi)' : ' (pada)'}</span></span></li>)}</ul>}
      </div>
    </div>
  );

  return (
    <div ref={top} className="scroll-mt-2 border-2 border-ink bg-paper">
      <ChapterBar chapters={spec.phases.map((p) => ({ name: p.name, steps: p.steps.length }))} at={at} color={spec.color} partWord="Faza" onSelect={go} />
      <div className="px-4 pb-5 sm:px-6 sm:pb-6">
        {finished ? <h2 ref={heading} tabIndex={-1} className="text-3xl outline-none">Projekat je završen</h2> : <>
          <p className="text-muted"><span className="sm:hidden">Faza {s.pi + 1}: {spec.phases[s.pi].name}. </span>Korak {s.si + 1} od {spec.phases[s.pi].steps.length}</p>
          <h2 ref={heading} tabIndex={-1} className="mt-0.5 text-3xl outline-none">{s.title}</h2>
        </>}
        <p className="mt-2 max-w-3xl text-xl leading-snug">{finished ? spec.finish : s.text}</p>
        <div className="mt-5 grid gap-5 lg:grid-cols-2 lg:gap-x-7">
          {!finished && (
            <div className="space-y-3 lg:col-start-1">
              <Bubble key={`p${at}`} who="Ti tražiš od AI-ja" me>{s.prompt}</Bubble>
              {stage === 'idle' && <button className="btn act-pulse" onClick={() => work('working')}>Pošalji AI-ju</button>}
              {stage !== 'idle' && (
                <div className="border-2 border-ink bg-white p-3" aria-live="polite">
                  <p className="text-base font-bold text-muted">{stage === 'working' ? 'AI radi' : 'AI je uradio'}</p>
                  <ul className="mt-1 space-y-1">{s.work.map((w, i) => { const done = stage !== 'working' || tick > i; const now = stage === 'working' && tick === i; return <li key={w} className={`flex gap-2 leading-snug transition-opacity ${done || now ? '' : 'opacity-25'}`}><span aria-hidden="true" className={`w-5 shrink-0 font-extrabold ${done ? 'text-lymph' : now ? 'core-busy' : ''}`}>{done ? '✓' : '•'}</span>{w}</li>; })}</ul>
                  {stage !== 'working' && <p className="line-in mt-2 border-t border-rule pt-2 leading-snug">{s.result}</p>}
                </div>
              )}
            </div>
          )}
          <div className={finished ? 'lg:col-span-2 lg:max-w-xl' : 'lg:col-start-2 lg:row-span-2 lg:row-start-1'}>{workspace}</div>
          {!finished && reached && (
            <div className="space-y-3 lg:col-start-1" aria-live="polite">
              <div className="border-l-4 pl-3" style={{ borderColor: spec.color }}><p className="font-bold">Tvoja provera</p><p className="leading-snug">{s.check.task}</p></div>
              {s.check.options && <div className="space-y-2">{s.check.options.map((o, i) => <div key={o.text}><button onClick={() => setAnswer(i)} className={`w-full border-2 px-3 py-2 text-left font-bold ${answer === i ? (o.right ? 'border-lymph bg-lymph text-white' : 'border-artery') : 'border-ink bg-white hover:bg-page'}`}>{o.text}</button>{answer === i && <p className="line-in mt-1">{o.why}</p>}</div>)}</div>}
              {s.issue && <>
                <p className="line-in"><strong className="text-artery">Nađen problem.</strong> {s.issue.symptom}</p>
                {stage === 'review' ? <button className="btn act-pulse" onClick={() => work('fixing')}>Vrati grešku AI-ju</button> : <>
                  <Bubble who="Ti prijavljuješ grešku" me>{s.issue.prompt}</Bubble>
                  {stage === 'fixing' ? <p className="core-busy font-bold">AI popravlja...</p> : <Bubble who="AI je popravio">{s.issue.fix}</Bubble>}
                  {stage === 'fixed' && <p className="line-in font-bold text-lymph">Proveri ponovo: sada radi kako treba.</p>}
                </>}
              </>}
              {solved && (
                <div className="line-in space-y-3 border-t border-rule pt-3">
                  <dl className="grid gap-3 sm:grid-cols-2"><div><dt className="font-bold">Šta radi AI</dt><dd className="leading-snug">{s.roles.ai}</dd></div><div><dt className="font-bold">Šta radi inženjer</dt><dd className="leading-snug">{s.roles.human}</dd></div>{s.crew?.map((c) => <div key={c.who}><dt className="font-bold">{c.who}</dt><dd className="leading-snug">{c.does}</dd></div>)}</dl>
                  {[...(s.word ? [s.word] : []), ...(s.words ?? [])].map((w) => <p key={w.name} className="border-l-4 pl-3" style={{ borderColor: spec.color }}><strong>{w.name}</strong>{w.en && <span className="nomen"> {w.en}</span>}: {w.meaning}</p>)}
                  {s.engineer && <details className="border-y border-rule py-2.5"><summary className="font-bold">Zašto baš tako</summary><p className="mt-2">{s.engineer}</p></details>}
                </div>
              )}
            </div>
          )}
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <button className="btn quiet" disabled={at === 0} onClick={() => go(at - 1)}>Nazad</button>
          {finished ? <button className="btn quiet" onClick={() => go(0)}>Kreni ispočetka</button>
            : <button className={`btn ${solved ? '' : 'quiet'}`} onClick={() => go(at + 1)}>{solved ? (at === total - 1 ? 'Završi projekat' : 'Sledeći korak') : 'Preskoči'}</button>}
        </div>
      </div>
    </div>
  );
}
