import { useEffect, useState, type ReactNode } from 'react';
import { formatNumber } from '../shared';

const STORAGE_KEY = 'ai-anatomy:project:infrastructure';
const ACCENT = '#d9694a';
const QUESTIONS = 10;
type Mark = 0 | 1 | 2; // not checked, correct, wrong
interface Saved { done: number[]; speed: [string, string]; marks: [Mark[], Mark[]] }
const empty: Saved = { done: [], speed: ['', ''], marks: [Array(QUESTIONS).fill(0), Array(QUESTIONS).fill(0)] };

function load(): Saved {
  try {
    const v = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
    return v && Array.isArray(v.done) && v.speed?.length === 2 && v.marks?.length === 2 ? v : empty;
  } catch {
    return empty;
  }
}

function Command({ children }: { children: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(children);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard access was refused; the command can still be selected by hand.
    }
  };
  return (
    <div className="flex items-start justify-between gap-3">
      <code className="min-w-0 break-words"><span className="text-[#8fd0ae]">$ </span>{children}</code>
      <button onClick={copy} className="shrink-0 border border-white/50 px-2 py-0.5 font-sans text-base">{copied ? 'Kopirano' : 'Kopiraj'}</button>
    </div>
  );
}

function Terminal({ children }: { children: ReactNode }) {
  return (
    <div className="border-2 border-ink bg-ink text-white">
      <p aria-hidden="true" className="flex gap-1.5 border-b border-white/25 px-3 py-2">{['#b32a35', '#d9a520', '#27704f'].map((c) => <span key={c} className="size-3 rounded-full" style={{ background: c }} />)}</p>
      <div className="space-y-3 p-4 font-mono text-sm leading-relaxed">{children}</div>
    </div>
  );
}

const Out = ({ delay, children, strong = false }: { delay: number; children: ReactNode; strong?: boolean }) => (
  <p className={`line-in ${strong ? 'bg-[#f2b8a5] px-2 text-ink' : 'text-white/80'}`} style={{ animationDelay: `${delay}ms` }}>{children}</p>
);

function Flow({ items }: { items: [string, string][] }) {
  return (
    <ol className="mb-5 grid gap-6 sm:grid-cols-3">
      {items.map(([title, text], i) => (
        <li key={title} className="line-in relative border-2 border-ink p-3" style={{ animationDelay: `${i * 350}ms` }}>
          <strong>{title}</strong><span className="block text-base">{text}</span>
          {i < items.length - 1 && <span aria-hidden="true" className="absolute -bottom-6 left-1/2 h-6 border-l-2 border-ink sm:top-1/2 sm:bottom-auto sm:left-full sm:h-0 sm:w-6 sm:border-t-2 sm:border-l-0" />}
        </li>
      ))}
    </ol>
  );
}

function Size({ name, bytes, estimate, actual }: { name: string; bytes: string; estimate: number; actual: number }) {
  const bar = (label: string, gb: number, color: string) => (
    <div className="grid grid-cols-[5rem_1fr_4rem] items-center gap-2 text-base"><span>{label}</span><span aria-hidden="true" className="h-6 bg-page"><span className="grow-x block h-full" style={{ width: `${(gb / 3.6) * 100}%`, background: color }} /></span><strong>{formatNumber(gb, 1)} GB</strong></div>
  );
  return (
    <div className="border-2 border-rule p-4">
      <p className="text-xl font-bold">{name}</p>
      <p className="my-3 flex flex-wrap items-center gap-2 text-center leading-tight">
        <span className="bg-page px-3 py-1.5"><strong className="block">3,2 mlrd</strong>brojeva</span>×<span className="bg-page px-3 py-1.5"><strong className="block">{bytes}</strong>bajta</span>=<span className="bg-ink px-3 py-1.5 text-white"><strong className="block">{formatNumber(estimate, 1)} GB</strong>procena</span>
      </p>
      <div className="space-y-1.5">{bar('Procena', estimate, '#b7c6ce')}{bar('Fajl', actual, ACCENT)}</div>
    </div>
  );
}

const versions = ['4 bita', '8 bita'];
const titles = ['Pokreni model', 'Proceni memoriju', 'Izmeri brzinu', 'Uporedi odgovore', 'Napiši preporuku'];

export default function LocalModelProject() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<Saved>(empty);
  useEffect(() => setData(load()), []);
  const update = (next: Partial<Saved>) => {
    const v = { ...data, ...next };
    setData(v);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(v));
    } catch {
      // Storage is unavailable; the project still works during this visit.
    }
  };
  const speed = data.speed.map((s) => Number(s.replace(',', '.')) || 0);
  const checked = data.marks.map((m) => m.filter(Boolean).length);
  const correct = data.marks.map((m) => m.filter((x) => x === 1).length);
  const complete = speed.every((s) => s > 0) && checked.every((c) => c === QUESTIONS);
  // Prefer the smaller version unless the larger one answers at least two more questions correctly.
  const pick = correct[1] - correct[0] >= 2 ? 1 : 0;
  const isDone = data.done.includes(step);

  const views: ReactNode[] = [
    <>
      <Flow items={[['1. Instaliraj', 'Ollama sa ollama.com'], ['2. Preuzmi', 'model od 2,0 GB'], ['3. Pitaj', 'model radi na tvom računaru']]} />
      <Terminal>
        <Command>ollama run llama3.2:3b</Command>
        <Out delay={500}>pulling manifest</Out><Out delay={1000}>success</Out><Out delay={1600}>{'>>>'} Objasni u jednoj rečenici šta je GPU.</Out>
      </Terminal>
      <p className="mt-4">Kada dobiješ odgovor, isključi internet i pitaj ponovo. Model i dalje radi, jer se računa kod tebe.</p>
    </>,
    <>
      <div className="grid gap-4 md:grid-cols-2"><Size name="4 bita" bytes="0,5" estimate={1.6} actual={2.0} /><Size name="8 bita" bytes="1" estimate={3.2} actual={3.4} /></div>
      <p className="my-4">Fajl je veći od procene jer neki delovi modela ostaju precizniji. Dok model radi, treba mu još prostora za razgovor:</p>
      <Terminal><Command>ollama ps</Command><Out delay={500}>NAME, <mark className="bg-[#f2b8a5] px-1">SIZE</mark>, PROCESSOR, UNTIL</Out></Terminal>
      <p className="mt-4">Kolona SIZE pokazuje stvarno zauzeće, a PROCESSOR da li računa kartica ili procesor.</p>
    </>,
    <>
      <Terminal>
        <Command>ollama run llama3.2:3b-instruct-q4_K_M --verbose "Objasni šta je GPU."</Command>
        <Command>ollama run llama3.2:3b-instruct-q8_0 --verbose "Objasni šta je GPU."</Command>
        <Out delay={400}>total duration: ...</Out><Out delay={700}>eval count: ...</Out><Out delay={1000} strong>eval rate: ovaj broj upiši ispod</Out>
      </Terminal>
      <div className="mt-5 space-y-4">
        {versions.map((v, i) => (
          <div key={v} className="grid grid-cols-[8.5rem_1fr] items-end gap-4">
            <label className="text-base font-bold">{v}, tokena/s
              <input inputMode="decimal" value={data.speed[i]} onChange={(e) => update({ speed: data.speed.map((s, k) => (k === i ? e.target.value : s)) as [string, string] })} placeholder="npr. 45" className="mt-1 block w-full border-2 border-ink bg-paper px-3 py-2 font-normal placeholder:text-muted" />
            </label>
            <span aria-hidden="true" className="h-11 bg-page"><span className="block h-full transition-all duration-500" style={{ width: `${speed[i] ? (speed[i] / Math.max(...speed)) * 100 : 0}%`, background: i ? '#1f5792' : ACCENT }} /></span>
          </div>
        ))}
      </div>
    </>,
    <>
      <p>Postavi istih 10 svojih pitanja obema verzijama. Klikni jednom za tačan odgovor, dvaput za pogrešan.</p>
      <div className="mt-5 space-y-5">
        {versions.map((v, i) => (
          <div key={v}>
            <p className="flex justify-between"><strong>{v}</strong><span>tačno {correct[i]} od {checked[i]}</span></p>
            <div className="mt-2 grid grid-cols-5 gap-2 sm:grid-cols-10">
              {data.marks[i].map((m, q) => (
                <button key={q} aria-label={`${v}, pitanje ${q + 1}: ${['nije provereno', 'tačno', 'pogrešno'][m]}`} onClick={() => update({ marks: data.marks.map((row, a) => (a === i ? row.map((x, b) => (b === q ? (((x + 1) % 3) as Mark) : x)) : row)) as [Mark[], Mark[]] })}
                  className={`grid h-12 place-items-center border-2 font-bold ${m === 1 ? 'border-lymph bg-lymph text-white' : m === 2 ? 'border-artery bg-artery text-white' : 'border-rule'}`}>
                  <span className="leading-none">{q + 1}<span aria-hidden="true" className="block text-base">{['', '✓', '✗'][m]}</span></span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </>,
    complete ? (
      <div className="border-2 border-ink">
        <p className="bg-ink px-5 py-3 text-2xl font-extrabold text-white">Biram verziju od {pick ? '8 bita' : '4 bita'}</p>
        <dl className="grid grid-cols-2 gap-px bg-rule">
          {versions.map((v, i) => (
            <div key={v} className={`p-4 ${i === pick ? 'bg-[#fbe3db]' : 'bg-paper'}`}>
              <dt className="font-bold">{v}</dt>
              <dd className="mt-1 text-3xl font-extrabold">{correct[i]}/10</dd><dd className="text-base">tačnih odgovora</dd>
              <dd className="mt-2 text-3xl font-extrabold">{formatNumber(speed[i], 0)}</dd><dd className="text-base">tokena u sekundi</dd>
              <dd className="mt-2 text-3xl font-extrabold">{i ? '3,4' : '2,0'} GB</dd><dd className="text-base">fajl modela</dd>
            </div>
          ))}
        </dl>
        <p className="p-5">{pick ? 'Veća verzija tačno odgovara na bar dva pitanja više, pa opravdava dodatnu memoriju.' : 'Razlika u tačnosti je mala, pa manja verzija štedi memoriju.'} Uzorak od 10 pitanja je mali. Pre stvarne odluke proveri bar 50.</p>
      </div>
    ) : (
      <div className="border-2 border-dashed border-ink p-6">
        <p className="text-xl font-bold">Preporuka nastaje iz tvojih merenja</p>
        <ul className="mt-3 space-y-2">
          <li>{speed.every((s) => s > 0) ? '✓' : '○'} Brzina za obe verzije <button className="ml-1 text-vein underline" onClick={() => setStep(2)}>Otvori korak 3</button></li>
          <li>{checked.every((c) => c === QUESTIONS) ? '✓' : '○'} Ocene za svih 10 pitanja <button className="ml-1 text-vein underline" onClick={() => setStep(3)}>Otvori korak 4</button></li>
        </ul>
      </div>
    ),
  ];

  return (
    <div className="border-2 border-ink bg-paper">
      <ol className="grid grid-cols-5 border-b-2 border-ink">
        {titles.map((t, i) => (
          <li key={t} className={i ? 'border-l-2 border-ink' : ''}>
            <button onClick={() => setStep(i)} aria-current={i === step ? 'step' : undefined} aria-label={`Korak ${i + 1}: ${t}${data.done.includes(i) ? ', urađeno' : ''}`}
              className={`h-full min-h-14 w-full px-1 py-2 leading-tight font-bold sm:px-3 ${i === step ? 'bg-ink text-white' : data.done.includes(i) ? 'bg-[#cfe9dc]' : ''}`}>
              <span className="block text-xl">{data.done.includes(i) ? '✓' : i + 1}</span><span className="hidden text-base sm:block">{t}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="p-4 sm:p-6">
        <h3 className="mb-4 text-2xl">{step + 1}. {titles[step]}</h3>
        <div key={step}>{views[step]}</div>
        <div className="mt-6 flex flex-wrap gap-2">
          <button className="btn" onClick={() => { update({ done: isDone ? data.done.filter((d) => d !== step) : [...data.done, step] }); if (!isDone && step < titles.length - 1) setStep(step + 1); }}>
            {isDone ? 'Poništi „urađeno“' : step < titles.length - 1 ? 'Urađeno, sledeći korak' : 'Završi projekat'}
          </button>
          {step > 0 && <button className="btn quiet" onClick={() => setStep(step - 1)}>Nazad</button>}
        </div>
        <p aria-live="polite" className="mt-3 text-base text-muted">Urađeno: {data.done.length} od {titles.length}. Rezultati se čuvaju samo u ovom pregledaču.</p>
      </div>
    </div>
  );
}
