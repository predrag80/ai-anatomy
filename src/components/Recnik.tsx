import { useState } from 'react';

export interface Pojam { id: string; sr: string; en: string; sloj: string; definicija: string; oslanja: string[]; jezik?: string }
interface Props { pojmovi: Pojam[]; slojevi: { id: string; broj: number; naziv: string; boja: string }[] }

// Pretraga radi i kada korisnik kuca bez kvačica: „vestacka“ nalazi „veštačka“.
const uprosti = (s: string) => s.toLowerCase().replace(/đ/g, 'dj').normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export default function Recnik({ pojmovi, slojevi }: Props) {
  const [upit, setUpit] = useState('');
  const [sloj, setSloj] = useState('');
  const poId = new Map(pojmovi.map((p) => [p.id, p]));
  const q = uprosti(upit.trim());
  const vidljivi = pojmovi.filter((p) => (!sloj || p.sloj === sloj) && (!q || uprosti(`${p.sr} ${p.en} ${p.definicija}`).includes(q)));

  return (
    <div>
      <div className="flex flex-wrap items-end gap-4">
        <label className="grow basis-64 font-bold">Traži pojam
          <input type="search" value={upit} onChange={(e) => setUpit(e.target.value)} placeholder="npr. odziv ili recall"
            className="mt-1 block w-full border-2 border-mastilo bg-papir px-3 py-2 font-normal placeholder:text-sivo" />
        </label>
        <label className="font-bold">Sloj
          <select value={sloj} onChange={(e) => setSloj(e.target.value)} className="mt-1 block border-2 border-mastilo bg-papir px-3 py-2.5 font-normal">
            <option value="">Svi slojevi</option>
            {slojevi.map((s) => <option key={s.id} value={s.id}>{s.broj}. {s.naziv}</option>)}
          </select>
        </label>
      </div>
      <p aria-live="polite" className="mt-4 text-sivo">Prikazano pojmova: {vidljivi.length} od {pojmovi.length}</p>
      {vidljivi.length === 0 && <p className="mt-6 text-xl">Nema takvog pojma. Probaj kraću reč ili engleski naziv.</p>}
      <dl className="mt-4 grid gap-x-12 md:grid-cols-2">
        {vidljivi.map((p) => {
          const s = slojevi.find((x) => x.id === p.sloj)!;
          return (
            <div key={p.id} id={p.id} className="scroll-mt-4 border-t border-linija py-4 target:bg-papir target:outline-2 target:outline-offset-8 target:outline-mastilo">
              <dt className="text-xl font-extrabold">{p.sr} {p.en !== p.sr && <span className="nomen">{p.en}</span>}</dt>
              <dd>
                <p className="mt-1">{p.definicija}</p>
                <p className="mt-2 text-base text-sivo">
                  <span aria-hidden="true" className="mr-1.5 inline-block size-3" style={{ background: s.boja }} />
                  <a href={`/sloj/${s.id}`}>{s.naziv}</a>
                  {p.jezik && <>. Napisan u: {p.jezik}</>}
                  {p.oslanja.length > 0 && <>. Prvo nauči: {p.oslanja.map((o, n) => (
                    <span key={o}>{n > 0 && ', '}<a href={`#${o}`} onClick={() => { setUpit(''); setSloj(''); }}>{poId.get(o)!.sr}</a></span>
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
