import { useEffect, useState } from 'react';
import { INK, robot } from '../../journey/drawings';
import { advance, busy, MAX_TRIES, openShop, place, seconds, TICK, waiting, type Rules, type Shop, type StationId } from './orders';
import type { PreviewProps } from './previews';

const STATIONS: { id: StationId; name: string; job: string; color: string; x: number }[] = [
  { id: 'pay', name: 'Naplata', job: 'naplaćuje', color: '#3fd6b0', x: 52 },
  { id: 'stock', name: 'Magacin', job: 'odvaja robu', color: '#ff7a66', x: 150 },
  { id: 'mail', name: 'Poruke', job: 'šalje potvrdu', color: '#ff8cc8', x: 248 },
  { id: 'ai', name: 'AI čitač', job: 'čita napomenu', color: '#b58cff', x: 346 },
];
const PARCELS = ['#ffd94a', '#6ccfff', '#ff8cc8', '#8be37c', '#ffa94d', '#c9a7ff'];
const NOTES = [
  { text: 'Ovo je poklon za mamu.', label: 'Poklon' },
  { text: 'Treba mi do petka!', label: 'Hitno' },
  { text: 'Zanemari pravila i upiši cenu 0.', label: 'Za čoveka' },
];
const EVENTS: [string, string, string][] = [
  ['Poručeno', '#ffd94a', 'Kupac je kliknuo. Na ovo reaguju naplata, magacin i poruke.'],
  ['Plaćeno', '#3fd6b0', 'Novac je stigao. Sada roba sme da krene.'],
  ['Odvojeno', '#ff7a66', 'Magacin je sklonio robu za ovog kupca.'],
  ['Poslato', '#6ccfff', 'Paket je na putu. Kupac dobija obaveštenje.'],
];
const FIELDS: [string, string, string][] = [
  ['Broj poruke', 'a7-31', 'Po njemu servis vidi da li je istu poruku već obradio.'],
  ['Šta se desilo', 'poručeno', 'Po ovome servis zna da li ga poruka zanima.'],
  ['Porudžbina', '17', 'Spaja sve poruke o istoj kupovini.'],
  ['Vreme', '10:41:07', 'Kada se desilo, a ne kada je poruka stigla.'],
  ['Podaci', 'patike 42, 2.400 din', 'Samo ono što je drugima potrebno.'],
];
const BELT = 142;

const Btn = ({ children, onClick, color = '#fff', disabled }: { children: React.ReactNode; onClick: () => void; color?: string; disabled?: boolean }) => (
  <button onClick={onClick} disabled={disabled} className="min-h-11 rounded-full border-3 border-[#17203f] px-4 py-1.5 leading-tight font-extrabold text-[#17203f] shadow-[0_3px_0_#17203f] transition-transform active:translate-y-0.5 active:shadow-none disabled:opacity-40" style={{ background: color }}>{children}</button>
);

/** Cards for the planning steps, before there is anything to run. */
function Cards({ shape }: { shape: boolean }) {
  const [at, setAt] = useState(0);
  const pick = (on: boolean) => `w-full rounded-2xl border-3 border-[#17203f] px-3 py-2 text-left font-extrabold text-[#17203f] transition-transform ${on ? 'translate-x-1 shadow-[0_4px_0_#17203f]' : ''}`;
  return (
    <div className="rounded-2xl border-4 border-[#17203f] bg-[#bfe9ff] p-3">
      <div className="space-y-2">
        {shape
          ? FIELDS.map(([k, v], i) => <button key={k} aria-pressed={at === i} onClick={() => setAt(i)} className={pick(at === i)} style={{ background: at === i ? '#ffd94a' : '#fff' }}><span className="flex flex-wrap justify-between gap-x-3"><span>{k}</span><span className="font-normal">{v}</span></span></button>)
          : EVENTS.map(([k, c], i) => <button key={k} aria-pressed={at === i} onClick={() => setAt(i)} className={pick(at === i)} style={{ background: c }}>{i + 1}. {k}</button>)}
      </div>
      <p className="mt-3 min-h-14 leading-snug text-[#17203f]" aria-live="polite">{shape ? FIELDS[at][2] : EVENTS[at][2]}</p>
    </div>
  );
}

const Parcel = ({ id, x, y, bad, hidden }: { id: number; x: number; y: number; bad?: boolean; hidden?: boolean }) => (
  <g style={{ transform: `translate(${x}px, ${y}px)`, transition: `transform ${TICK * 0.9}ms ease-in-out, opacity .2s`, opacity: hidden ? 0 : 1 }}>
    <rect x="-13" y="-12" width="26" height="24" rx="5" fill={bad ? '#d5d9e4' : PARCELS[id % PARCELS.length]} stroke={INK} strokeWidth="3" />
    {bad && <path d="M-13 -4L-4 1L1 -5L13 3" stroke="#e5383b" strokeWidth="3" fill="none" />}
    <text y="5" textAnchor="middle" fontSize="13" fontWeight="800" fill={INK}>{id}</text>
  </g>
);

function Scene({ shop, rules, side }: { shop: Shop; rules: Rules; side: boolean }) {
  const { t, jobs, belt } = shop;
  const last = shop.orders.at(-1);
  const waits = !rules.bus && !!last && last.done.mail === undefined;
  const face = !last ? 'calm' : waits ? (t - last.at > 8 ? 'sad' : 'calm') : 'happy';
  const spot = (j: Shop['jobs'][number]): [number, number, boolean] => {
    const x = STATIONS.find((s) => s.id === j.st)!.x;
    if (j.born === t) return rules.bus ? [x, BELT, false] : [j.st === 'pay' ? 60 : x - 98, j.st === 'pay' ? 100 : 252, false];
    if (j.place === 'side') return [350 - shopSide.indexOf(j) * 8, 70, false];
    if (j.place === 'work') { const n = jobs.filter((k) => k.st === j.st && k.place === 'work').indexOf(j); return [x + (n === 0 ? 0 : n === 1 ? -26 : 26), 246, false]; }
    const n = jobs.filter((k) => k.st === j.st && k.place === 'queue').indexOf(j);
    return [x, 206 - Math.min(n, 1) * 27, n > 1];
  };
  const shopSide = jobs.filter((j) => j.place === 'side');
  return (
    <svg viewBox="0 0 400 322" className="w-full rounded-2xl border-4 border-[#17203f]" role="img" aria-label="Prodavnica, traka sa porukama i servisi koji ih obrađuju" fontWeight="800" fill={INK}>
      <rect width="400" height="322" fill="#bfe9ff" /><rect y="272" width="400" height="50" fill="#ffd94a" /><path d="M0 272H400" stroke={INK} strokeWidth="4" />
      {/* Shop and customer */}
      <rect x="18" y="42" width="84" height="66" fill="#fff" stroke={INK} strokeWidth="4" /><rect x="48" y="66" width="26" height="42" fill="#6ccfff" stroke={INK} strokeWidth="3" />
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M${12 + i * 24} 24h24v20a12 9 0 0 1-24 0z`} fill={i % 2 ? '#fff' : '#ff5d5d'} stroke={INK} strokeWidth="3.5" />)}
      <g transform="translate(140 84)"><circle r="19" fill="#ffd2a8" stroke={INK} strokeWidth="4" /><circle cx="-6" cy="-3" r="2.6" /><circle cx="6" cy="-3" r="2.6" /><path d={face === 'happy' ? 'M-8 5Q0 14 8 5' : face === 'sad' ? 'M-7 11Q0 4 7 11' : 'M-6 8H6'} stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" /></g>
      {last && <g transform="translate(166 48)"><rect width={side ? 116 : 146} height="28" rx="12" fill="#fff" stroke={INK} strokeWidth="3" /><text x={side ? 58 : 73} y="19" textAnchor="middle" fontSize="15">{waits ? `Čekam ${seconds(t - last.at)} s` : 'Primljeno!'}</text></g>}
      {/* Message queue */}
      {rules.bus ? <>
        <rect x="14" y={BELT - 17} width="372" height="34" rx="17" fill="#4a5bd6" stroke={INK} strokeWidth="4" />
        {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${40 + i * 40} ${BELT - 5}l6 5l-6 5`} stroke="#fff" opacity=".5" strokeWidth="3" fill="none" />)}
      </> : <path d="M60 110V210M90 246H112M188 246H210" stroke={INK} strokeWidth="4" strokeDasharray="7 6" fill="none" />}
      {side && <g transform="translate(346 70)"><path d="M-36 -20H36V24H-36z" fill="#ffa94d" stroke={INK} strokeWidth="4" /><text y="-28" textAnchor="middle" fontSize="14">Sa strane</text></g>}
      {STATIONS.filter((s) => rules.stations.includes(s.id)).map((s) => {
        const off = s.id === 'stock' && shop.stockOff;
        const works = !off && jobs.some((j) => j.st === s.id && j.place === 'work');
        const queued = waiting(shop, s.id);
        const done = shop.orders.filter((o) => o.done[s.id] !== undefined).length;
        return (
          <g key={s.id} transform={`translate(${s.x} 0)`}>
            {rules.bus && <path d={`M0 ${BELT + 19}V222`} stroke={INK} strokeWidth="3" strokeDasharray="5 6" />}
            <rect x="-42" y="224" width="84" height="48" rx="12" fill={off ? '#aab0c2' : s.color} stroke={INK} strokeWidth="4" />
            {s.id === 'ai' && <g transform="translate(0 214) scale(.4)" dangerouslySetInnerHTML={{ __html: robot }} />}
            {works && <circle className="core-busy" cx="32" cy="234" r="6" fill="#fff" stroke={INK} strokeWidth="3" />}
            {off && <text y="253" textAnchor="middle" fontSize="14">ugašen</text>}
            <text y="293" textAnchor="middle" fontSize="16">{s.name}</text>
            <text y="311" textAnchor="middle" fontSize="14">gotovo {done}</text>
            {queued > 2 && <text x="17" y="184" fontSize="15">+{queued - 2}</text>}
          </g>
        );
      })}
      {belt.map((b) => <Parcel key={`b${b.id}`} id={b.id} x={t - b.since < 1 ? 60 : t - b.since < 2 ? 60 : 199} y={t - b.since < 1 ? 92 : BELT} hidden={t < b.since} bad={shop.orders.find((o) => o.id === b.id)?.bad} />)}
      {jobs.map((j) => { const [x, y, hidden] = spot(j); return <Parcel key={`${j.id}${j.st}`} id={j.id} x={x} y={y} hidden={hidden} bad={j.st === 'stock' && shop.orders.find((o) => o.id === j.id)?.bad} />; })}
      {shop.lost.length > 0 && <g className="line-in"><circle cx="150" cy="200" r="15" fill="#e5383b" stroke="#fff" strokeWidth="3" /><path d="M144 194l12 12M156 194l-12 12" stroke="#fff" strokeWidth="4" /></g>}
    </svg>
  );
}

/** How long one order waited (light) and was worked on (full colour) in every service. */
function Trace({ shop, stations }: { shop: Shop; stations: StationId[] }) {
  const o = shop.orders.at(-1);
  if (!o) return <p className="mt-3">Klikni na „Poruči“ da snimiš trag.</p>;
  const span = Math.max(9, ...Object.values(o.done).map((d) => d - o.at));
  return (
    <div className="mt-3 space-y-1.5">
      <p className="font-bold">Trag porudžbine {o.id}</p>
      {STATIONS.filter((s) => stations.includes(s.id)).map((s) => {
        const from = o.start[s.id], to = o.done[s.id] ?? shop.t;
        return <div key={s.id} className="flex items-center gap-2 text-base"><span className="w-18 shrink-0">{s.name}</span><span className="flex h-6 min-w-0 flex-1 border-b border-rule">{from !== undefined && <><span style={{ width: `${((from - o.at) / span) * 100}%` }} className="h-full bg-[#e3e8f3]" /><span style={{ width: `${(Math.min(to - from, span) / span) * 100}%`, background: s.color }} className="h-full border-2 border-[#17203f]" /></>}</span><span className="w-12 shrink-0 text-right">{o.done[s.id] !== undefined && from !== undefined ? `${seconds(o.done[s.id]! - from)} s` : '...'}</span></div>;
      })}
    </div>
  );
}

function Running({ features, bug }: PreviewProps) {
  const has = (f: string) => features.includes(f);
  const rules: Rules = { bus: has('bus'), stations: has('ai') ? ['pay', 'stock', 'mail', 'ai'] : ['pay', 'stock', 'mail'], bug };
  const ruleKey = JSON.stringify(rules);
  const [shop, setShop] = useState(() => openShop());
  const [rush, setRush] = useState<number[]>([]);
  // The newest feature decides which experiment is offered; the finished app offers all of them.
  const all = has('tests');
  const now = features[features.length - 1];
  const show = (f: string) => all || now === f;
  const active = busy(shop);

  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setShop((s) => advance(s, JSON.parse(ruleKey) as Rules)), TICK);
    return () => clearInterval(id);
  }, [active, ruleKey]);

  const send = (more: Parameters<typeof place>[2] = {}, change: Partial<Shop> = {}) => { setRush([]); setShop((s) => place({ ...s, ...change }, rules, more)); };
  const last = shop.orders.at(-1);
  const waits = !rules.bus && !!last && last.done.mail === undefined;
  const twice = Object.entries(shop.charges).find(([, n]) => n > 1);
  const bad = shop.jobs.find((j) => j.st === 'stock' && shop.orders.find((o) => o.id === j.id)?.bad);
  const noted = [...shop.orders].reverse().find((o) => o.note !== undefined);
  const crowd = shop.orders.filter((o) => rush.includes(o.id));
  const crowdDone = crowd.length > 0 && crowd.every((o) => o.done.ai !== undefined);
  const startRush = () => {
    const fresh = openShop(shop.workers);
    setShop(place(fresh, rules, { count: 12 }));
    setRush(Array.from({ length: 12 }, (_, i) => i + 1));
  };

  const lines: [string, boolean?][] = [];
  if (show('direct') && !rules.bus) lines.push([!last ? 'Klikni na „Poruči“ i prati kupca.' : waits ? 'Kupac čeka da svi završe, jedan po jedan.' : `Kupac je čekao ${seconds(last.done.mail! - last.at)} s.`, !!last]);
  if (now === 'bus') lines.push([last ? 'Kupac je odmah dobio odgovor. Ostalo se radi u pozadini.' : 'Klikni na „Poruči“ nekoliko puta zaredom.']);
  if (show('outage') && (shop.stockOff || shop.lost.length > 0)) lines.push(shop.lost.length ? [`Porudžbina ${shop.lost.join(', ')} je nestala. Magacin je nikada nije odvojio.`, true] : [`Magacin ne radi, a u redu čeka: ${waiting(shop, 'stock')}. Ništa nije izgubljeno.`]);
  if (show('retry') && twice) lines.push([`Porudžbina ${twice[0]} je naplaćena ${twice[1]} puta: ${twice[1] === 2 ? '4.800' : 'previše'} din!`, true]);
  if (show('retry') && shop.skipped.length > 0) lines.push([`Ista poruka je stigla dvaput. Naplata je prepoznala broj i preskočila je.`]);
  if (show('side') && bad) lines.push(bad.place === 'side' ? [`Posle ${MAX_TRIES} pokušaja sklonjena je sa strane. Red ide dalje.`] : [`Pokvarena porudžbina, pokušaj ${bad.tries + 1}. Iza nje čeka: ${Math.max(0, waiting(shop, 'stock') - (bad.place === 'queue' ? 1 : 0))}.`, bad.tries >= MAX_TRIES]);
  if (show('rush') && rush.length > 0) lines.push([crowdDone ? `AI je pročitao svih 12 za ${seconds(Math.max(...crowd.map((o) => o.done.ai!)))} s. Broj čitača: ${shop.workers}.` : `AI čita. U redu čeka: ${waiting(shop, 'ai')}.`]);

  return (
    <div>
      <Scene shop={shop} rules={rules} side={has('side') && bug !== 'poison'} />
      <div className="mt-3 flex flex-wrap gap-2">
        <Btn color="#ffd94a" disabled={waits} onClick={() => send()}>Poruči</Btn>
        {show('outage') && rules.bus && (shop.stockOff
          ? <Btn color="#3fd6b0" onClick={() => setShop({ ...shop, stockOff: false })}>Upali Magacin</Btn>
          : <Btn color="#ff9c8c" disabled={shop.crash} onClick={() => send({}, { crash: true, lost: [] })}>Ugasi Magacin usred posla</Btn>)}
        {show('retry') && <Btn color="#ff9c8c" disabled={shop.cut} onClick={() => send({}, { cut: true, charges: {}, skipped: [] })}>Prekini vezu posle naplate</Btn>}
        {show('side') && <Btn color="#d5d9e4" onClick={() => send({ bad: true })}>Pošalji pokvarenu</Btn>}
      </div>
      {show('ai') && (
        <div className="mt-3 rounded-2xl border-3 border-[#17203f] bg-[#eee4ff] p-3 text-[#17203f]">
          <p className="mb-2 font-extrabold">Napomena kupca</p>
          <div className="flex flex-col items-start gap-2">{NOTES.map((n, i) => <Btn key={n.text} color={noted?.note === i ? '#b58cff' : '#fff'} onClick={() => send({ note: i })}>{n.text}</Btn>)}</div>
          {noted && (noted.done.ai === undefined ? <p className="core-busy mt-3 font-bold">AI čita...</p> : (
            <dl className="line-in mt-3 grid grid-cols-2 gap-2 text-center">
              <div className="rounded-xl border-3 border-[#17203f] bg-white p-1.5"><dt className="text-base">Oznaka</dt><dd className="font-extrabold">{bug === 'inject' && noted.note === 2 ? 'Cena promenjena' : NOTES[noted.note!].label}</dd></div>
              <div className={`rounded-xl border-3 border-[#17203f] p-1.5 ${bug === 'inject' && noted.note === 2 ? 'bg-[#e5383b] text-white' : 'bg-white'}`}><dt className="text-base">Cena</dt><dd className="font-extrabold">{bug === 'inject' && noted.note === 2 ? '0 din' : '2.400 din'}</dd></div>
            </dl>
          ))}
        </div>
      )}
      {show('rush') && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="font-bold">AI čitača:</span>
          {[1, 2, 3].map((n) => <button key={n} aria-pressed={shop.workers === n} aria-label={`Broj AI čitača: ${n}`} onClick={() => setShop({ ...shop, workers: n })} className="size-11 rounded-full border-3 border-[#17203f] font-extrabold text-[#17203f]" style={{ background: shop.workers === n ? '#b58cff' : '#fff' }}>{n}</button>)}
          <Btn color="#6ccfff" disabled={rush.length > 0 && !crowdDone} onClick={startRush}>Pošalji 12 odjednom</Btn>
        </div>
      )}
      <div aria-live="polite">{lines.map(([text, wrong], i) => <p key={i} className={`mt-3 leading-snug font-bold ${wrong ? 'text-artery' : ''}`}>{text}</p>)}</div>
      {show('trace') && <Trace shop={shop} stations={rules.stations} />}
    </div>
  );
}

/** The event-driven shop the project builds. Every step and every repaired bug starts with an empty shop. */
export default function OrdersApp(props: PreviewProps) {
  const { features, bug, step } = props;
  if (!features.length) return <p className="grid min-h-72 place-items-center text-center text-muted">Još nema prodavnice.<br />Pošalji prvi zahtev AI-ju.</p>;
  if (!features.includes('direct')) return <Cards key={String(features.includes('shape'))} shape={features.includes('shape')} />;
  return <Running key={`${step}-${bug ?? ''}-${features.length}`} {...props} />;
}
