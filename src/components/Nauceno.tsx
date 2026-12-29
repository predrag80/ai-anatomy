import { useEffect, useState } from 'react';
import { sacuvaj, ucitaj } from './napredak';

/** Dugme na kraju lekcije ili, uz samoPrikaz, oznaka u listi lekcija. */
export default function Nauceno({ id, samoPrikaz = false }: { id: string; samoPrikaz?: boolean }) {
  const [nauceno, setNauceno] = useState(false);
  useEffect(() => setNauceno(ucitaj().includes(id)), [id]);

  if (samoPrikaz) return nauceno ? <strong className="text-limfa">Naučeno</strong> : null;
  return (
    <button className={`dugme ${nauceno ? 'tiho' : ''}`} aria-pressed={nauceno}
      onClick={() => {
        const ostali = ucitaj().filter((x) => x !== id);
        sacuvaj(nauceno ? ostali : [...ostali, id]);
        setNauceno(!nauceno);
      }}>
      {nauceno ? 'Naučeno. Poništi oznaku' : 'Označi kao naučeno'}
    </button>
  );
}
