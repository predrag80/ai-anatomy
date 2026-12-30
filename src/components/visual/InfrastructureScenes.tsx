import { useEffect, useState } from 'react';
import { formatNumber, Slider } from '../shared';
import { Choice, PlayButton, StepDots, usePlayer } from './player';

const ACCENT = '#d9694a';

/* 1. CPU and GPU race through the same work */
const works = {
  parallel: { cells: 64, cpu: 4, gpu: 32, note: 'Svako polje može da se računa nezavisno. Kartica radi 32 odjednom, procesor 4.' },
  serial: { cells: 32, cpu: 2, gpu: 1, note: 'Svaki korak čeka prethodni. Mnogo jezgara tada ne pomaže, pa pobeđuje brže jezgro procesora.' },
};

function ProcessorRace() {
  const [kind, setKind] = useState<keyof typeof works>('parallel');
  return (
    <>
      <Choice label="Posao" value={kind} onChange={setKind} options={[['parallel', 'Množenje matrica'], ['serial', 'Korak po korak']]} />
      <Race key={kind} work={works[kind]} />
    </>
  );
}

function Race({ work }: { work: (typeof works)['parallel'] }) {
  const cpuTicks = Math.ceil(work.cells / work.cpu);
  const gpuTicks = Math.ceil(work.cells / work.gpu);
  const last = Math.max(cpuTicks, gpuTicks);
  const p = usePlayer(last + 1, 260);
  const panel = (name: string, hint: string, speed: number, ticks: number, color: string) => {
    const filled = Math.min(work.cells, p.step * speed);
    return (
      <div className="min-w-0">
        <p className="leading-tight"><strong className="block text-xl">{name}</strong><span className="text-base text-muted">{hint}</span></p>
        <div className="mt-2 grid grid-cols-8 gap-1" role="img" aria-label={`${name}: izračunato ${filled} od ${work.cells} polja`}>
          {Array.from({ length: work.cells }, (_, i) => <span key={i} className="aspect-square border border-rule transition-colors duration-200" style={{ background: i < filled ? color : 'transparent', borderColor: i < filled ? color : undefined }} />)}
        </div>
        <p className="mt-2 font-bold">{p.step >= ticks ? `Gotovo posle ${ticks} taktova` : `Takt ${p.step}`}</p>
      </div>
    );
  };
  return (
    <>
      <div className="mt-5 grid grid-cols-2 gap-6 sm:gap-12">
        {panel('CPU', 'malo jakih jezgara', work.cpu, cpuTicks, '#1f5792')}
        {panel('GPU', 'mnogo sitnih jezgara', work.gpu, gpuTicks, ACCENT)}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <PlayButton playing={p.playing} ended={p.step >= last} onClick={p.toggle} />
        <p className="min-w-0 flex-1 basis-64">{work.note}</p>
      </div>
    </>
  );
}

/* 2. What happens when Python calls the model */
const path = [
  { row: 0, label: 'poziv', text: 'Python izvrši jednu liniju: rezultat = model(x). Sam ne računa ništa.' },
  { row: 1, label: 'operacija', text: 'PyTorch, napisan u jeziku C++, prevodi poziv u niz operacija, npr. množenje matrica.' },
  { row: 2, label: 'program', text: 'CUDA šalje kartici mali program za tu operaciju i stavlja ga u red.' },
  { row: 3, label: 'računanje', text: 'Hiljade jezgara računaju istovremeno. Python za to vreme već ide na sledeću liniju.' },
  { row: 0, label: 'rezultat', text: 'Kada zatražiš vrednost, Python sačeka karticu i dobije rezultat.' },
];
const stack = [['Python', 'tvoj kod'], ['PyTorch', 'C++'], ['CUDA', 'veza sa GPU'], ['GPU', 'računanje']];

function CallPath() {
  const p = usePlayer(path.length, 2600);
  const s = path[p.step];
  return (
    <>
      <div className="relative">
        {stack.map(([name, hint], i) => (
          <div key={name} className={`flex h-16 items-center justify-between gap-3 border-2 px-4 transition-colors duration-300 ${i > 0 ? 'border-t-0' : ''} border-ink ${s.row === i ? 'bg-ink text-white' : 'bg-paper'}`}>
            <span className="w-28 shrink-0"><strong className="block leading-tight">{name}</strong><span className="block text-base leading-tight opacity-80">{hint}</span></span>
            {i === 0 && p.step === 3 && <span className="text-right text-base leading-tight">već radi sledeću liniju</span>}
            {i === 3 && (
              <span aria-hidden="true" className="grid grid-cols-8 gap-1">
                {Array.from({ length: 24 }, (_, k) => <span key={k} className={`size-2.5 ${p.step === 3 ? 'core-busy' : ''}`} style={{ background: p.step === 3 ? ACCENT : '#b7c6ce', animationDelay: `${(k * 37) % 400}ms` }} />)}
              </span>
            )}
          </div>
        ))}
        <span aria-hidden="true" className="absolute left-[46%] grid h-9 w-24 sm:left-1/2 place-items-center text-base font-bold text-ink transition-[top] duration-700 ease-in-out" style={{ top: `${s.row * 4 + 0.9}rem`, background: p.step === 4 ? '#8fd0ae' : '#f2b8a5' }}>{s.label}</span>
      </div>
      <p aria-live="polite" className="mt-4 min-h-20">{s.text}</p>
      <div className="flex flex-wrap items-center gap-3">
        <PlayButton playing={p.playing} ended={p.step === path.length - 1} onClick={p.toggle} />
        <StepDots total={path.length} step={p.step} labels={path.map((x) => x.label)} onSelect={p.goTo} />
      </div>
    </>
  );
}

/* 3. Quantization: rounding weights and the space they take */
const weights = Array.from({ length: 32 }, (_, i) => Math.sin(i * 1.7) * 0.6 + Math.sin(i * 0.9 + 1) * 0.38);
const roundTo = (w: number, bits: number) => (Math.round(((w + 1) / 2) * (2 ** bits - 1)) / (2 ** bits - 1)) * 2 - 1;

function Quantization() {
  const [bits, setBits] = useState(16);
  const [billions, setBillions] = useState(14);
  const [card, setCard] = useState(24);
  const error = weights.reduce((z, w) => z + Math.abs(w - roundTo(w, bits)), 0) / weights.reduce((z, w) => z + Math.abs(w), 0);
  const gb = (billions * bits * 1.2) / 8;
  const fits = gb <= card;
  return (
    <>
      <Choice label="Bita po broju" value={bits} onChange={setBits} options={[[16, '16'], [8, '8'], [4, '4'], [2, '2']]} />
      <div className="mt-5 grid gap-8 md:grid-cols-2">
        <div>
          <p className="font-bold">Brojevi u modelu</p>
          <svg viewBox="0 0 352 130" role="img" aria-label={`Prosečno odstupanje posle zaokruživanja: ${formatNumber(error * 100, 1)}%`} className="mt-2 w-full">
            <path d="M0 65H352" stroke="#b7c6ce" />
            {weights.map((w, i) => {
              const q = roundTo(w, bits);
              return (
                <g key={i}>
                  <rect x={i * 11 + 1} width="8" y={65 - Math.max(0, q) * 60} height={Math.abs(q) * 60} fill={ACCENT} style={{ transition: 'all .4s' }} />
                  <path d={`M${i * 11 - 0.5} ${65 - w * 60}h11`} stroke="#152a38" strokeWidth="2" />
                </g>
              );
            })}
          </svg>
          <p className="mt-1 text-base">Crtica je pravi broj, a stubić ono što je sačuvano. Odstupanje: <strong>{formatNumber(error * 100, 1)}%</strong></p>
        </div>
        <div>
          <p className="font-bold">Memorija grafičke kartice</p>
          <div className="mt-2 flex h-24 border-2 border-ink bg-paper p-2" role="img" aria-label={`Model traži ${formatNumber(gb, 1)} GB, a kartica ima ${card} GB`}>
            <div className="relative grow bg-page">
              <div className="h-full transition-all duration-500" style={{ width: `${Math.min(1, gb / card) * 100}%`, background: fits ? '#27704f' : '#b32a35' }} />
              <span className="absolute inset-0 grid place-items-center"><span className="bg-paper px-2 font-bold">{formatNumber(gb, 1)} od {card} GB</span></span>
            </div>
          </div>
          <p aria-live="polite" className="mt-1 text-base"><strong>{fits ? 'Model staje.' : `Ne staje. Nedostaje ${formatNumber(gb - card, 1)} GB.`}</strong> Računa se i 20% rezerve.</p>
          <div className="mt-3"><Slider name="Veličina modela" display={`${billions} milijardi brojeva`} min={1} max={120} step={1} value={billions} onChange={setBillions} /></div>
          <Choice label="Kartica" value={card} onChange={setCard} options={[[8, '8 GB'], [24, '24 GB'], [80, '80 GB']]} />
        </div>
      </div>
    </>
  );
}

/* 4. Serving: grouping requests */
const REQUESTS = 8;
const duration: Record<number, number> = { 1: 4, 2: 4, 4: 5, 8: 6 };

/** One request arrives per tick; a group starts when it is complete and the card is free. */
function schedule(size: number) {
  const out: { start: number; end: number }[] = [];
  let free = 0;
  for (let i = 0; i < REQUESTS; i += size) {
    const start = Math.max(free, i + size - 1);
    free = start + duration[size];
    for (let k = 0; k < size; k++) out.push({ start, end: free });
  }
  return out;
}
const averageWait = (size: number) => schedule(size).reduce((z, r, i) => z + r.end - i, 0) / REQUESTS;

function Batching() {
  const [size, setSize] = useState(1);
  return (
    <>
      <Choice label="Zahteva zajedno" value={size} onChange={setSize} options={[[1, '1'], [2, '2'], [4, '4'], [8, '8']]} />
      <BatchRun key={size} size={size} />
      <div className="mt-6">
        <p className="font-bold">Koliko korisnik u proseku čeka</p>
        <dl className="mt-2 space-y-1.5">
          {[1, 2, 4, 8].map((s) => (
            <div key={s} className="grid grid-cols-[5.5rem_1fr_5rem] items-center gap-3 text-base">
              <dt className={s === size ? 'font-bold' : ''}>Grupa: {s}</dt>
              <dd aria-hidden="true" className="h-5 bg-page"><span className="block h-full" style={{ width: `${(averageWait(s) / 15) * 100}%`, background: s === size ? ACCENT : '#b7c6ce' }} /></dd>
              <dd>{formatNumber(averageWait(s), 1)} takta</dd>
            </div>
          ))}
        </dl>
      </div>
    </>
  );
}

function BatchRun({ size }: { size: number }) {
  const plan = schedule(size);
  const end = plan[REQUESTS - 1].end;
  const p = usePlayer(end + 1, 330);
  const done = plan.filter((r) => p.step >= r.end).length;
  return (
    <>
      <div className="relative mt-5 h-48 border-2 border-ink bg-paper" role="img" aria-label={`Takt ${p.step}: gotovo ${done} od ${REQUESTS} zahteva`}>
        <div className="absolute inset-0 grid grid-cols-3">
          {['Red', 'Kartica', 'Gotovo'].map((z, i) => <span key={z} className={`px-3 py-1.5 font-bold ${i === 1 ? 'bg-ink text-white' : ''}`}>{z}</span>)}
        </div>
        {plan.map((r, i) => {
          const zone = p.step >= r.end ? 2 : p.step >= r.start ? 1 : 0;
          return (
            <span key={i} className="absolute grid size-8 place-items-center text-base font-bold text-ink transition-all duration-300"
              style={{ left: `calc(${zone * 33.33 + 16.66}% + ${(i % 2) * 2.4 - 2.2}rem)`, top: `${Math.floor(i / 2) * 2.3 + 2.4}rem`, background: zone === 2 ? '#8fd0ae' : '#f2b8a5', opacity: p.step >= i ? 1 : 0 }}>{i + 1}</span>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <PlayButton playing={p.playing} ended={p.step >= end} onClick={p.toggle} />
        <p>{p.step >= end ? <strong>Svih 8 zahteva je gotovo posle {end} taktova.</strong> : <>Takt {p.step}, gotovo: {done} od {REQUESTS}</>}</p>
      </div>
    </>
  );
}

/* 5. Cloud API or own hardware */
const API_PRICE = 0.01;
const OWN_COST = 1500;

function CloudOrOwn() {
  const [daily, setDaily] = useState(1000);
  const [isPrivate, setPrivate] = useState(false);
  const api = daily * 30 * API_PRICE;
  const ownWins = isPrivate || api > OWN_COST;
  const x = (d: number) => 40 + (d / 12000) * 300;
  const y = (c: number) => 190 - (c / 3600) * 170;
  const column = (name: string, cost: number, wins: boolean, blocked: boolean) => (
    <div className={`border-2 p-3 transition-colors ${wins ? 'border-ink bg-ink text-white' : 'border-rule'}`}>
      <strong>{name}</strong>
      <p className={`text-2xl font-extrabold ${blocked ? 'line-through opacity-60' : ''}`}>{formatNumber(cost, 0)} €</p>
      <p className="text-base">{blocked ? 'nije dozvoljeno' : wins ? 'bolji izbor' : 'mesečno'}</p>
    </div>
  );
  return (
    <div className="grid items-center gap-6 md:grid-cols-2">
      <svg viewBox="0 0 360 230" role="img" aria-label={`Za ${daily} zahteva dnevno API košta ${api} evra mesečno, a sopstveni server ${OWN_COST}`} className="w-full" fontSize="13" fill="#152a38">
        <path d="M40 10V190H345" fill="none" stroke="#152a38" strokeWidth="1.5" />
        <text x="345" y="212" textAnchor="end">zahteva dnevno</text><text x="46" y="18">€ mesečno</text>
        <path d={`M${x(0)} ${y(0)}L${x(12000)} ${y(3600)}`} stroke="#1f5792" strokeWidth="4" opacity={isPrivate ? 0.25 : 1} />
        <path d={`M${x(0)} ${y(OWN_COST)}H${x(12000)}`} stroke={ACCENT} strokeWidth="4" />
        <text x={x(8900)} y={y(3000)} textAnchor="end" fill="#1f5792" fontWeight="700">API</text>
        <text x={x(200)} y={y(OWN_COST) - 8} fontWeight="700">sopstveni server</text>
        <path d={`M${x(daily)} 24V190`} stroke="#152a38" strokeDasharray="4 4" />
        <circle cx={x(daily)} cy={y(api)} r="7" fill="#1f5792" /><circle cx={x(daily)} cy={y(OWN_COST)} r="7" fill={ACCENT} />
      </svg>
      <div>
        <Slider name="Zahteva dnevno" display={formatNumber(daily, 0)} min={0} max={12000} step={250} value={daily} onChange={setDaily} />
        <label className="mt-1 flex items-center gap-3 py-1.5"><input type="checkbox" checked={isPrivate} onChange={(e) => setPrivate(e.target.checked)} className="size-5 accent-vein" /> Podaci ne smeju da napuste firmu</label>
        <div aria-live="polite" className="mt-3 grid grid-cols-2 gap-3">
          {column('API', api, !ownWins, isPrivate)}
          {column('Sopstveni server', OWN_COST, ownWins, false)}
        </div>
        <p className="mt-3 text-base text-muted">Cene su primer: 0,01 € po zahtevu i 1.500 € mesečno za server, struju i održavanje.</p>
      </div>
    </div>
  );
}

const scenes = [ProcessorRace, CallPath, Quantization, Batching, CloudOrOwn];

export default function InfrastructureScene({ topic }: { topic: number }) {
  const Scene = scenes[topic];
  // Rendering waits for the browser so that the animation starts when the scene comes into view.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return <div className="border-2 border-ink bg-paper p-4 sm:p-6">{ready ? <Scene /> : <div className="h-80" />}</div>;
}
