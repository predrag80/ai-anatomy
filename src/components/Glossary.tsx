import { useState } from 'react';

export interface Term { id: string; sr: string; en: string; layer: string; definition: string; dependsOn: string[]; language?: string }
interface Props { terms: Term[]; layers: { id: string; number: number; name: string; color: string }[] }

// Search ignores diacritics, so "vestacka" finds "veštačka".
const normalizeText = (s: string) => s.toLowerCase().replace(/đ/g, 'dj').normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export default function Glossary({ terms, layers }: Props) {
  const [query, setQuery] = useState('');
  const [layer, setLayer] = useState('');
  const byId = new Map(terms.map((p) => [p.id, p]));
  const q = normalizeText(query.trim());
  const visible = terms.filter((p) => (!layer || p.layer === layer) && (!q || normalizeText(`${p.sr} ${p.en} ${p.definition}`).includes(q)));

  return (
    <div>
      <div className="flex flex-wrap items-end gap-4">
        <label className="grow basis-64 font-bold">Traži pojam
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="npr. odziv ili recall"
            className="mt-1 block w-full border-2 border-ink bg-paper px-3 py-2 font-normal placeholder:text-muted" />
        </label>
        <label className="font-bold">Sloj
          <select value={layer} onChange={(e) => setLayer(e.target.value)} className="mt-1 block border-2 border-ink bg-paper px-3 py-2.5 font-normal">
            <option value="">Svi slojevi</option>
            {layers.map((s) => <option key={s.id} value={s.id}>{s.number}. {s.name}</option>)}
          </select>
        </label>
      </div>
      <p aria-live="polite" className="mt-4 text-muted">Prikazano pojmova: {visible.length} od {terms.length}</p>
      {visible.length === 0 && <p className="mt-6 text-xl">Nema takvog pojma. Probaj kraću reč ili engleski naziv.</p>}
      <dl className="mt-4 grid gap-x-12 md:grid-cols-2">
        {visible.map((p) => {
          const s = layers.find((x) => x.id === p.layer)!;
          return (
            <div key={p.id} id={p.id} className="scroll-mt-4 border-t border-rule py-4 target:bg-paper target:outline-2 target:outline-offset-8 target:outline-ink">
              <dt className="text-xl font-extrabold">{p.sr} {p.en !== p.sr && <span className="nomen">{p.en}</span>}</dt>
              <dd>
                <p className="mt-1">{p.definition}</p>
                <p className="mt-2 text-base text-muted">
                  <span aria-hidden="true" className="mr-1.5 inline-block size-3" style={{ background: s.color }} />
                  <a href={`/layers/${s.id}`}>{s.name}</a>
                  {p.language && <>. Napisan u: {p.language}</>}
                  {p.dependsOn.length > 0 && <>. Prvo nauči: {p.dependsOn.map((o, n) => (
                    <span key={o}>{n > 0 && ', '}<a href={`#${o}`} onClick={() => { setQuery(''); setLayer(''); }}>{byId.get(o)!.sr}</a></span>
                  ))}</>}
                </p>
              </dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}
