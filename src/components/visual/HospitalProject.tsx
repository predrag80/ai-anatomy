import { useState } from 'react';
import { usePlayer, PlayButton, StepDots } from './player';
import ProjectBuilder, { Board, type Box, type Phase } from './ProjectBuilder';

const ACCENT = '#d9694a';

const given: Box[] = [
  { name: 'Izveštaji', detail: '2.000 dnevno', x: 16, y: 104, w: 146, h: 48 },
  { name: 'Lekar', detail: 'čita ujutru', x: 16, y: 318, w: 146, h: 48 },
];

const phases: Phase[] = [
  {
    name: 'Cilj', detail: 'gotovo do 7:00', x: 4, y: 6, w: 170, h: 48, title: 'Postavi merljiv cilj', add: 'Dodaj cilj',
    task: 'Projekat je otvoren, ali „kratki sažeci“ nije cilj koji može da se proveri. Prvo zapiši šta tačno mora da bude ispunjeno.',
    added: 'sažetak ima 4 reda, gotov je do 7 ujutru i nijedan broj ne sme da bude pogrešan.',
  },
  {
    name: 'Primeri za proveru', detail: '50 izveštaja', x: 186, y: 6, w: 170, h: 48, title: 'Pripremi primere za proveru', add: 'Dodaj primere',
    task: 'Pre izbora modela treba ti način da izmeriš koliko je dobar. Lekar piše sažetke za 50 starih izveštaja.',
    added: 'svaki model sada možeš da uporediš sa onim što je napisao lekar.',
  },
  {
    name: 'Server sa karticom', detail: '24 GB memorije', x: 16, y: 178, w: 328, h: 114, title: 'Odluči gde model radi', add: 'Dodaj mesto za model',
    task: 'Model mora negde da se izvršava. Seti se pravila o podacima o pacijentima.',
    options: [
      { text: 'Spoljni API preko interneta', why: 'Izveštaji bi napustili mrežu bolnice, a to je zabranjeno.' },
      { text: 'Server sa grafičkom karticom u bolnici', right: true },
    ],
    added: 'podaci ostaju u mreži bolnice, ali bolnica sama održava server.',
  },
  {
    name: 'Model', detail: '8,4 od 24 GB', x: 28, y: 230, w: 146, h: 50, title: 'Izaberi verziju modela', add: 'Dodaj model',
    task: 'Model ima 14 milijardi brojeva, a kartica 24 GB. U računicu ulazi i 20% rezerve.',
    options: [
      { text: '16 bita po broju', why: 'Potrebno je 33,6 GB, pa model ne staje na karticu.' },
      { text: '4 bita po broju', right: true },
    ],
    added: 'sa 4 bita zauzima 8,4 GB. Na 50 primera proveravaš da li je i dalje dovoljno tačan.',
  },
  {
    name: 'Red čekanja', detail: 'od 22:00', x: 198, y: 104, w: 146, h: 48, title: 'Odredi kada se obrađuje', add: 'Dodaj red čekanja',
    task: 'Izveštaji stižu preko dana, a sažeci su potrebni tek ujutru. Treba im mesto gde čekaju.',
    added: 'izveštaji se čuvaju dok ne dođu na red, a kartica radi noću kada je slobodna.',
  },
  {
    name: 'Grupe', detail: '4 zajedno', x: 186, y: 230, w: 146, h: 50, title: 'Ubrzaj obradu', add: 'Dodaj način obrade',
    task: 'Jedan izveštaj traje 30 sekundi, a grupa od 4 izveštaja 36 sekundi. Ima ih 2.000, a noćna obrada sme da traje 9 sati.',
    options: [
      { text: 'Jedan po jedan', why: 'Trajalo bi skoro 17 sati, pa sažeci ne bi bili gotovi do jutra.' },
      { text: 'U grupama od 4', right: true },
    ],
    added: 'svih 2.000 izveštaja gotovo je za 5 sati, na istoj kartici.',
  },
  {
    name: 'Pregled', detail: 'izveštaj uz sažetak', x: 198, y: 318, w: 146, h: 48, title: 'Uključi lekara u proveru', add: 'Dodaj pregled',
    task: 'Model može da napiše pogrešan broj koji zvuči uverljivo. Neko mora da ga uhvati pre upotrebe.',
    added: 'lekar vidi izveštaj i sažetak jedan pored drugog, pa odobrava ili ispravlja.',
  },
  {
    name: 'Nadzor i rezervni plan', detail: 'dojava kada nešto stane', x: 16, y: 392, w: 328, h: 48, title: 'Pripremi se za kvar', add: 'Dodaj nadzor',
    task: 'Sve radi na jednom serveru. Ako stane u 2 noću, neko to mora da sazna pre jutra.',
    added: 'dežurni dobija poruku, a lekar do popravke čita originalne izveštaje.',
  },
];

const requirements = [
  { text: 'Podaci ne izlaze iz bolnice', from: 3 },
  { text: 'Sažeci su gotovi do 7 ujutru', from: 6 },
  { text: 'Lekar proverava svaki sažetak', from: 7 },
  { text: 'Kvar ne zaustavlja rad lekara', from: 8 },
];

const board = {
  phases,
  given,
  color: ACCENT,
  height: 454,
  frame: { y: 70, h: 380, name: 'Mreža bolnice' },
  links: [
    { d: 'M162 128H196', from: 5 },
    { d: 'M271 152V176', from: 5 },
    { d: 'M271 292V316', from: 7 },
    { d: 'M198 342H164', from: 7 },
  ],
};

const steps = [
  { title: 'Izveštaji ulaze u red', time: '14:00', on: ['Red čekanja'], text: 'Preko dana se izveštaji samo skupljaju. Kartica još ne radi.' },
  { title: 'Noću kreće obrada', time: '22:00', on: ['Grupe'], text: 'Server uzima po 4 izveštaja iz reda.' },
  { title: 'Model čita izveštaj', time: '22:01', on: ['Model'], text: 'Mehanizam pažnje povezuje delove teksta koji su važni za sažetak.' },
  { title: 'Model piše sažetak', time: '22:01', on: ['Model'], text: 'Sažetak nastaje token po token, na osnovu pročitanog izveštaja.' },
  { title: 'Lekar proverava', time: '07:00', on: ['Pregled', 'Lekar'], text: 'Model može da pogreši, a da tekst zvuči uverljivo. Pronađi grešku u sažetku.' },
  { title: 'Šta ako server stane?', time: '02:00', on: ['Nadzor i rezervni plan', 'Red čekanja'], text: 'Nadzor šalje poruku dežurnom, a neobrađeni izveštaji čekaju u redu.' },
];

const report: [string, boolean][] = [
  ['Pacijent, 64 godine, primljen zbog ', false], ['bola u grudima', true], ['. ', false], ['EKG uredan', true], ['. ', false], ['Troponin blago povišen', true],
  ['. Porodica obaveštena. Uvedena terapija: ', false], ['lek A, 25 mg dva puta dnevno', true], ['. Pacijent se oseća bolje. ', false], ['Kontrola za 7 dana', true], ['.', false],
];
const summary = ['Bol u grudima, EKG uredan', 'Troponin blago povišen', 'Lek A, 250 mg dva puta dnevno', 'Kontrola za 7 dana'];
const WRONG_LINE = 2;

/** Position of each document on the board for every step of the run. */
function place(step: number, i: number): [number, number] {
  if (step === 1) return i < 4 ? [272 + (i % 2) * 22, 233 + Math.floor(i / 2) * 23] : [306 + (i - 4) * 18, 106];
  if (step === 2 || step === 3) return i < 4 ? [128 + (i % 2) * 21, 233 + Math.floor(i / 2) * 23] : [306 + (i - 4) * 18, 106];
  if (step === 4) return [286 + (i % 3) * 18, 298 + Math.floor(i / 3) * 14];
  return [288 + (i % 3) * 18, 106 + Math.floor(i / 3) * 22];
}

function Documents({ step }: { step: number }) {
  return Array.from({ length: 6 }, (_, i) => {
    const [x, y] = place(step, i);
    const isSummary = step === 4 || (step === 3 && i < 4);
    return (
      <g key={i} className={(step === 2 || step === 3) && i < 4 ? 'core-busy' : undefined} style={{ transform: `translate(${x}px, ${y}px)`, transition: `transform .8s ease-in-out ${i * 90}ms` }}>
        <rect width="15" height={isSummary ? 12 : 20} fill={isSummary ? '#8fd0ae' : '#fff'} stroke="#152a38" strokeWidth="1.5" />
        <path d={isSummary ? 'M3 4H12M3 8H9' : 'M3 5H12M3 9H12M3 13H9'} stroke="#152a38" />
      </g>
    );
  });
}

function Detail({ step }: { step: number }) {
  const [picked, setPicked] = useState<number | null>(null);
  if (step === 2 || step === 3) {
    return (
      <div>
        <p className="font-bold">Izveštaj</p>
        <p className="mt-1 leading-relaxed">{report.map(([t, key], i) => key ? <mark key={i} className="highlight" style={{ animationDelay: `${i * 160}ms` }}>{t}</mark> : <span key={i} className="text-muted">{t}</span>)}</p>
        {step === 3 && <><p className="mt-4 font-bold">Sažetak</p><ul className="mt-1">{summary.map((l, i) => <li key={l} className="line-in border-l-4 border-lymph py-0.5 pl-3" style={{ animationDelay: `${i * 450}ms` }}>{l}</li>)}</ul></>}
      </div>
    );
  }
  if (step === 4) {
    return (
      <div>
        <p className="font-bold">U izveštaju piše</p>
        <p className="mt-1">{report.map(([t]) => t).join('')}</p>
        <p className="mt-4 font-bold">Klikni na pogrešan red</p>
        <ul className="mt-2 space-y-2">
          {summary.map((l, i) => {
            const cls = picked === null ? 'border-rule hover:border-ink' : i === WRONG_LINE && picked === WRONG_LINE ? 'border-artery bg-artery text-white' : i === picked ? 'border-ink' : 'border-rule';
            return <li key={l}><button onClick={() => setPicked(i)} className={`w-full border-2 px-3 py-1.5 text-left ${cls}`}>{l}</button></li>;
          })}
        </ul>
        <p aria-live="polite" className="mt-3 min-h-20">{picked !== null && (picked === WRONG_LINE
          ? <><strong>Tačno.</strong> U izveštaju je 25 mg, a model je napisao 250. Zato sažetak odobrava lekar, a brojeve dodatno proverava i običan kod.</>
          : <><strong>Ovaj red je ispravan.</strong> Uporedi brojeve sa izveštajem.</>)}</p>
      </div>
    );
  }
  const facts: Record<number, [string, string]> = {
    0: ['2.000', 'izveštaja čeka u redu do večeri'],
    1: ['5 h', 'traje obrada svih izveštaja u grupama od 4, pa je gotova oko 3 ujutru'],
    5: ['0', 'izgubljenih izveštaja, jer red čuva sve što nije obrađeno'],
  };
  return <div><p className="text-6xl font-extrabold">{facts[step][0]}</p><p className="mt-2 text-xl">{facts[step][1]}</p></div>;
}

function Run({ close }: { close: () => void }) {
  const p = usePlayer(steps.length, 4200, 4);
  const s = steps[p.step];
  return (
    <div className="grid gap-5 md:grid-cols-2 md:gap-8">
      <div className="flex flex-col">
        <div aria-live="polite" className="min-h-28">
          <h3 className="text-2xl">{p.step + 1}. {s.title}</h3>
          <p className="mt-1">{s.text}</p>
        </div>
        <div className="flex-1"><Detail key={p.step} step={p.step} /></div>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <PlayButton playing={p.playing} ended={p.step >= 4} onClick={p.toggle} />
          <button className="btn quiet" disabled={p.step === steps.length - 1} onClick={() => p.goTo(p.step + 1)}>Sledeće</button>
          <StepDots total={steps.length} step={p.step} labels={steps.map((x) => x.title)} onSelect={p.goTo} />
        </div>
        <button className="mt-3 self-start py-1 text-vein underline" onClick={close}>Nazad na izgradnju</button>
      </div>
      <div className="order-first md:order-none"><Board {...board} count={phases.length} active={s.on} failed={p.step === 5 ? 'Server sa karticom' : undefined} corner={s.time} label={`${s.title}. ${s.text}`}>
        <Documents step={p.step} />
      </Board></div>
    </div>
  );
}

export default function HospitalProject() {
  return (
    <ProjectBuilder
      {...board}
      storageKey="ai-anatomy:build:infrastructure"
      requirements={requirements}
      ready="Sve faze su završene. Pusti sistem i prati jedan dan u bolnici, od izveštaja do lekara."
      renderRun={(close) => <Run close={close} />}
    />
  );
}
