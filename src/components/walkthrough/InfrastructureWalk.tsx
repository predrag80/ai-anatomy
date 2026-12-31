import { useState } from 'react';
import { formatNumber } from '../shared';
import { usePlayer } from '../visual/player';
import { Act, Code, Down, Part, Pick, Row, Say, useTicks } from './kit';
import Walkthrough, { type Chapter } from './Walkthrough';

const C = '#d9694a';
const BLUE = '#1f5792';
const GREEN = '#27704f';
const sample = [0.62, -0.18, 0.05, 0.91, -0.44, 0.27, -0.73, 0.36, 0.12, -0.59, 0.8, -0.07, 0.48, -0.31, 0.66, 0.02, -0.85, 0.23, 0.57, -0.4, 0.09, 0.74, -0.26, 0.33];

/* 1. Computing */

function ModelIsNumbers() {
  const [open, setOpen] = useState(false);
  return (
    <div className="text-center">
      <div className="mx-auto max-w-md border-4 border-ink bg-ink p-2">
        <p className="pb-2 font-bold text-white">Model</p>
        <div className="relative grid grid-cols-4 gap-1 sm:grid-cols-6" aria-hidden="true">
          {sample.map((n, i) => <span key={i} className="bg-white py-1.5 font-mono text-sm transition-all duration-500" style={{ opacity: open ? 1 : 0, transform: open ? 'none' : 'scale(.5)', transitionDelay: `${i * 35}ms` }}>{formatNumber(n)}</span>)}
          <span className="absolute inset-0 grid place-items-center text-6xl font-extrabold text-white transition-opacity duration-300" style={{ background: C, opacity: open ? 0 : 1 }}>?</span>
        </div>
      </div>
      <Row><Act pulse={!open} onClick={() => setOpen(!open)}>{open ? 'Zatvori model' : 'Otvori model'}</Act></Row>
      <Say>{open && 'Unutra su samo brojevi. Ovde ih je 24, a u pravom modelu milijarde.'}</Say>
    </div>
  );
}

function Multiply() {
  const q = [2, 1, 3];
  const m = [1, 4, 2];
  const t = useTicks(4, 1000);
  const cell = (n: number, on: boolean, bg: string) => <span className="grid size-14 place-items-center text-2xl font-extrabold text-white transition-transform duration-300" style={{ background: bg, transform: on ? 'scale(1.15)' : 'none' }}>{n}</span>;
  return (
    <div>
      <div className="mx-auto grid w-fit grid-cols-[auto_auto_auto_auto_auto] items-center gap-x-3 gap-y-4 text-2xl font-bold">
        <span className="text-base">Pitanje</span><span /><span className="text-base">Model</span><span /><span />
        {q.map((a, i) => (
          <div key={i} className="contents">
            {cell(a, t.tick === i + 1, BLUE)}<span>×</span>{cell(m[i], t.tick === i + 1, C)}<span>=</span>
            <span className="w-10 transition-opacity duration-500" style={{ opacity: t.tick > i ? 1 : 0.12 }}>{t.tick > i ? a * m[i] : '?'}</span>
          </div>
        ))}
      </div>
      <p className="mt-5 text-center text-2xl font-extrabold transition-opacity duration-500" style={{ opacity: t.done ? 1 : 0.12 }}>2 + 4 + 6 = 12</p>
      <Row><Act pulse={t.tick === 0} disabled={t.running} onClick={t.start}>{t.done ? 'Pusti ponovo' : 'Izračunaj'}</Act></Row>
      <Say>{t.done && 'Pomnoži, pa saberi. To je najčešći posao u modelu.'}</Say>
    </div>
  );
}

function Race() {
  const [bet, setBet] = useState<string | null>(null);
  const t = useTicks(16, 330);
  const grid = (per: number, color: string, name: string, who: string) => {
    const n = Math.min(64, t.tick * per);
    return (
      <div>
        <p className="font-bold">{name}</p><p className="text-base text-muted">{who}</p>
        <div className="mt-2 grid grid-cols-8 gap-0.5" aria-hidden="true">{Array.from({ length: 64 }, (_, i) => <span key={i} className="aspect-square border border-rule transition-colors" style={{ background: i < n ? color : '#fff' }} />)}</div>
        <p className="mt-1 text-base font-bold">{n} od 64</p>
      </div>
    );
  };
  return (
    <div>
      <p className="mb-3 text-center font-bold">Treba obojiti 64 pločice. Ko će pre završiti?</p>
      <div className="mx-auto grid max-w-md grid-cols-2 gap-5">{grid(4, BLUE, 'CPU', '4 majstora')}{grid(32, C, 'GPU', '32 pomoćnika')}</div>
      <Row>{t.done ? <Act pulse={false} onClick={() => { t.reset(); setBet(null); }}>Probaj ponovo</Act>
        : <Pick label="Ko je brži" options={[['cpu', 'CPU'], ['gpu', 'GPU']]} value={bet} onChange={(v) => { if (!t.running) { setBet(v); t.start(); } }} />}</Row>
      <Say>{t.done && (bet === 'gpu' ? 'Tako je. Posao je lak, pa pobeđuje onaj ko ima više ruku.' : 'Ovog puta ne. Posao je lak, pa pobeđuje onaj ko ima više ruku.')}</Say>
    </div>
  );
}

/* 2. From code to card */

function Relay() {
  const people = [
    ['Tvoj program', 'Python', '„Odgovori na ovo pitanje.“'],
    ['Biblioteka', 'PyTorch', '„Treba pomnožiti ove dve tabele.“'],
    ['Prevodilac', 'CUDA', '„Kartico, evo posla na tvom jeziku.“'],
    ['Radnici', 'GPU', '„Izračunato. Vraćam rezultat.“'],
  ];
  const [at, setAt] = useState(0);
  const done = at === 4;
  return (
    <div className="mx-auto w-full max-w-md">
      {people.map(([who, name, says], i) => (
        <div key={name}>
          {i > 0 && <Down on={at >= i} />}
          <Part name={`${who}: ${name}`} note={at >= i ? says : '...'} on={at === i || (done && i === 0)} faded={at < i} />
        </div>
      ))}
      <Row><Act pulse={at === 0} onClick={() => setAt(done ? 0 : at + 1)}>{done ? 'Pusti ponovo' : at === 3 ? 'Vrati rezultat' : 'Prosledi poruku'}</Act></Row>
      <Say>{done && 'Rezultat se istim putem vraća tvom programu.'}</Say>
    </div>
  );
}

/* 3. Quantization */

/** The card is a frame of 8 units; the model is a block of `gb` units. */
function Card({ gb, inside }: { gb: number; inside: boolean }) {
  const fits = gb <= 8;
  return (
    <svg viewBox="0 0 340 210" className="mx-auto w-full max-w-md" role="img" aria-label={`Model od ${gb} GB ${inside ? (fits ? 'staje' : 'ne staje') : 'čeka pored'} kartice od 8 GB`} fontWeight="700" fontSize="15" fill="#152a38">
      <text x="238" y="18" textAnchor="middle">Kartica: 8 GB</text>
      <rect x="180" y="110" width="116" height="80" fill="#152a38" />
      <rect x="180" y="110" width="116" height="80" fill="none" stroke={inside && !fits ? '#b32a35' : '#152a38'} strokeWidth="6" />
      <g style={{ transform: `translate(${inside ? 188 : 24}px, 0)`, transition: 'transform .9s ease-in-out' }}>
        <rect x="0" y={190 - gb * 10} width="100" height={gb * 10} fill={C} fillOpacity={inside && !fits ? 0.85 : 1} stroke="#152a38" strokeWidth="2" style={{ transition: 'y .9s, height .9s' }} />
        <text x="50" y={190 - gb * 5 - 2} textAnchor="middle">Model</text><text x="50" y={190 - gb * 5 + 16} textAnchor="middle">{gb} GB</text>
      </g>
      <path d="M10 193H330" stroke="#152a38" strokeWidth="2" />
    </svg>
  );
}

function TooBig() {
  const [inside, setInside] = useState(false);
  return (
    <div>
      <Card gb={16} inside={inside} />
      <Row><Act pulse={!inside} onClick={() => setInside(!inside)}>{inside ? 'Izvadi model' : 'Ubaci model u karticu'}</Act></Row>
      <Say>{inside && 'Ne staje. Model je duplo veći od memorije kartice.'}</Say>
    </div>
  );
}

const Bits = ({ n, of = 16, delay = 40 }: { n: number; of?: number; delay?: number }) => (
  <span className="flex gap-0.5" aria-hidden="true">{Array.from({ length: of }, (_, i) => <span key={i} className="h-6 min-w-0 flex-1 border border-ink transition-all duration-500" style={{ background: i < n ? C : '#fff', opacity: i < n ? 1 : 0.25, transitionDelay: `${i * delay}ms` }} />)}</span>
);

function OneNumber() {
  const [n, setN] = useState(0);
  return (
    <div className="mx-auto w-full max-w-md text-center">
      <p className="text-5xl font-extrabold">0,62</p>
      <p className="mt-1 mb-4 text-muted">jedan broj iz modela</p>
      <Bits n={n} delay={70} />
      <Row><Act pulse={n === 0} onClick={() => setN(n ? 0 : 16)}>{n ? 'Isprazni polja' : 'Upiši broj u memoriju'}</Act></Row>
      <Say>{n > 0 && 'Zauzeo je 16 polja. Uz 8 milijardi brojeva, to je 16 GB.'}</Say>
    </div>
  );
}

function Ruler() {
  const [bits, setBits] = useState<number | null>(null);
  const ticks = bits ? 2 ** bits : 0;
  const v = bits ? Math.round(0.62 * (ticks - 1)) / (ticks - 1) : 0.62;
  const x = (n: number) => 20 + n * 300;
  return (
    <div className="mx-auto w-full max-w-lg">
      <svg viewBox="0 0 340 130" className="w-full" role="img" aria-label={`Broj 0,62 sačuvan kao ${formatNumber(v)}`} fill="#152a38" fontSize="15" fontWeight="700">
        <text x={x(0.62)} y="16" textAnchor="middle">pravi broj 0,62</text>
        <path d={`M${x(0.62)} 22V92`} stroke={BLUE} strokeWidth="2" strokeDasharray="4 3" />
        <path d="M20 92H320" stroke="#152a38" strokeWidth="2.5" />
        {bits && Array.from({ length: Math.min(ticks, 101) }, (_, i, a = Math.min(ticks, 101)) => <path key={`${bits}-${i}`} d={`M${x(i / (a - 1))} ${bits === 8 ? 85 : 78}V92`} stroke="#152a38" strokeWidth={bits === 8 ? 0.8 : 2} className="line-in" />)}
        <g style={{ transform: `translateX(${x(v)}px)`, transition: 'transform .7s cubic-bezier(.3,1.6,.6,1)' }}><circle cx="0" cy="92" r="9" fill={C} stroke="#152a38" strokeWidth="2" /></g>
        <text x="20" y="122" textAnchor="middle">0</text><text x="320" y="122" textAnchor="middle">1</text>
      </svg>
      <p className="mb-3 text-center">Izaberi koliko podeoka ima lenjir:</p>
      <Pick label="Broj podeoka" options={[[8, '256'], [4, '16'], [2, '4']]} value={bits} onChange={setBits} />
      <Say>{bits && <>Sačuvano je {formatNumber(v)}. {bits === 8 ? 'Razlika se ne vidi.' : bits === 4 ? 'Mala razlika, a upis je mnogo kraći.' : 'Sada je razlika već velika.'}</>}</Say>
    </div>
  );
}

function Shrink() {
  const t = useTicks(2, 1100);
  const small = t.tick >= 1;
  return (
    <div>
      <div className="mx-auto max-w-md space-y-1.5">
        {[['0,62', '0,60'], ['0,18', '0,20'], ['0,91', '0,93']].map(([a, b]) => <div key={a} className="grid grid-cols-[3.2rem_1fr] items-center gap-2"><strong>{small ? b : a}</strong><Bits n={small ? 4 : 16} delay={15} /></div>)}
      </div>
      <div className="mt-3"><Card gb={small ? 4 : 16} inside={t.done} /></div>
      <Row><Act pulse={t.tick === 0} disabled={t.running} onClick={t.done ? t.reset : t.start}>{t.done ? 'Vrati na početak' : 'Zaokruži sve brojeve'}</Act></Row>
      <Say>{t.done && 'Umesto 16 polja, svaki broj koristi 4. Model od 4 GB sada staje.'}</Say>
    </div>
  );
}

function Shades() {
  const [bits, setBits] = useState(8);
  const levels = 2 ** bits - 1;
  const W = 28, H = 20;
  const px = Array.from({ length: W * H }, (_, i) => {
    const x = i % W, y = Math.floor(i / W);
    const dx = (x - 14) / 9, dy = (y - 9.5) / 9, r = dx * dx + dy * dy;
    if (r > 1) return 0.9 - y * 0.012;
    return Math.max(0.05, Math.min(1, 0.18 + 0.8 * Math.max(0, (-dx * 0.5 - dy * 0.6 + Math.sqrt(1 - r) * 0.65))));
  });
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto w-full max-w-sm border-2 border-ink" shapeRendering="crispEdges" role="img" aria-label={`Slika lopte sa ${levels + 1} nijansi`}>
        {px.map((v, i) => { const q = Math.round(v * levels) / levels; return <rect key={i} x={i % W} y={Math.floor(i / W)} width="1.02" height="1.02" fill={`rgb(${40 + q * 215},${30 + q * 200},${30 + q * 190})`} />; })}
      </svg>
      <p className="mt-4 mb-3 text-center">Smanji broj nijansi:</p>
      <Pick label="Bita po broju" options={[[8, '8 bita'], [4, '4 bita'], [2, '2 bita'], [1, '1 bit']]} value={bits} onChange={setBits} />
      <Say>{{ 8: '256 nijansi. Slika je glatka.', 4: '16 nijansi. Razlika je mala, a zapis duplo kraći.', 2: '4 nijanse. Lopta se još prepoznaje, ali detalja nema.', 1: '2 nijanse. Previše je izgubljeno.' }[bits]}</Say>
    </div>
  );
}

/* 4. Many users */

function AlwaysOn() {
  const t = useTicks(4, 850);
  const pos = [16, 50, 50, 84, 84][t.tick];
  return (
    <div className="mx-auto w-full max-w-lg">
      <div className="grid grid-cols-3 gap-2 text-center sm:gap-4"><Part name="Ana" note="pita" /><Part name="Server" note={t.tick === 1 || t.tick === 2 ? 'računa' : 'čeka pitanje'} on={t.tick === 1 || t.tick === 2} /><Part name="Ana" note={t.done ? 'ima odgovor' : 'čeka'} on={t.done} /></div>
      <div className="relative my-5 h-12 border-b-2 border-ink">
        <span className={`absolute bottom-1 grid h-9 w-24 -translate-x-1/2 place-items-center border-2 border-ink font-bold text-white ${t.tick === 1 || t.tick === 2 ? 'core-busy' : ''}`} style={{ left: `${pos}%`, background: t.tick >= 3 ? GREEN : BLUE, transition: 'left .7s ease-in-out' }}>{t.tick >= 3 ? 'odgovor' : 'pitanje'}</span>
      </div>
      <Row><Act pulse={t.tick === 0} disabled={t.running} onClick={t.start}>{t.done ? 'Pošalji ponovo' : 'Pošalji pitanje'}</Act></Row>
      <Say>{t.done && 'Model je već učitan u memoriju, pa odgovor kreće odmah.'}</Say>
    </div>
  );
}

function TaxiBus() {
  const [size, setSize] = useState<number | null>(null);
  const trip = size === 4 ? 3 : 2;
  const all = size === 4 ? 6 : 16;
  const t = useTicks(all, 380);
  const arrived = size ? Math.min(8, Math.floor(t.tick / trip) * size) : 0;
  const riding = size && !t.done && t.running ? Math.min(size, 8 - arrived) : 0;
  const who = (i: number) => (i < arrived ? 'done' : i < arrived + riding ? 'ride' : 'wait');
  const spot = (k: string, name: string) => (
    <div className={`min-h-28 border-2 border-ink p-2 ${k === 'ride' ? 'bg-ink text-white' : 'bg-white'}`}>
      <p className="text-base font-bold">{name}</p>
      <div className="mt-1 flex flex-wrap gap-1">{Array.from({ length: 8 }, (_, i) => who(i) === k && <span key={i} className="line-in grid size-7 place-items-center rounded-full text-base font-bold text-ink" style={{ background: k === 'done' ? '#8fd0ae' : '#f2b8a5' }}>{i + 1}</span>)}</div>
    </div>
  );
  return (
    <div className="mx-auto w-full max-w-lg">
      <p className="mb-3 text-center font-bold">Osam ljudi istovremeno postavlja pitanje.</p>
      <div className="grid grid-cols-3">{spot('wait', 'Čekaju')}{spot('ride', 'Na kartici')}{spot('done', 'Gotovo')}</div>
      <Row><Pick label="Način obrade" options={[[1, 'Taksi: po jedno'], [4, 'Autobus: po četiri']]} value={size} onChange={(v) => { setSize(v); t.start(); }} /></Row>
      <Say>{size && (t.done ? (size === 1 ? 'Gotovo za 16 sekundi. Probaj i autobus.' : 'Gotovo za 6 sekundi, na istoj kartici.') : `Prošlo je ${t.tick} s`)}</Say>
    </div>
  );
}

function BusStop() {
  const t = useTicks(8, 1000);
  const [left, setLeft] = useState<number | null>(null);
  const inBus = left ?? t.tick;
  const waited = Math.max(0, inBus - 1);
  const go = () => { setLeft(t.tick); t.reset(); };
  const full = t.done && left === null;
  return (
    <div className="mx-auto w-full max-w-md text-center">
      <p className="font-bold">Svake sekunde stiže jedan putnik. Kada autobus treba da krene?</p>
      <div className="mt-4 w-[85%] border-4 border-ink bg-white p-2 transition-transform duration-1000" style={{ transform: left ? 'translateX(17%)' : 'none' }}>
        <div className="grid grid-cols-8 gap-1.5">{Array.from({ length: 8 }, (_, i) => <span key={i} className="aspect-square rounded-full border-2 border-ink transition-colors" style={{ background: i < inBus ? C : '#fff' }} />)}</div>
      </div>
      <p className="mt-3">Prvi putnik čeka: <strong>{waited} s</strong></p>
      <Row>{left || full ? <Act pulse={false} onClick={() => { setLeft(null); t.start(); }}>Probaj ponovo</Act> : t.running ? <Act disabled={t.tick === 0} onClick={go}>Kreni sada</Act> : <Act onClick={t.start}>Otvori vrata</Act>}</Row>
      <Say>{full ? 'Pun autobus, ali je prvi putnik čekao 7 sekundi.' : left && (left <= 2 ? 'Niko nije čekao dugo, ali autobus vozi skoro prazan.' : left <= 5 ? 'Dobar odnos: čekanje je kratko, a mesta su popunjena.' : 'Autobus je pun, ali je prvi putnik dugo čekao.')}</Say>
    </div>
  );
}

/* 5. Rent or buy */

function RentOrBuy() {
  const [n, setN] = useState(1000);
  const rent = n * 30 * 0.01;
  const bar = (name: string, note: string, eur: number, color: string, best: boolean) => (
    <div className="grid grid-cols-[1fr_auto] items-end gap-x-3">
      <p className="leading-tight"><strong>{name}</strong> <span className="text-base text-muted">{note}</span></p><strong>{formatNumber(eur, 0)} €</strong>
      <span className="col-span-2 mt-1 block h-9 bg-white"><span className="block h-full transition-all duration-300" style={{ width: `${(eur / 3000) * 100}%`, background: color, opacity: best ? 1 : 0.35 }} /></span>
    </div>
  );
  return (
    <div className="mx-auto w-full max-w-md">
      <div className="space-y-5">{bar('Iznajmljen model', 'plaćaš svako pitanje', rent, BLUE, rent <= 1500)}{bar('Svoj server', 'plaćaš i kada stoji', 1500, C, rent >= 1500)}</div>
      <label className="mt-7 block"><span className="flex justify-between"><strong>Pitanja dnevno</strong><span>{formatNumber(n, 0)}</span></span>
        <input type="range" min="0" max="10000" step="500" value={n} onChange={(e) => setN(Number(e.target.value))} className="h-10 w-full accent-ink" /></label>
      <Say>{rent < 1500 ? 'Malo pitanja: iznajmljivanje je jeftinije.' : rent === 1500 ? 'Ovde su troškovi isti.' : 'Mnogo pitanja: svoj server postaje isplativ.'}</Say>
      <p className="text-center text-base text-muted">Cene su primer, po mesecu.</p>
    </div>
  );
}

function ThreeCases() {
  const cases = [
    { who: 'Mala škola', note: '50 pitanja dnevno, javni podaci', right: 'rent', why: 'Server bi skoro stalno stajao prazan.' },
    { who: 'Bolnica', note: 'podaci o pacijentima ne smeju napolje', right: 'own', why: 'Pravilo o podacima odlučuje pre cene.' },
    { who: 'Nova firma', note: 'ne zna koliko će korisnika imati', right: 'rent', why: 'Lakše je početi malo i kasnije promeniti.' },
  ];
  const [a, setA] = useState<Record<number, string>>({});
  return (
    <div className="mx-auto w-full max-w-lg space-y-3">
      {cases.map((c, i) => (
        <div key={c.who} className={`border-2 bg-white p-3 ${a[i] ? (a[i] === c.right ? 'border-lymph' : 'border-artery') : 'border-ink'}`}>
          <p className="leading-tight"><strong>{c.who}</strong> <span className="text-base text-muted">{c.note}</span></p>
          <div className="mt-2 flex flex-wrap gap-2">{[['rent', 'Iznajmi'], ['own', 'Svoj server']].map(([v, l]) => <button key={v} aria-pressed={a[i] === v} onClick={() => setA({ ...a, [i]: v })} className={`btn ${a[i] === v ? '' : 'quiet'}`}>{l}</button>)}</div>
          <p aria-live="polite" className="mt-2 min-h-7 text-base">{a[i] && <><strong>{a[i] === c.right ? 'Tako je.' : 'Razmisli ponovo.'}</strong> {a[i] === c.right && c.why}</>}</p>
        </div>
      ))}
    </div>
  );
}

function WholePath() {
  const path = [
    ['Pitanje', 'Ana šalje pitanje iz aplikacije.'], ['Server', 'Uvek je uključen i prima pitanja.'], ['Grupa', 'Čeka trenutak i spaja nekoliko pitanja.'],
    ['Kartica', 'Kvantizovan model staje u memoriju, pa računanje kreće.'], ['Odgovor', 'Stiže reč po reč.'],
  ];
  const p = usePlayer(path.length, 1700);
  return (
    <div className="mx-auto w-full max-w-md">
      {path.map(([n, note], i) => <div key={n}>{i > 0 && <Down on={p.step >= i} />}<button className="block w-full text-left" onClick={() => p.goTo(i)}><Part name={n} note={p.step >= i ? note : '...'} on={p.step === i} faded={p.step < i} /></button></div>)}
      <Row><Act pulse={false} onClick={p.toggle}>{p.playing ? 'Pauza' : 'Pusti ceo put'}</Act></Row>
    </div>
  );
}

const chapters: Chapter[] = [
  { name: 'Računanje', steps: [
    { title: 'Šta je zapravo model?', scene: ModelIsNumbers, text: 'Model deluje kao da razume, ali u memoriji je to ogromna tabela brojeva. Ti brojevi su tokom učenja podešeni tako da daju dobre odgovore.', word: { name: 'Parametar', en: 'parameter', meaning: 'jedan broj u modelu. Model od 8 milijardi parametara ima 8 milijardi takvih brojeva.' } },
    { title: 'Kako od brojeva nastaje odgovor?', scene: Multiply, text: 'Tvoje pitanje se pretvori u brojeve. Oni se množe sa brojevima iz modela, a zbirovi vode do sledeće reči.', engineer: <p>Ovo je skalarni proizvod. Množenje matrica je veliki broj takvih proizvoda, a oni ne zavise jedan od drugog. Zato mogu da se računaju istovremeno.</p> },
    { title: 'Zašto svi pominju grafičke kartice?', scene: Race, text: 'Procesor računara (CPU) ima malo jakih radnika. Grafička kartica (GPU) ima hiljade slabijih, a množenje brojeva je lak posao koji može da se podeli.', word: { name: 'Grafički procesor', en: 'GPU', meaning: 'čip koji isti jednostavan posao radi na mnogo mesta odjednom.' }, engineer: <p>Kod generisanja teksta brzinu često ograničava propusnost memorije, a ne broj operacija. Kada poslovi zavise jedan od drugog, CPU je bolji izbor.</p> },
  ] },
  { name: 'Od koda do kartice', steps: [
    { title: 'Kako program dođe do kartice?', scene: Relay, text: 'Ti napišeš jednu liniju u jeziku Python. Poruka ide od jednog do drugog, a svako je prevede za sledećeg.', word: { name: 'CUDA', meaning: 'NVIDIA platforma preko koje programi koriste grafičku karticu.' }, engineer: <><Code>{'odgovor = model(pitanje)'}</Code><p>Poziv kartice je asinhron: Python nastavlja pre nego što je računanje gotovo. Ako meriš vreme, prvo sačekaj sa <code>torch.cuda.synchronize()</code>.</p></> },
  ] },
  { name: 'Kvantizacija', steps: [
    { title: 'Problem: model ne staje', scene: TooBig, text: 'Kartica ima svoju memoriju i ceo model treba da stane u nju. Probaj da ga ubaciš.', engineer: <p>Pored modela treba prostor i za sam razgovor (KV keš). Zato se računa rezerva, često oko 20%.</p> },
    { title: 'Zašto je model toliko velik?', scene: OneNumber, text: 'Računar svaki broj upisuje u mala polja. Jedno polje je bit. Što je broj precizniji, treba mu više polja.', word: { name: 'Bit', meaning: 'najmanje polje memorije. U njega staje 0 ili 1, a 8 bitova je jedan bajt.' }, engineer: <p>8 milijardi parametara × 2 bajta (16 bita) = 16 GB.</p> },
    { title: 'Ideja: zaokruži brojeve', scene: Ruler, text: 'Kao kada za cenu 199,99 kažeš „oko 200“. Broj se pomera na najbliži podeok na lenjiru. Manje podeoka znači kraći zapis, ali i veću grešku.' },
    { title: 'Zaokruži sve, i model staje', scene: Shrink, text: 'Kada svaki broj zauzme četiri puta manje mesta, i ceo model je četiri puta manji. To je kvantizacija.', word: { name: 'Kvantizacija', en: 'quantization', meaning: 'zaokruživanje brojeva u modelu, da bi zauzimali manje memorije.' }, engineer: <p>U praksi se ne zaokružuju svi slojevi jednako, a uz svaku grupu brojeva čuva se i njen raspon. Zato je pravi fajl nešto veći od proste računice.</p> },
    { title: 'Koliko sme da se zaokruži?', scene: Shades, text: 'Isto važi i za sliku. Sa manje nijansi zapis je manji, ali se u jednom trenutku izgubi ono što je važno. Kod modela je 4 bita čest izbor.', engineer: <p>Koliko kvaliteta gubiš zavisi od modela i zadatka. Uporedi obe verzije na istih 50 pitanja iz svog posla.</p> },
  ] },
  { name: 'Mnogo korisnika', steps: [
    { title: 'Model čeka pitanja', scene: AlwaysOn, text: 'Da bi drugi mogli da ga koriste, model mora stalno da bude pokrenut na nekom računaru. Taj računar je server.', word: { name: 'Serviranje modela', en: 'model serving', meaning: 'model je pokrenut na serveru i odgovara na pitanja preko mreže.' } },
    { title: 'Šta kada pita mnogo ljudi?', scene: TaxiBus, text: 'Kartica može da obrađuje više pitanja zajedno. Grupa traje malo duže nego jedno pitanje, ali završi mnogo više posla.', word: { name: 'Grupisanje zahteva', en: 'batching', meaning: 'više pitanja se računa zajedno.' }, engineer: <p>Savremeni serveri, na primer vLLM, ubacuju nova pitanja u grupu dok druga još traju. To se zove <span className="nomen">continuous batching</span>.</p> },
    { title: 'Koliko dugo čekati grupu?', scene: BusStop, text: 'Mala grupa slabo koristi karticu, a velika tera prve da čekaju. Najbolja veličina se pronalazi merenjem.', engineer: <p>Prati dve mere: propusnost (tokena u sekundi za sve) i kašnjenje (koliko čeka jedan korisnik, na primer p95).</p> },
  ] },
  { name: 'Iznajmi ili kupi', steps: [
    { title: 'Čiji server koristiš?', scene: RentOrBuy, text: 'Tuđi model plaćaš po pitanju, kao taksi. Svoj server je kao svoj auto: košta i kada stoji.' },
    { title: 'Nije sve u ceni', scene: ThreeCases, text: 'Nekada odlučuje pravilo o podacima, a nekada to što ne znaš koliko će ljudi doći. Izaberi rešenje za ova tri slučaja.' },
    { title: 'Sve zajedno', scene: WholePath, text: 'Ovo je put jednog pitanja kroz ceo sloj. Klikni na bilo koji korak da ga ponovo pogledaš.' },
  ] },
];

export default function InfrastructureWalk() {
  return (
    <Walkthrough chapters={chapters} storageKey="ai-anatomy:walk:infrastructure" color={C} finish={<>
      <p className="text-xl">Sada znaš kako pitanje dođe do kartice, zašto se model zaokružuje i kako jedan server odgovara mnogim ljudima.</p>
      <div className="mt-4 flex flex-wrap gap-3"><a className="btn" href="/projects/">Primeni to na projektu</a><a className="btn quiet" href="#quiz">Proveri znanje</a></div>
    </>} />
  );
}
