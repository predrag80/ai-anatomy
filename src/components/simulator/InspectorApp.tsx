import { useEffect, useState } from 'react';
import { INK, robot } from '../../journey/drawings';
import type { PreviewProps } from './previews';
import { Btn, Note, Panel } from './ui';

/** Damage runs from 0 (whole) to 1 (crushed). The factory agreed that 0.4 and more is a bad cookie. */
interface Biscuit { damage: number; cocoa?: boolean; shade?: boolean }
type Verdict = 'good' | 'bad' | 'human';
const BAD = 0.4;
const isBad = (c: Biscuit) => c.damage >= BAD;
const PANEL = '#ffe6c7';
const LINE: Biscuit[] = [0, 0.9, 0.1, 0.8, 0.05, 1, 0.15].map((damage) => ({ damage }));
/** What the model says about ten cookies: 0 is surely good, 1 is surely bad. It is not always right. */
const SCORED: (Biscuit & { score: number })[] = [[0, 0.04], [0.05, 0.12], [0.1, 0.2], [0.15, 0.27], [0.45, 0.42], [0.35, 0.55], [0.5, 0.64], [0.75, 0.81], [0.9, 0.9], [1, 0.97]].map(([damage, score]) => ({ damage, score }));

/** A cookie centred on 0,0 with radius 20. Damage takes a jagged bite out of it. */
const Cookie = ({ damage, cocoa, shade }: Biscuit) => {
  const half = damage * 1.35, mid = -0.7, R = 20, at = (a: number, r: number) => `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
  const deep = R * (1 - damage * 0.85);
  const body = damage < 0.04 ? `M${at(0, R)}A${R} ${R} 0 1 1 ${at(Math.PI, R)}A${R} ${R} 0 1 1 ${at(0, R)}z`
    : `M${at(mid + half, R)}A${R} ${R} 0 1 1 ${at(mid - half, R)}L${at(mid - half * 0.55, deep + 3)}L${at(mid - half * 0.2, deep - 3)}L${at(mid + half * 0.25, deep + 2)}L${at(mid + half * 0.6, deep - 1)}z`;
  return (
    <g>
      <path d={body} fill={cocoa ? '#7a4a2e' : '#e8ad5f'} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <g fill={cocoa ? '#f3d9b8' : '#6b3f22'}><circle cx="-9" cy="-4" r="3" /><circle cx="-3" cy="9" r="3" /><circle cx="-12" cy="6" r="2" />{damage < 0.6 && <circle cx="1" cy="1" r="2.6" />}{damage < 0.3 && <circle cx="8" cy="8" r="3" />}{damage < 0.1 && <circle cx="6" cy="-9" r="2.6" />}</g>
      {shade && <path d={`M${at(0.7, R)}A${R} ${R} 0 0 1 ${at(0.7 + Math.PI, R)}z`} fill="#17203f" opacity=".5" />}
    </g>
  );
};
const Photo = ({ size = 56, ...cookie }: Biscuit & { size?: number }) => <svg viewBox="-24 -24 48 48" width={size} height={size} className="mx-auto max-w-full" aria-hidden="true"><Cookie {...cookie} /></svg>;
const describe = (c: Biscuit) => `${c.cocoa ? 'kakao keks' : 'keks'}, ${c.damage < 0.04 ? 'ceo' : c.damage < BAD ? 'malo okrznut' : 'polomljen'}`;

const TICK = 340, STEP = 46;
interface BeltProps { cookies: Biscuit[]; decide: (c: Biscuit, i: number) => Verdict; late?: boolean; human?: boolean; dirty?: boolean; stops?: boolean; sun?: boolean; lamp?: boolean; runs: number; onDone: () => void }
/** Cookies pass the camera, the model decides, and the pusher acts, if the answer arrives in time. */
function Belt({ cookies, decide, late, human, dirty, stops, sun, lamp, runs, onDone }: BeltProps) {
  const [t, setT] = useState(-1);
  const end = cookies.length * 2 + 9;
  const halted = !!stops && !!dirty && t >= 5;
  useEffect(() => { setT(runs ? 0 : -1); }, [runs]);
  useEffect(() => {
    if (t < 0) return;
    if (t >= end || halted) { onDone(); return; }
    const id = setTimeout(() => setT(t + 1), TICK);
    return () => clearTimeout(id);
    // onDone only reports the end of a run.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t, end, halted]);
  const running = t >= 0 && t < end && !halted;
  const known = late ? 8 : 4;
  const seen = cookies.map((c, i) => { const k = Math.max(0, t < 0 ? 0 : t - i * 2), v = decide(c, i); const out = !late && v === 'bad' ? 6 : v === 'human' && human ? 7 : 99; return { c, i, k, v, out }; });
  const boxed = seen.filter((x) => x.k >= 9 && x.out === 99).length, thrown = seen.filter((x) => x.k > x.out && x.out === 6).length, asked = seen.filter((x) => x.k > x.out && x.out === 7).length;
  const flash = running && seen.some((x) => x.k === 3);
  return (
    <svg viewBox="0 0 400 236" className="w-full rounded-2xl border-4 border-[#17203f]" role="img" aria-label="Traka sa keksom, kamera, AI i gurač" fontWeight="800" fill={INK}>
      <rect width="400" height="236" fill={sun ? '#ffd98a' : '#cfeaff'} />
      {sun && <g fill="#ffb020" stroke={INK} strokeWidth="3"><circle cx="30" cy="28" r="17" /><path d="M46 44L150 116L112 116L36 50z" fill="#fff3c4" stroke="none" opacity=".8" /></g>}
      {/* Camera and the computer beside it */}
      <path d={`M118 62L${86} 118H150z`} fill="#fff" opacity={flash ? 0.95 : 0.4} />
      <rect x="96" y="28" width="44" height="30" rx="7" fill="#ff7a66" stroke={INK} strokeWidth="4" /><circle cx="118" cy="58" r="9" fill={dirty ? '#7a5a3a' : '#6ccfff'} stroke={INK} strokeWidth="4" />
      {lamp && <g><path d="M150 20h32l8 20h-48z" fill="#ffd94a" stroke={INK} strokeWidth="4" /><text x="166" y="58" textAnchor="middle" fontSize="13">lampa</text></g>}
      <g transform={late ? 'translate(330 36) scale(.6)' : 'translate(208 42) scale(.55)'} dangerouslySetInnerHTML={{ __html: robot }} />
      {late && <><path d="M288 60a14 14 0 0 1 4 -27a22 22 0 0 1 40 -11a18 18 0 0 1 36 10a14 14 0 0 1 2 28z" fill="#fff" stroke={INK} strokeWidth="3" opacity=".55" /><text x="328" y="84" textAnchor="middle" fontSize="14">daleki server</text><path d="M144 40H280" stroke={INK} strokeWidth="3" strokeDasharray="6 6" /></>}
      {/* Belt, pusher and boxes */}
      <rect x="-10" y="140" width="420" height="16" fill="#5b6bd8" stroke={INK} strokeWidth="4" />
      <g style={{ transform: `translateY(${seen.some((x) => x.k === x.out + 1 && x.out === 6) ? 22 : 0}px)`, transition: 'transform .2s' }}><rect x="250" y="64" width="12" height="34" fill="#fff" stroke={INK} strokeWidth="3" /><rect x="238" y="94" width="36" height="12" rx="4" fill="#ff7a66" stroke={INK} strokeWidth="3" /></g>
      <path d="M222 184H290V228H222z" fill="#ff9c8c" stroke={INK} strokeWidth="4" /><text x="256" y="212" textAnchor="middle" fontSize="15">Napolje {thrown}</text>
      {human && <><path d="M298 184H350V228H298z" fill="#b58cff" stroke={INK} strokeWidth="4" /><text x="324" y="204" textAnchor="middle" fontSize="13">Majstor</text><text x="324" y="220" textAnchor="middle" fontSize="14">{asked}</text></>}
      <text x={human ? 388 : 392} y="178" textAnchor="end" fontSize="15">{human ? '' : 'U kutiju '}</text>
      <g transform="translate(376 206)"><rect x="-20" y="-22" width="40" height="44" rx="5" fill="#8be37c" stroke={INK} strokeWidth="4" /><text y="6" textAnchor="middle" fontSize="17">{boxed}</text></g>
      {seen.map(({ c, i, k, v, out }) => {
        const gone = k > out, x = gone ? (out === 6 ? 256 : 324) : Math.min(k, 9) * STEP - 24, y = gone ? 176 : 118;
        const told = k >= known && k <= Math.min(out, 9);
        return (
          <g key={i} style={{ transform: `translate(${x}px, ${y}px)`, transition: k === 0 ? 'none' : `transform ${TICK}ms linear, opacity .3s`, opacity: k === 0 || k > out + 1 || k > 9 ? 0 : 1 }}>
            <Cookie {...c} shade={sun && !lamp} />
            {told && <g transform="translate(0 -31)"><circle r="12" fill={v === 'good' ? '#8be37c' : v === 'human' ? '#b58cff' : '#ff7a66'} stroke={INK} strokeWidth="3" /><path d={v === 'good' ? 'M-5 0L-1 4L5 -4' : v === 'bad' ? 'M-4 -4L4 4M4 -4L-4 4' : ''} fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />{v === 'human' && <text y="6" textAnchor="middle" fontSize="17">?</text>}</g>}
          </g>
        );
      })}
      {halted && <g className="line-in"><rect x="16" y="172" width="150" height="50" rx="12" fill="#e5383b" stroke={INK} strokeWidth="4" /><text x="91" y="205" textAnchor="middle" fontSize="22" fill="#fff">STOP</text></g>}
    </svg>
  );
}

function BeltPanel({ now, bug, whole }: { now: string; bug?: string; whole: boolean }) {
  const [runs, setRuns] = useState(0);
  const [done, setDone] = useState(true);
  const [test, setTest] = useState<string | null>(null);
  const [taught, setTaught] = useState(false);
  const cocoa = now === 'retrain' || test === 'cocoa';
  const cookies: Biscuit[] = now === 'human' || (whole && test === null) ? [0, 4, 8, 5, 1, 6, 3].map((i) => SCORED[i]) : LINE.map((c, i) => ({ ...c, cocoa: cocoa && i % 2 === 0 }));
  const human = now === 'human' || whole;
  const score = (c: Biscuit) => ('score' in c ? (c as (typeof SCORED)[number]).score : c.damage);
  const fooled = test === 'sun' && bug === 'light';
  const dirty = test === 'dirt';
  const decide = (c: Biscuit): Verdict => {
    if (dirty) return 'good';
    if (fooled) return 'bad';
    if (c.cocoa && !taught) return 'bad';
    const s = score(c);
    return human && s > 0.35 && s < 0.7 ? 'human' : s >= 0.5 ? 'bad' : 'good';
  };
  const start = (kind: string | null) => { setTest(kind); setDone(false); setRuns(runs + 1); };
  const late = bug === 'late';
  const finished = done && runs > 0;
  const missed = cookies.filter((c) => isBad(c) && (late || decide(c) === 'good')).length;
  const wasted = cookies.filter((c) => !isBad(c) && !late && decide(c) === 'bad').length;
  const stops = dirty && bug !== 'blind';
  return (
    <div>
      <Belt cookies={cookies} decide={decide} late={late} human={human} dirty={dirty} stops={stops} sun={test === 'sun'} lamp={(now === 'light' || now === 'fail' || whole) && bug !== 'light'} runs={runs} onDone={() => setDone(true)} />
      <div className="mt-3 flex flex-wrap gap-2">
        <Btn color="#ffd94a" disabled={!done} onClick={() => start(null)}>Pusti traku</Btn>
        {(now === 'light' || whole) && <Btn color="#ffb020" disabled={!done} onClick={() => start('sun')}>Pusti po jakom suncu</Btn>}
        {(now === 'fail' || whole) && <Btn color="#d3a878" disabled={!done} onClick={() => start('dirt')}>Isprljaj kameru</Btn>}
        {now === 'retrain' && !taught && <Btn color="#3fd6b0" disabled={!done} onClick={() => { setTaught(true); setRuns(0); }}>+ Nauči ga na kakao keksu</Btn>}
      </div>
      <div aria-live="polite" className="min-h-14">{finished && <Note wrong={!stops && missed + wasted > 0}>{stops ? 'Kamera ne vidi jasno. Traka stoji, a majstor je dobio poruku.' : late ? `Odgovor je stigao kasno. U kutiju je ušlo polomljenih: ${missed}.` : missed ? `Polomljeni keks u kutiji: ${missed}.` : wasted ? `Bačen dobar keks: ${wasted}.` : human ? 'Jasne slučajeve rešava AI, a nejasne majstor.' : 'Svaki keks je otišao na pravo mesto.'}</Note>}{runs === 0 && taught && <Note>Naučeno na novim slikama. Pusti traku ponovo.</Note>}</div>
    </div>
  );
}

function Rules() {
  const items = [0, 0.85, 0.15, 0.45, 0.35, 1];
  const shift1 = [1, 0, 1, 0, 1, 0], shift2 = [1, 0, 1, 1, 0, 0];
  const [mine, setMine] = useState<Record<number, boolean>>({});
  const all = Object.keys(mine).length === items.length;
  return (
    <Panel color={PANEL}>
      <p className="mb-2 font-extrabold">Klikni jednom za „dobar“, dvaput za „loš“.</p>
      <div className="grid grid-cols-3 gap-2">{items.map((damage, i) => <button key={i} onClick={() => setMine({ ...mine, [i]: mine[i] === undefined ? true : !mine[i] })} aria-label={`${describe({ damage })}, ${mine[i] === undefined ? 'bez ocene' : mine[i] ? 'dobar' : 'loš'}`} className="rounded-xl border-3 border-[#17203f] py-2 font-extrabold transition-colors" style={{ background: mine[i] === undefined ? '#fff' : mine[i] ? '#8be37c' : '#ff9c8c' }}><Photo damage={damage} />{mine[i] === undefined ? '?' : mine[i] ? 'dobar' : 'loš'}{all && <span className={`line-in block text-base leading-tight ${shift1[i] !== shift2[i] ? 'text-[#a3101c]' : 'font-normal'}`}>1. smena {shift1[i] ? '✓' : '×'}<br />2. smena {shift2[i] ? '✓' : '×'}</span>}</button>)}</div>
      <div aria-live="polite">{all && <Note>Dve smene se ne slažu oko dva keksa.</Note>}</div>
    </Panel>
  );
}

function Photos({ bug }: { bug?: string }) {
  const few = bug === 'imbalance';
  const [lazy, setLazy] = useState(false);
  const items: Biscuit[] = Array.from({ length: 20 }, (_, i) => few ? { damage: i === 13 ? 0.8 : 0 } : { damage: i % 2 ? [0.5, 0.9, 0.7, 1, 0.6][i % 5] : [0, 0.1, 0.05][i % 3], shade: i % 7 === 3 });
  const good = items.filter((c) => !isBad(c)).length;
  return (
    <Panel color={PANEL}>
      <p className="mb-2 font-extrabold">Slike za učenje: dobrih {good}, loših {20 - good}</p>
      <div className="grid grid-cols-5 gap-1.5">{items.map((c, i) => <div key={i} className="rounded-lg border-2 border-[#17203f] py-0.5 transition-colors" style={{ background: !lazy ? '#fff' : isBad(c) ? '#ff9c8c' : '#8be37c' }}><Photo {...c} size={40} /></div>)}</div>
      <div className="mt-3"><Btn color="#6ccfff" pressed={lazy} onClick={() => setLazy(!lazy)}>Probaj AI koji uvek kaže „dobar“</Btn></div>
      <div aria-live="polite" className="min-h-14">{lazy && <Note wrong={few}>Tačno {good} od 20, to je {good * 5}%. {few ? 'A nije našao nijedan loš keks!' : 'Lenj AI više ne prolazi.'}</Note>}</div>
    </Panel>
  );
}

function Labels() {
  const items: Biscuit[] = [{ damage: 0 }, { damage: 0.9 }, { damage: 0.05, shade: true }, { damage: 0.7 }, { damage: 0.1 }, { damage: 0.5 }, { damage: 0 }, { damage: 1 }];
  const [good, setGood] = useState([true, false, false, false, true, true, true, false]);
  const wrong = items.filter((c, i) => good[i] === isBad(c)).length;
  return (
    <Panel color={PANEL}>
      <p className="mb-2 font-extrabold">AI je predložio oznake. Klikni na pogrešne.</p>
      <div className="grid grid-cols-4 gap-2">{items.map((c, i) => <button key={i} onClick={() => setGood(good.map((g, k) => (k === i ? !g : g)))} aria-label={`${describe(c)}${c.shade ? ' u senci' : ''}, oznaka ${good[i] ? 'dobar' : 'loš'}`} className="rounded-xl border-3 border-[#17203f] py-1.5 text-base font-extrabold transition-colors" style={{ background: good[i] ? '#8be37c' : '#ff9c8c' }}><Photo {...c} size={48} />{good[i] ? 'dobar' : 'loš'}</button>)}</div>
      <div aria-live="polite"><Note>{wrong ? `Pogrešnih oznaka: ${wrong}` : 'Sve oznake su tačne. Od njih AI može da uči.'}</Note></div>
    </Panel>
  );
}

function Train({ bug }: { bug?: string }) {
  const cheat = bug === 'memorize';
  const curve = [94, 71, 52, 38, 27, 19, 13, 9, 6, cheat ? 0 : 4];
  const [n, setN] = useState(0);
  const [run, setRun] = useState(false);
  const [fresh, setFresh] = useState(false);
  useEffect(() => {
    if (!run) return;
    if (n >= curve.length) { setRun(false); return; }
    const id = setTimeout(() => setN(n + 1), 320);
    return () => clearTimeout(id);
  }, [run, n, curve.length]);
  const done = !run && n > 0;
  const bar = (name: string, v: number, color: string) => <div className="line-in mt-2"><p className="flex justify-between font-bold"><span>{name}</span><span>{v}%</span></p><div className="h-7 overflow-hidden rounded-full border-3 border-[#17203f] bg-white"><div className="h-full" style={{ width: `${v}%`, background: color }} /></div></div>;
  return (
    <Panel color={PANEL}>
      <p className="mb-2 font-extrabold">Koliko AI greši, krug po krug</p>
      <div className="flex h-32 items-end gap-1.5 border-b-4 border-[#17203f]">{curve.map((v, i) => <span key={i} className="flex-1 rounded-t-lg border-[#17203f] transition-all duration-300" style={{ height: i < n ? `${Math.max(v, 4)}%` : 0, borderWidth: i < n ? '3px 3px 0' : 0, background: v > 40 ? '#ff7a66' : v > 15 ? '#ffd94a' : '#8be37c' }} />)}</div>
      <div className="mt-3 flex flex-wrap gap-2"><Btn color="#ffd94a" disabled={run} onClick={() => { setN(0); setFresh(false); setRun(true); }}>Uči</Btn>{done && <Btn color="#6ccfff" onClick={() => setFresh(true)}>Probaj na novim keksima</Btn>}</div>
      <div aria-live="polite">{done && bar('Slike koje je učio', cheat ? 100 : 96, '#8be37c')}{fresh && bar('Nove slike', cheat ? 62 : 94, cheat ? '#ff7a66' : '#8be37c')}{fresh && <Note wrong={cheat}>{cheat ? 'Naučio je slike napamet, a ne šta je polomljen keks.' : 'Skoro isto dobar i na onome što nikada nije video.'}</Note>}</div>
    </Panel>
  );
}

function Threshold() {
  const [cut, setCut] = useState(70);
  const missed = SCORED.filter((c) => isBad(c) && c.score * 100 < cut).length, wasted = SCORED.filter((c) => !isBad(c) && c.score * 100 >= cut).length;
  return (
    <Panel color={PANEL}>
      <p className="font-extrabold">Koliko je AI siguran da je keks loš?</p>
      <svg viewBox="0 0 400 150" className="mt-1 w-full" role="img" aria-label={`Granica ${cut} odsto`} fontWeight="800" fontSize="15" fill={INK}>
        <rect x="8" y="14" width={Math.max(0, cut * 3.84)} height="106" rx="10" fill="#8be37c" opacity=".7" /><rect x={8 + cut * 3.84} y="14" width={Math.max(0, 384 - cut * 3.84)} height="106" rx="10" fill="#ff9c8c" />
        {SCORED.map((c, i) => <g key={i} transform={`translate(${8 + c.score * 384 > 380 ? 378 : Math.max(26, 8 + c.score * 384)} ${i % 2 ? 90 : 44})`}><Cookie damage={c.damage} />{isBad(c) !== c.score * 100 >= cut && <circle r="26" fill="none" stroke="#c81e2b" strokeWidth="4" strokeDasharray="6 4" />}</g>)}
        <path d={`M${8 + cut * 3.84} 6V128`} stroke={INK} strokeWidth="6" strokeLinecap="round" /><text x="8" y="144">0% dobar</text><text x="392" y="144" textAnchor="end">loš 100%</text>
      </svg>
      <label className="mt-2 block font-bold">Granica: {cut}%<input type="range" min="5" max="95" step="5" value={cut} onChange={(e) => setCut(Number(e.target.value))} className="h-11 w-full accent-[#17203f]" /></label>
      <div className="grid grid-cols-2 gap-2 text-center" aria-live="polite">{([['Loš prošao', missed], ['Dobar bačen', wasted]] as const).map(([k, v]) => <div key={k} className="rounded-xl border-3 border-[#17203f] p-1.5" style={{ background: v ? '#ff9c8c' : '#fff' }}><span className="block">{k}</span><span className="text-2xl font-extrabold">{v}</span></div>)}</div>
    </Panel>
  );
}

function Shadow() {
  const odd: Record<number, [Biscuit, string, string]> = { 11: [{ damage: 0.42 }, 'loš', 'Majstor je u pravu. AI je bio siguran samo 45%.'], 23: [{ damage: 0.6 }, 'dobar', 'AI je u pravu. Kraj smene, majstor je bio umoran.'], 38: [{ damage: 0.36 }, 'dobar', 'Granični slučaj. Treba dopuniti pravilo iz prvog koraka.'] };
  const [open, setOpen] = useState<number | null>(null);
  return (
    <Panel color={PANEL}>
      <p className="mb-2 font-extrabold">50 keksa: AI i majstor, svako za sebe. Klikni na crvene.</p>
      <div className="grid grid-cols-10 items-start gap-1">{Array.from({ length: 50 }, (_, i) => odd[i] ? <button key={i} onClick={() => setOpen(i)} aria-label={`Keks ${i + 1}, ne slažu se`} className="grid aspect-square min-w-0 place-items-center rounded-md border-2 border-[#17203f] bg-[#ff7a66] p-0 text-base leading-none font-extrabold" style={{ outline: open === i ? `3px solid ${INK}` : 'none' }}>×</button> : <span key={i} className="aspect-square rounded-md border-2 border-[#17203f] bg-[#8be37c]" />)}</div>
      <div aria-live="polite" className="min-h-24">{open === null ? <Note>Slažu se 47 od 50 puta.</Note> : <div className="line-in mt-3 flex items-center gap-3"><div className="shrink-0"><Photo {...odd[open][0]} size={64} /></div><p className="leading-snug font-bold">Majstor kaže: {odd[open][1]}. {odd[open][2]}</p></div>}</div>
    </Panel>
  );
}

function Drift() {
  const days = [3, 3, 2, 3, 3, 3, 11, 12, 13, 12];
  const [day, setDay] = useState<number | null>(null);
  return (
    <Panel color={PANEL}>
      <p className="mb-2 font-extrabold">Koliko keksa AI izbacuje svakog dana? Klikni na dan i vidi snimak.</p>
      <div className="flex h-32 items-end gap-1 border-b-4 border-[#17203f]">{days.map((v, i) => <button key={i} aria-label={`Dan ${i + 1}, ${v} odsto`} aria-pressed={day === i} onClick={() => setDay(i)} className="flex h-full flex-1 items-end"><span className="block w-full rounded-t-lg border-3 border-b-0 border-[#17203f] transition-colors" style={{ height: `${v * 7}%`, background: day === i ? '#ffd94a' : v > 5 ? '#ff7a66' : '#6ccfff' }} /></button>)}</div>
      <div className="flex gap-1 text-center text-base font-bold">{days.map((_, i) => <span key={i} className="flex-1">{i + 1}</span>)}</div>
      <div aria-live="polite" className="min-h-24">{day !== null && <div key={day} className="line-in mt-3 flex items-center gap-3"><div className="shrink-0"><Photo damage={day > 5 ? 0 : 0.8} cocoa={day > 5} size={64} /></div><p className="leading-snug font-bold">Dan {day + 1}: izbačeno {days[day]}%. {day > 5 ? 'Ovaj keks je ceo, a AI kaže da je loš.' : 'Izbačen je polomljen keks, kako i treba.'}</p></div>}</div>
    </Panel>
  );
}

const TABS = [['belt', 'Traka'], ['threshold', 'Granica'], ['train', 'Učenje'], ['drift', 'Nadzor']] as const;

function App({ features, bug, finished }: PreviewProps & { finished: boolean }) {
  const now = features[features.length - 1];
  const [tab, setTab] = useState<string>('belt');
  const open = finished ? tab : now;
  return (
    <div>
      {finished && <div className="mb-3 flex flex-wrap gap-1.5">{TABS.map(([id, name]) => <button key={id} aria-pressed={tab === id} onClick={() => setTab(id)} className="min-h-11 rounded-xl border-3 border-[#17203f] px-3 font-extrabold text-[#17203f]" style={{ background: tab === id ? '#ffd94a' : '#fff' }}>{name}</button>)}</div>}
      {open === 'rules' ? <Rules /> : open === 'photos' ? <Photos bug={bug} /> : open === 'labels' ? <Labels /> : open === 'train' ? <Train bug={bug} /> : open === 'threshold' ? <Threshold /> : open === 'shadow' ? <Shadow /> : open === 'drift' ? <Drift /> : <BeltPanel now={finished ? 'belt' : now} bug={bug} whole={finished} />}
    </div>
  );
}

/** The quality check in a cookie factory. Every step and every repaired bug starts fresh. */
export default function InspectorApp(props: PreviewProps) {
  const { features, bug, step, done } = props;
  if (!features.length) return <p className="grid min-h-72 place-items-center text-center text-muted">Još nema sistema.<br />Pošalji prvi zahtev AI-ju.</p>;
  return <App key={`${step}-${bug ?? ''}-${features.length}`} {...props} finished={done} />;
}
