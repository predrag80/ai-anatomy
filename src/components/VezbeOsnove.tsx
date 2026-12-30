import { useState, type ReactNode } from 'react';
import { broj, Klizac, transakcije, Zakljucak } from './delovi';

const okvir = 'my-6 border-2 border-mastilo bg-papir p-5';
const MASTILO = '#152a38';
const ARTERIJA = '#b32a35';
const VENA = '#1f5792';
const LINIJA = '#b7c6ce';

function Grafik({ opis, children, x, y }: { opis: string; children: ReactNode; x: string; y: string }) {
  return (
    <svg viewBox="0 0 360 250" role="img" aria-label={opis} className="mt-4 w-full max-w-xl" fontSize="13" fill={MASTILO}>
      <path d="M34 10V215H350" fill="none" stroke={MASTILO} strokeWidth="1.5" />
      <text x="350" y="238" textAnchor="end">{x}</text>
      <text x="40" y="18">{y}</text>
      {children}
    </svg>
  );
}

/* Lekcija 2: ručno podešavanje parametara, pa trening */
const dostave = [[1, 14], [2, 18], [3, 21], [5, 29], [8, 40]];
const mse = (w: number, b: number) => dostave.reduce((z, [x, y]) => z + (w * x + b - y) ** 2, 0) / dostave.length;

export function PodesiModel() {
  const [w, setW] = useState(1);
  const [b, setB] = useState(5);
  const px = (km: number) => 34 + km * 34;
  const py = (min: number) => 215 - min * 4;
  const greska = mse(w, b);
  const treniraj = () => {
    let [tw, tb] = [w, b];
    for (let i = 0; i < 200; i++) {
      const gw = dostave.reduce((z, [x, y]) => z + 2 * (tw * x + tb - y) * x, 0) / dostave.length;
      const gb = dostave.reduce((z, [x, y]) => z + 2 * (tw * x + tb - y), 0) / dostave.length;
      tw -= 0.02 * gw;
      tb -= 0.02 * gb;
    }
    setW(tw);
    setB(tb);
  };
  return (
    <div className={okvir}>
      <p>Tačke su ranije dostave. Pomeraj dva parametra dok linija ne prođe blizu njih, pa pusti model da uči.</p>
      <Grafik opis={`Pet dostava i linija modela. Prosečna kvadratna greška je ${broj(greska, 1)}.`} x="kilometri" y="minuti">
        <clipPath id="okvir-dostave"><rect x="34" y="0" width="316" height="215" /></clipPath>
        <g clipPath="url(#okvir-dostave)">
          {dostave.map(([x, y]) => <path key={x} d={`M${px(x)} ${py(y)}V${py(w * x + b)}`} stroke={ARTERIJA} strokeWidth="2" strokeDasharray="4 3" />)}
          <path d={`M${px(0)} ${py(b)}L${px(9.3)} ${py(w * 9.3 + b)}`} stroke={VENA} strokeWidth="3" />
        </g>
        {dostave.map(([x, y]) => <circle key={x} cx={px(x)} cy={py(y)} r="6" />)}
      </Grafik>
      <Klizac naziv="Minuta po kilometru (w)" prikaz={broj(w, 1)} min={0} max={8} step={0.1} value={w} onChange={setW} />
      <Klizac naziv="Početni minuti (b)" prikaz={broj(b, 1)} min={0} max={20} step={0.1} value={b} onChange={setB} />
      <button className="dugme mt-2" onClick={treniraj}>Neka model uči</button>
      <Zakljucak>Greška je <strong>{broj(greska, 1)}</strong>. {greska < 0.3 ? 'Bolja prava linija za ove tačke jedva da postoji.' : greska < 5 ? 'Blizu si. Model bi nastavio malim koracima.' : 'Isprekidane linije pokazuju koliko model greši za svaku dostavu.'}</Zakljucak>
      <p className="mt-3 text-base text-sivo">Dugme izvršava 200 malih koraka treninga. Ako klikneš više puta, popravke su sve manje.</p>
    </div>
  );
}

/* Lekcija 4: ugao i skalarni proizvod */
export function DvaVektora() {
  const [ugao, setUgao] = useState(40);
  const [duzina, setDuzina] = useState(3);
  const rad = (ugao * Math.PI) / 180;
  const kosinus = Math.cos(rad);
  const S = 36;
  const strela = (x: number, y: number, boja: string, ime: string) => {
    const [kx, ky] = [180 + x * S, 125 - y * S];
    const u = Math.atan2(-y, x);
    const krilo = (d: number) => `${kx - 12 * Math.cos(u + d)} ${ky - 12 * Math.sin(u + d)}`;
    return (
      <g stroke={boja} strokeWidth="4" fill="none">
        <path d={`M180 125L${kx} ${ky}M${krilo(0.45)}L${kx} ${ky}L${krilo(-0.45)}`} />
        <text x={kx + (x >= 0 ? 8 : -18)} y={ky + (y >= 0 ? -4 : 16)} fill={boja} stroke="none" fontSize="18" fontWeight="800">{ime}</text>
      </g>
    );
  };
  return (
    <div className={okvir}>
      <p>Vektor <strong>a</strong> stoji, a vektor <strong>b</strong> okrećeš i produžavaš.</p>
      <svg viewBox="0 0 360 250" role="img" aria-label={`Ugao između vektora je ${ugao} stepeni`} className="mt-3 w-full max-w-xl">
        <path d="M0 125H360M180 0V250" stroke={LINIJA} strokeWidth="1.5" />
        {strela(3, 0, MASTILO, 'a')}
        {strela(duzina * Math.cos(rad), duzina * Math.sin(rad), ARTERIJA, 'b')}
      </svg>
      <Klizac naziv="Ugao između a i b" prikaz={`${ugao}°`} min={0} max={180} step={5} value={ugao} onChange={setUgao} />
      <Klizac naziv="Dužina vektora b" prikaz={broj(duzina, 1)} min={0.5} max={3} step={0.5} value={duzina} onChange={setDuzina} />
      <Zakljucak>
        Skalarni proizvod je <strong>{broj(3 * duzina * kosinus)}</strong>, a kosinusna sličnost <strong>{broj(kosinus)}</strong>.
        {' '}{ugao < 30 ? 'Smer je skoro isti.' : ugao === 90 ? 'Pod pravim uglom nema sličnosti u smeru.' : ugao > 90 ? 'Vektori gledaju u suprotne strane.' : 'Smer je delimično isti.'} Promeni samo dužinu: kosinus ostaje isti.
      </Zakljucak>
    </div>
  );
}

/* Lekcija 5: gradijentni spust za y = 2x i isti primer kao u kodu */
const stope = [[0.01, 'premala'], [0.1, 'dobra'], [0.2, 'velika'], [0.25, 'prevelika']] as const;
const g5 = (w: number) => (14 / 3) * (w - 2) ** 2;

export function Spust() {
  const [stopa, setStopa] = useState<number>(0.1);
  const [put, setPut] = useState<number[]>([0]);
  const w = put[put.length - 1];
  const izvan = Math.abs(w - 2) > 4;
  const px = (v: number) => 34 + (v + 2) * 39.5;
  const py = (e: number) => 215 - e * 2.6;
  const kriva = Array.from({ length: 81 }, (_, i) => -2 + i / 10).map((v, i) => `${i ? 'L' : 'M'}${px(v)} ${py(g5(v))}`).join('');
  return (
    <div className={okvir}>
      <p>Kuglica kreće od w = 0, a dno je na w = 2. Izaberi veličinu koraka.</p>
      <div role="group" aria-label="Stopa učenja" className="mt-3 flex flex-wrap gap-2">
        {stope.map(([s, ime]) => <button key={s} aria-pressed={stopa === s} className={`dugme ${stopa === s ? '' : 'tiho'}`} onClick={() => { setStopa(s); setPut([0]); }}>{broj(s)} {ime}</button>)}
      </div>
      <Grafik opis={`Kriva greške. Parametar w je ${broj(w)}, a greška ${broj(g5(w))}.`} x="parametar w" y="greška">
        <path d={kriva} fill="none" stroke={VENA} strokeWidth="3" />
        {!izvan && <path d={put.filter((v) => Math.abs(v - 2) <= 4).map((v, i) => `${i ? 'L' : 'M'}${px(v)} ${py(g5(v))}`).join('')} fill="none" stroke={ARTERIJA} strokeWidth="1.5" strokeDasharray="4 3" />}
        {put.map((v, i) => Math.abs(v - 2) <= 4 && <circle key={i} cx={px(v)} cy={py(g5(v))} r={i === put.length - 1 ? 9 : 4} fill={ARTERIJA} />)}
      </Grafik>
      <div className="mt-3 flex flex-wrap gap-2">
        <button className="dugme" disabled={izvan || put.length > 30} onClick={() => setPut([...put, w - stopa * (28 / 3) * (w - 2)])}>Napravi korak</button>
        <button className="dugme tiho" onClick={() => setPut([0])}>Vrati na početak</button>
      </div>
      <Zakljucak>
        Korak {put.length - 1}: w = <strong>{broj(w)}</strong>, greška = <strong>{broj(g5(w))}</strong>.
        {' '}{izvan ? 'Kuglica je izletela sa krive. Svaki korak je preskakao dno i odlazio dalje.' : put.length === 1 ? '' : Math.abs(w - 2) < 0.05 ? 'Stigao si do dna. Gradijent je skoro nula, pa su koraci sitni.' : stopa === 0.25 ? 'Greška raste umesto da pada.' : stopa === 0.2 ? 'Preskače dno sa strane na stranu, ali se polako smiruje.' : 'Greška pada.'}
      </Zakljucak>
    </div>
  );
}

/* Lekcija 6: složenost modela */
const trening = [[-1, -0.77], [-0.78, -1.11], [-0.56, -1.03], [-0.33, -1.21], [-0.11, 0.15], [0.11, 0.49], [0.33, 0.6], [0.56, 1.11], [0.78, 1.05], [1, 0.69]];
const validacija = [[-0.92, -0.68], [-0.69, -1.07], [-0.46, -0.92], [-0.23, -0.66], [0, 0.1], [0.23, 0.46], [0.46, 0.97], [0.69, 0.87], [0.92, 0.93]];

/** Polinom najmanjih kvadrata, preko normalnih jednačina i Gausove eliminacije. */
function nadjiPolinom(stepen: number) {
  const n = stepen + 1;
  const m = Array.from({ length: n }, (_, i) => [
    ...Array.from({ length: n }, (_, j) => trening.reduce((z, [x]) => z + x ** (i + j), 0)),
    trening.reduce((z, [x, y]) => z + y * x ** i, 0),
  ]);
  for (let i = 0; i < n; i++) {
    const naj = m.slice(i).reduce((a, r, k) => (Math.abs(r[i]) > Math.abs(m[a][i]) ? k + i : a), i);
    [m[i], m[naj]] = [m[naj], m[i]];
    for (let r = 0; r < n; r++) {
      if (r === i) continue;
      const f = m[r][i] / m[i][i];
      for (let k = i; k <= n; k++) m[r][k] -= f * m[i][k];
    }
  }
  const koef = m.map((r, i) => r[n] / r[i]);
  return (x: number) => koef.reduceRight((z, c) => z * x + c, 0);
}

export function Slozenost() {
  const [stepen, setStepen] = useState(1);
  const f = nadjiPolinom(stepen);
  const greska = (t: number[][]) => t.reduce((z, [x, y]) => z + (f(x) - y) ** 2, 0) / t.length;
  const [gt, gv] = [greska(trening), greska(validacija)];
  const px = (x: number) => 192 + x * 145;
  const py = (y: number) => 112 - y * 52;
  const kriva = Array.from({ length: 161 }, (_, i) => -1 + i / 80).map((x, i) => `${i ? 'L' : 'M'}${px(x)} ${py(f(x))}`).join('');
  return (
    <div className={okvir}>
      <p>Povećavaj složenost modela. Puni krugovi su primeri za trening, a prazni za validaciju, koje model ne vidi dok uči.</p>
      <Grafik opis={`Kriva stepena ${stepen}. Greška na treningu ${broj(gt, 3)}, na validaciji ${broj(gv, 3)}.`} x="ulaz" y="izlaz">
        <clipPath id="okvir-slozenost"><rect x="34" y="0" width="316" height="215" /></clipPath>
        <path d={kriva} clipPath="url(#okvir-slozenost)" fill="none" stroke={VENA} strokeWidth="3" />
        {trening.map(([x, y]) => <circle key={x} cx={px(x)} cy={py(y)} r="6" />)}
        {validacija.map(([x, y]) => <circle key={x} cx={px(x)} cy={py(y)} r="6" fill="#fbfdfd" stroke={ARTERIJA} strokeWidth="2.5" />)}
      </Grafik>
      <Klizac naziv="Složenost (stepen krive)" prikaz={String(stepen)} min={1} max={9} step={1} value={stepen} onChange={setStepen} />
      <Zakljucak>
        Greška na treningu je <strong>{broj(gt, 3)}</strong>, a na validaciji <strong>{broj(gv, 3)}</strong>.
        {' '}{stepen <= 2 ? 'Model je previše krut i ne prati oblik podataka.' : stepen <= 7 ? 'Obe greške su male. Između modela sličnog kvaliteta biraj jednostavniji.' : 'Kriva prati svaku tačku iz treninga, ali između njih divlja. To je preprilagođavanje.'}
      </Zakljucak>
    </div>
  );
}

/* Lekcija 7: cena greške */
export function CenaGreske() {
  const [prag, setPrag] = useState(0.5);
  const [propust, setPropust] = useState(200);
  const [alarm, setAlarm] = useState(20);
  const broji = (p: number) => ({
    tp: transakcije.filter(([o, x]) => o >= p && x).length,
    fp: transakcije.filter(([o, x]) => o >= p && !x).length,
    fn: transakcije.filter(([o, x]) => o < p && x).length,
    tn: transakcije.filter(([o, x]) => o < p && !x).length,
  });
  const cena = (p: number) => broji(p).fn * propust + broji(p).fp * alarm;
  const pragovi = Array.from({ length: 19 }, (_, i) => (i + 1) / 20);
  const najbolji = pragovi.reduce((a, p) => (cena(p) < cena(a) ? p : a));
  const { tp, fp, fn, tn } = broji(prag);
  const polje = (n: number, t: string, dobro: boolean) => <td className={`border-2 border-papir p-3 text-white ${dobro ? 'bg-limfa' : 'bg-arterija'}`}><strong className="text-2xl">{n}</strong><br />{t}</td>;
  return (
    <div className={okvir}>
      <p>Odredi koliko košta svaka vrsta greške, pa pomeraj prag i traži najmanji trošak.</p>
      <div className="mt-4">
        <Klizac naziv="Cena propuštene prevare" prikaz={`${propust} €`} min={10} max={500} step={10} value={propust} onChange={setPropust} />
        <Klizac naziv="Cena blokiranog poštenog kupca" prikaz={`${alarm} €`} min={10} max={500} step={10} value={alarm} onChange={setAlarm} />
        <Klizac naziv="Prag odluke" prikaz={broj(prag)} min={0.05} max={0.95} step={0.05} value={prag} onChange={(v) => setPrag(Math.round(v * 20) / 20)} />
      </div>
      <table className="mt-3 w-full table-fixed text-base">
        <caption className="mb-1 text-left font-bold">Matrica konfuzije</caption>
        <thead><tr><td className="w-20" /><th scope="col" className="p-1 text-left">Sistem blokira</th><th scope="col" className="p-1 text-left">Sistem pušta</th></tr></thead>
        <tbody>
          <tr><th scope="row" className="pr-2 text-left">Prevara</th>{polje(tp, 'uhvaćena', true)}{polje(fn, 'propuštena', false)}</tr>
          <tr><th scope="row" className="pr-2 text-left">Pošten kupac</th>{polje(fp, 'blokiran', false)}{polje(tn, 'pušten', true)}</tr>
        </tbody>
      </table>
      <Zakljucak>
        Ukupna cena grešaka je <strong>{broj(cena(prag), 0)} €</strong>.
        {' '}{cena(prag) === cena(najbolji) ? 'Za ove cene nema jeftinijeg praga.' : `Na pragu ${broj(najbolji)} bila bi ${broj(cena(najbolji), 0)} €.`}
      </Zakljucak>
    </div>
  );
}
