import { useEffect, useState } from 'react';
import type { ProjectSpec } from '../../data/project-schema';

const W = 106, H = 56, GX = 14, GY = 34;
type Part = ProjectSpec['parts'][number];
const mid = (p: Part): [number, number] => [(p.col - 1) * (W + GX) + W / 2 + 2, (p.row - 1) * (H + GY) + H / 2 + 2];

/** The system so far. New parts are highlighted and, when the step has a flow, a signal travels through it. */
export default function Diagram({ spec, built, fresh, flow, color }: { spec: ProjectSpec; built: string[]; fresh: string[]; flow: string[]; color: string }) {
  const [picked, setPicked] = useState<string | null>(null);
  const [leg, setLeg] = useState(0);
  const key = flow.join();
  useEffect(() => {
    setLeg(0);
    setPicked(null);
    if (!key) return;
    const id = setInterval(() => setLeg((n) => (n + 1) % (key.split(',').length + 1)), 900);
    return () => clearInterval(id);
  }, [key]);

  const parts = spec.parts.filter((p) => built.includes(p.id));
  const by = Object.fromEntries(spec.parts.map((p) => [p.id, p]));
  const rows = Math.max(...spec.parts.map((p) => p.row));
  const shown = by[picked ?? fresh[0] ?? ''];
  const signal = flow.length ? by[flow[Math.min(leg, flow.length - 1)]] : undefined;
  if (!parts.length) return <p className="grid min-h-72 place-items-center text-center text-muted">Šema je još prazna.</p>;
  return (
    <div>
      <svg viewBox={`0 0 ${3 * W + 2 * GX + 4} ${rows * H + (rows - 1) * GY + 4}`} className="mx-auto w-full max-w-lg" role="group" aria-label="Šema sistema" fontSize="15" fontWeight="700" fill="#152a38">
        <defs><marker id="sim-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L8 4L0 8z" fill="#152a38" /></marker></defs>
        {spec.links.filter(([a, b, until]) => built.includes(a) && built.includes(b) && !(until && built.includes(until))).map(([a, b]) => {
          const [x1, y1] = mid(by[a]), [x2, y2] = mid(by[b]);
          const dx = Math.sign(x2 - x1), dy = Math.sign(y2 - y1);
          return <path key={a + b} d={`M${x1 + (dy ? 0 : dx * W / 2)} ${y1 + dy * H / 2}L${x2 - (dy ? 0 : dx * W / 2)} ${y2 - dy * H / 2}`} stroke="#152a38" strokeWidth="2" markerEnd="url(#sim-arrow)" />;
        })}
        {parts.map((p) => {
          const [x, y] = mid(p);
          const isNew = fresh.includes(p.id);
          return (
            <g key={p.id} role="button" tabIndex={0} aria-label={`${p.name}: ${p.note}`} className="part cursor-pointer" onClick={() => setPicked(p.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setPicked(p.id); } }}>
              <rect x={x - W / 2} y={y - H / 2} width={W} height={H} fill={isNew ? '#fbe3db' : '#fff'} stroke={shown?.id === p.id ? color : '#152a38'} strokeWidth={shown?.id === p.id ? 4 : 2} className={isNew ? 'line-in' : undefined} />
              <text x={x} y={y + 5} textAnchor="middle">{p.name}</text>
            </g>
          );
        })}
        {signal && <circle r="8" fill={color} stroke="#fff" strokeWidth="2" pointerEvents="none" style={{ transform: `translate(${mid(signal)[0]}px, ${mid(signal)[1] + 17}px)`, transition: leg === 0 ? 'none' : 'transform .7s ease-in-out' }} />}
      </svg>
      <p className="mt-3 min-h-14">{shown ? <><strong>{shown.name}:</strong> {shown.note}</> : 'Klikni na deo da vidiš čemu služi.'}</p>
    </div>
  );
}
