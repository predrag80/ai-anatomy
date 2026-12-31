import { useEffect, useState } from 'react';
import type { Project } from '../data/projects';

const STORAGE_KEY = 'ai-anatomy:projects';

function progressOf(p: Project): number {
  try {
    const raw = localStorage.getItem(p.storageKey);
    const n = p.progress === 'number' ? Number(raw) : (JSON.parse(raw ?? 'null')?.done?.length ?? 0);
    return Number.isInteger(n) ? Math.max(0, Math.min(p.steps, n)) : 0;
  } catch {
    return 0;
  }
}

/** The reader's projects. "Add" opens the list of examples; choosing one opens its first step. */
export default function ProjectList({ projects }: { projects: Project[] }) {
  const [mine, setMine] = useState<string[]>([]);
  const [progress, setProgress] = useState<Record<string, number>>({});
  const [choosing, setChoosing] = useState(false);

  useEffect(() => {
    const read = () => {
      const p = Object.fromEntries(projects.map((x) => [x.id, progressOf(x)]));
      let saved: unknown = [];
      try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]'); } catch { /* Start with an empty list. */ }
      const ids = Array.isArray(saved) ? saved : [];
      setProgress(p);
      setMine(projects.map((x) => x.id).filter((id) => ids.includes(id) || p[id] > 0));
    };
    read();
    window.addEventListener('pageshow', read);
    return () => window.removeEventListener('pageshow', read);
  }, [projects]);

  const add = (id: string) => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify([...new Set([...mine, id])])); } catch { /* The project still opens. */ }
  };
  const added = projects.filter((p) => mine.includes(p.id));
  const rest = projects.filter((p) => !mine.includes(p.id));

  return (
    <div>
      <ul className="grid gap-4 md:grid-cols-2">
        {added.map((p) => {
          const n = progress[p.id] ?? 0;
          return (
            <li key={p.id} className="flex flex-col border-2 border-ink bg-paper p-5">
              <h2 className="text-2xl">{p.title}</h2>
              <p className="mt-2 flex-1">{p.summary}</p>
              <span className="mt-4 block h-3 bg-rule" aria-hidden="true"><span className="block h-full" style={{ width: `${(n / p.steps) * 100}%`, background: p.color }} /></span>
              <p className="mt-1 text-base text-muted">{n === p.steps ? 'Završeno' : `Urađeno ${n} od ${p.steps}`}</p>
              <a className="btn mt-4 self-start" href={`/projects/${p.id}/`}>{n === 0 ? 'Počni' : n === p.steps ? 'Otvori' : 'Nastavi'}</a>
            </li>
          );
        })}
        {!choosing && rest.length > 0 && (
          <li>
            <button onClick={() => setChoosing(true)} className="act-pulse flex h-full min-h-56 w-full flex-col items-center justify-center gap-3 border-2 border-dashed border-ink bg-paper p-5">
              <svg viewBox="0 0 60 60" className="size-16" aria-hidden="true"><circle cx="30" cy="30" r="30" fill="#152a38" /><path d="M16 30H44M30 16V44" stroke="#fff" strokeWidth="5" /></svg>
              <span className="text-2xl font-extrabold">Dodaj projekat</span>
            </button>
          </li>
        )}
      </ul>
      {choosing && (
        <section className="line-in mt-8">
          <div className="flex flex-wrap items-baseline justify-between gap-3"><h2 className="text-3xl">Izaberi primer</h2><button className="py-1 text-vein underline" onClick={() => setChoosing(false)}>Odustani</button></div>
          <ul className="mt-4 border-t-2 border-ink">
            {rest.map((p) => (
              <li key={p.id} className="border-b border-ink">
                <a href={`/projects/${p.id}/`} onClick={() => add(p.id)} className="grid grid-cols-[1fr_auto] items-center gap-4 bg-paper py-4 pr-4 pl-5 text-ink no-underline hover:bg-white" style={{ boxShadow: `inset 8px 0 0 ${p.color}` }}>
                  <span><strong className="block text-xl leading-tight">{p.title}</strong><span className="mt-1 block">{p.summary}</span><span className="mt-1 block text-base text-muted">{p.learn}. Koraka: {p.steps}</span></span>
                  <span aria-hidden="true" className="grid size-11 place-items-center rounded-full bg-ink text-3xl leading-none text-white">+</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
