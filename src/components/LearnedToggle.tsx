import { useEffect, useState } from 'react';
import { saveLearned, loadLearned } from './progress';

/** Button at the end of a lesson or, with readOnly, a label in the lesson list. */
export default function LearnedToggle({ id, readOnly = false }: { id: string; readOnly?: boolean }) {
  const [learned, setLearned] = useState(false);
  useEffect(() => setLearned(loadLearned().includes(id)), [id]);

  if (readOnly) return learned ? <strong className="text-lymph">Naučeno</strong> : null;
  return (
    <button className={`btn ${learned ? 'quiet' : ''}`} aria-pressed={learned}
      onClick={() => {
        const others = loadLearned().filter((x) => x !== id);
        saveLearned(learned ? others : [...others, id]);
        setLearned(!learned);
      }}>
      {learned ? 'Naučeno. Poništi oznaku' : 'Označi kao naučeno'}
    </button>
  );
}
