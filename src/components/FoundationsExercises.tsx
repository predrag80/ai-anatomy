import { useState, type ReactNode } from 'react';
import { formatNumber, Slider, transactions, Conclusion } from './shared';

const panelClass = 'my-6 border-2 border-ink bg-paper p-5';
const INK = '#152a38';
const ARTERY = '#b32a35';
const VEIN = '#1f5792';
const RULE = '#b7c6ce';

function Chart({ description, children, x, y }: { description: string; children: ReactNode; x: string; y: string }) {
  return (
    <svg viewBox="0 0 360 250" role="img" aria-label={description} className="mt-4 w-full max-w-xl" fontSize="13" fill={INK}>
      <path d="M34 10V215H350" fill="none" stroke={INK} strokeWidth="1.5" />
      <text x="350" y="238" textAnchor="end">{x}</text>
      <text x="40" y="18">{y}</text>
      {children}
    </svg>
  );
}

/* Lesson 2: tune the parameters by hand, then train */
const deliveries = [[1, 14], [2, 18], [3, 21], [5, 29], [8, 40]];
const mse = (w: number, b: number) => deliveries.reduce((z, [x, y]) => z + (w * x + b - y) ** 2, 0) / deliveries.length;

export function FitModel() {
  const [w, setW] = useState(1);
  const [b, setB] = useState(5);
  const px = (km: number) => 34 + km * 34;
  const py = (min: number) => 215 - min * 4;
  const error = mse(w, b);
  const train = () => {
    let [nextW, nextB] = [w, b];
    for (let i = 0; i < 200; i++) {
      const gradW = deliveries.reduce((z, [x, y]) => z + 2 * (nextW * x + nextB - y) * x, 0) / deliveries.length;
      const gradB = deliveries.reduce((z, [x, y]) => z + 2 * (nextW * x + nextB - y), 0) / deliveries.length;
      nextW -= 0.02 * gradW;
      nextB -= 0.02 * gradB;
    }
    setW(nextW);
    setB(nextB);
  };
  return (
    <div className={panelClass}>
      <p>Tačke su ranije dostave. Pomeraj dva parametra dok linija ne prođe blizu njih, pa pusti model da uči.</p>
      <Chart description={`Pet dostava i linija modela. Prosečna kvadratna greška je ${formatNumber(error, 1)}.`} x="kilometri" y="minuti">
        <clipPath id="delivery-clip"><rect x="34" y="0" width="316" height="215" /></clipPath>
        <g clipPath="url(#delivery-clip)">
          {deliveries.map(([x, y]) => <path key={x} d={`M${px(x)} ${py(y)}V${py(w * x + b)}`} stroke={ARTERY} strokeWidth="2" strokeDasharray="4 3" />)}
          <path d={`M${px(0)} ${py(b)}L${px(9.3)} ${py(w * 9.3 + b)}`} stroke={VEIN} strokeWidth="3" />
        </g>
        {deliveries.map(([x, y]) => <circle key={x} cx={px(x)} cy={py(y)} r="6" />)}
      </Chart>
      <Slider name="Minuta po kilometru (w)" display={formatNumber(w, 1)} min={0} max={8} step={0.1} value={w} onChange={setW} />
      <Slider name="Početni minuti (b)" display={formatNumber(b, 1)} min={0} max={20} step={0.1} value={b} onChange={setB} />
      <button className="btn mt-2" onClick={train}>Neka model uči</button>
      <Conclusion>Greška je <strong>{formatNumber(error, 1)}</strong>. {error < 0.3 ? 'Bolja prava linija za ove tačke jedva da postoji.' : error < 5 ? 'Blizu si. Model bi nastavio malim koracima.' : 'Isprekidane linije pokazuju koliko model greši za svaku dostavu.'}</Conclusion>
      <p className="mt-3 text-base text-muted">Dugme izvršava 200 malih koraka treninga. Ako klikneš više puta, popravke su sve manje.</p>
    </div>
  );
}

/* Lesson 4: angle and dot product */
export function TwoVectors() {
  const [angle, setAngle] = useState(40);
  const [length, setLength] = useState(3);
  const radians = (angle * Math.PI) / 180;
  const cosine = Math.cos(radians);
  const S = 36;
  const arrow = (x: number, y: number, color: string, label: string) => {
    const [tipX, tipY] = [180 + x * S, 125 - y * S];
    const u = Math.atan2(-y, x);
    const arrowHead = (d: number) => `${tipX - 12 * Math.cos(u + d)} ${tipY - 12 * Math.sin(u + d)}`;
    return (
      <g stroke={color} strokeWidth="4" fill="none">
        <path d={`M180 125L${tipX} ${tipY}M${arrowHead(0.45)}L${tipX} ${tipY}L${arrowHead(-0.45)}`} />
        <text x={tipX + (x >= 0 ? 8 : -18)} y={tipY + (y >= 0 ? -4 : 16)} fill={color} stroke="none" fontSize="18" fontWeight="800">{label}</text>
      </g>
    );
  };
  return (
    <div className={panelClass}>
      <p>Vektor <strong>a</strong> stoji, a vektor <strong>b</strong> okrećeš i produžavaš.</p>
      <svg viewBox="0 0 360 250" role="img" aria-label={`Ugao između vektora je ${angle} stepeni`} className="mt-3 w-full max-w-xl">
        <path d="M0 125H360M180 0V250" stroke={RULE} strokeWidth="1.5" />
        {arrow(3, 0, INK, 'a')}
        {arrow(length * Math.cos(radians), length * Math.sin(radians), ARTERY, 'b')}
      </svg>
      <Slider name="Ugao između a i b" display={`${angle}°`} min={0} max={180} step={5} value={angle} onChange={setAngle} />
      <Slider name="Dužina vektora b" display={formatNumber(length, 1)} min={0.5} max={3} step={0.5} value={length} onChange={setLength} />
      <Conclusion>
        Skalarni proizvod je <strong>{formatNumber(3 * length * cosine)}</strong>, a kosinusna sličnost <strong>{formatNumber(cosine)}</strong>.
        {' '}{angle < 30 ? 'Smer je skoro isti.' : angle === 90 ? 'Pod pravim uglom nema sličnosti u smeru.' : angle > 90 ? 'Vektori gledaju u suprotne strane.' : 'Smer je delimično isti.'} Promeni samo dužinu: kosinus ostaje isti.
      </Conclusion>
    </div>
  );
}

/* Lesson 5: gradient descent for y = 2x, the same example as in the code */
const rates = [[0.01, 'premala'], [0.1, 'dobra'], [0.2, 'velika'], [0.25, 'prevelika']] as const;
const lossAt = (w: number) => (14 / 3) * (w - 2) ** 2;

export function GradientDescent() {
  const [rate, setRate] = useState<number>(0.1);
  const [trail, setTrail] = useState<number[]>([0]);
  const w = trail[trail.length - 1];
  const outOfRange = Math.abs(w - 2) > 4;
  const px = (v: number) => 34 + (v + 2) * 39.5;
  const py = (e: number) => 215 - e * 2.6;
  const curve = Array.from({ length: 81 }, (_, i) => -2 + i / 10).map((v, i) => `${i ? 'L' : 'M'}${px(v)} ${py(lossAt(v))}`).join('');
  return (
    <div className={panelClass}>
      <p>Kuglica kreće od w = 0, a dno je na w = 2. Izaberi veličinu koraka.</p>
      <div role="group" aria-label="Stopa učenja" className="mt-3 flex flex-wrap gap-2">
        {rates.map(([s, label]) => <button key={s} aria-pressed={rate === s} className={`btn ${rate === s ? '' : 'quiet'}`} onClick={() => { setRate(s); setTrail([0]); }}>{formatNumber(s)} {label}</button>)}
      </div>
      <Chart description={`Kriva greške. Parametar w je ${formatNumber(w)}, a greška ${formatNumber(lossAt(w))}.`} x="parametar w" y="greška">
        <path d={curve} fill="none" stroke={VEIN} strokeWidth="3" />
        {!outOfRange && <path d={trail.filter((v) => Math.abs(v - 2) <= 4).map((v, i) => `${i ? 'L' : 'M'}${px(v)} ${py(lossAt(v))}`).join('')} fill="none" stroke={ARTERY} strokeWidth="1.5" strokeDasharray="4 3" />}
        {trail.map((v, i) => Math.abs(v - 2) <= 4 && <circle key={i} cx={px(v)} cy={py(lossAt(v))} r={i === trail.length - 1 ? 9 : 4} fill={ARTERY} />)}
      </Chart>
      <div className="mt-3 flex flex-wrap gap-2">
        <button className="btn" disabled={outOfRange || trail.length > 30} onClick={() => setTrail([...trail, w - rate * (28 / 3) * (w - 2)])}>Napravi korak</button>
        <button className="btn quiet" onClick={() => setTrail([0])}>Vrati na početak</button>
      </div>
      <Conclusion>
        Korak {trail.length - 1}: w = <strong>{formatNumber(w)}</strong>, greška = <strong>{formatNumber(lossAt(w))}</strong>.
        {' '}{outOfRange ? 'Kuglica je izletela sa krive. Svaki korak je preskakao dno i odlazio dalje.' : trail.length === 1 ? '' : Math.abs(w - 2) < 0.05 ? 'Stigao si do dna. Gradijent je skoro nula, pa su koraci sitni.' : rate === 0.25 ? 'Greška raste umesto da pada.' : rate === 0.2 ? 'Preskače dno sa strane na stranu, ali se polako smiruje.' : 'Greška pada.'}
      </Conclusion>
    </div>
  );
}

/* Lesson 6: model complexity */
const trainingSet = [[-1, -0.77], [-0.78, -1.11], [-0.56, -1.03], [-0.33, -1.21], [-0.11, 0.15], [0.11, 0.49], [0.33, 0.6], [0.56, 1.11], [0.78, 1.05], [1, 0.69]];
const validationSet = [[-0.92, -0.68], [-0.69, -1.07], [-0.46, -0.92], [-0.23, -0.66], [0, 0.1], [0.23, 0.46], [0.46, 0.97], [0.69, 0.87], [0.92, 0.93]];

/** Least-squares polynomial via the normal equations and Gaussian elimination. */
function fitPolynomial(degree: number) {
  const n = degree + 1;
  const m = Array.from({ length: n }, (_, i) => [
    ...Array.from({ length: n }, (_, j) => trainingSet.reduce((z, [x]) => z + x ** (i + j), 0)),
    trainingSet.reduce((z, [x, y]) => z + y * x ** i, 0),
  ]);
  for (let i = 0; i < n; i++) {
    const pivot = m.slice(i).reduce((a, r, k) => (Math.abs(r[i]) > Math.abs(m[a][i]) ? k + i : a), i);
    [m[i], m[pivot]] = [m[pivot], m[i]];
    for (let r = 0; r < n; r++) {
      if (r === i) continue;
      const f = m[r][i] / m[i][i];
      for (let k = i; k <= n; k++) m[r][k] -= f * m[i][k];
    }
  }
  const coefficients = m.map((r, i) => r[n] / r[i]);
  return (x: number) => coefficients.reduceRight((z, c) => z * x + c, 0);
}

export function ModelComplexity() {
  const [degree, setDegree] = useState(1);
  const f = fitPolynomial(degree);
  const error = (t: number[][]) => t.reduce((z, [x, y]) => z + (f(x) - y) ** 2, 0) / t.length;
  const [trainError, validationError] = [error(trainingSet), error(validationSet)];
  const px = (x: number) => 192 + x * 145;
  const py = (y: number) => 112 - y * 52;
  const curve = Array.from({ length: 161 }, (_, i) => -1 + i / 80).map((x, i) => `${i ? 'L' : 'M'}${px(x)} ${py(f(x))}`).join('');
  return (
    <div className={panelClass}>
      <p>Povećavaj složenost modela. Puni krugovi su primeri za trening, a prazni za validaciju, koje model ne vidi dok uči.</p>
      <Chart description={`Kriva stepena ${degree}. Greška na treningu ${formatNumber(trainError, 3)}, na validaciji ${formatNumber(validationError, 3)}.`} x="ulaz" y="izlaz">
        <clipPath id="complexity-clip"><rect x="34" y="0" width="316" height="215" /></clipPath>
        <path d={curve} clipPath="url(#complexity-clip)" fill="none" stroke={VEIN} strokeWidth="3" />
        {trainingSet.map(([x, y]) => <circle key={x} cx={px(x)} cy={py(y)} r="6" />)}
        {validationSet.map(([x, y]) => <circle key={x} cx={px(x)} cy={py(y)} r="6" fill="#fbfdfd" stroke={ARTERY} strokeWidth="2.5" />)}
      </Chart>
      <Slider name="Složenost (stepen krive)" display={String(degree)} min={1} max={9} step={1} value={degree} onChange={setDegree} />
      <Conclusion>
        Greška na treningu je <strong>{formatNumber(trainError, 3)}</strong>, a na validaciji <strong>{formatNumber(validationError, 3)}</strong>.
        {' '}{degree <= 2 ? 'Model je previše krut i ne prati oblik podataka.' : degree <= 7 ? 'Obe greške su male. Između modela sličnog kvaliteta biraj jednostavniji.' : 'Kriva prati svaku tačku iz treninga, ali između njih divlja. To je preprilagođavanje.'}
      </Conclusion>
    </div>
  );
}

/* Lesson 7: the cost of errors */
export function ErrorCost() {
  const [threshold, setThreshold] = useState(0.5);
  const [missCost, setMissCost] = useState(200);
  const [alarmCost, setAlarmCost] = useState(20);
  const countOutcomes = (p: number) => ({
    tp: transactions.filter(([o, x]) => o >= p && x).length,
    fp: transactions.filter(([o, x]) => o >= p && !x).length,
    fn: transactions.filter(([o, x]) => o < p && x).length,
    tn: transactions.filter(([o, x]) => o < p && !x).length,
  });
  const totalCost = (p: number) => countOutcomes(p).fn * missCost + countOutcomes(p).fp * alarmCost;
  const thresholds = Array.from({ length: 19 }, (_, i) => (i + 1) / 20);
  const best = thresholds.reduce((a, p) => (totalCost(p) < totalCost(a) ? p : a));
  const { tp, fp, fn, tn } = countOutcomes(threshold);
  const cell = (n: number, t: string, good: boolean) => <td className={`border-2 border-paper p-3 text-white ${good ? 'bg-lymph' : 'bg-artery'}`}><strong className="text-2xl">{n}</strong><br />{t}</td>;
  return (
    <div className={panelClass}>
      <p>Odredi koliko košta svaka vrsta greške, pa pomeraj prag i traži najmanji trošak.</p>
      <div className="mt-4">
        <Slider name="Cena propuštene prevare" display={`${missCost} €`} min={10} max={500} step={10} value={missCost} onChange={setMissCost} />
        <Slider name="Cena blokiranog poštenog kupca" display={`${alarmCost} €`} min={10} max={500} step={10} value={alarmCost} onChange={setAlarmCost} />
        <Slider name="Prag odluke" display={formatNumber(threshold)} min={0.05} max={0.95} step={0.05} value={threshold} onChange={(v) => setThreshold(Math.round(v * 20) / 20)} />
      </div>
      <table className="mt-3 w-full table-fixed text-base">
        <caption className="mb-1 text-left font-bold">Matrica konfuzije</caption>
        <thead><tr><td className="w-20" /><th scope="col" className="p-1 text-left">Sistem blokira</th><th scope="col" className="p-1 text-left">Sistem pušta</th></tr></thead>
        <tbody>
          <tr><th scope="row" className="pr-2 text-left">Prevara</th>{cell(tp, 'uhvaćena', true)}{cell(fn, 'propuštena', false)}</tr>
          <tr><th scope="row" className="pr-2 text-left">Pošten kupac</th>{cell(fp, 'blokiran', false)}{cell(tn, 'pušten', true)}</tr>
        </tbody>
      </table>
      <Conclusion>
        Ukupna cena grešaka je <strong>{formatNumber(totalCost(threshold), 0)} €</strong>.
        {' '}{totalCost(threshold) === totalCost(best) ? 'Za ove cene nema jeftinijeg praga.' : `Na pragu ${formatNumber(best)} bila bi ${formatNumber(totalCost(best), 0)} €.`}
      </Conclusion>
    </div>
  );
}
