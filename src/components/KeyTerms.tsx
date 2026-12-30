import { useState } from 'react';

interface KeyTerm { id: string; sr: string; en: string; definition: string }

/** The six terms to know in a layer. In practice mode definitions stay hidden until a term is clicked. */
export default function KeyTerms({ terms, color }: { terms: KeyTerm[]; color: string }) {
  const [practice, setPractice] = useState(false);
  const [open, setOpen] = useState<string[]>([]);
  return (
    <div>
      <ul className="grid gap-px border-2 border-ink bg-rule sm:grid-cols-2 lg:grid-cols-3">
        {terms.map((t) => {
          const hidden = practice && !open.includes(t.id);
          return (
            <li key={t.id} className="flex flex-col bg-paper p-4" style={{ boxShadow: `inset 0 5px 0 ${color}` }}>
              <h3 className="mt-1 text-xl">{t.sr} {t.en.toLowerCase() !== t.sr.toLowerCase() && <span className="nomen block text-lg">{t.en}</span>}</h3>
              {hidden
                ? <button className="btn quiet mt-3 self-start" aria-label={`Otkrij objašnjenje: ${t.sr}`} onClick={() => setOpen([...open, t.id])}>Otkrij</button>
                : <p className="mt-2 text-base leading-snug">{t.definition}</p>}
            </li>
          );
        })}
      </ul>
      <div className="mt-3 flex flex-wrap items-center gap-4">
        <button className="btn quiet" aria-pressed={practice} onClick={() => { setPractice(!practice); setOpen([]); }}>{practice ? 'Prikaži sva objašnjenja' : 'Sakrij objašnjenja i proveri se'}</button>
        <a href="/glossary/">Svi pojmovi u rečniku</a>
      </div>
    </div>
  );
}
