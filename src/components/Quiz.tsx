import { useState } from 'react';

export interface Question { question: string; options: string[]; correct: number; explanation: string }

export default function Quiz({ questions }: { questions: Question[] }) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  return (
    <ol className="space-y-8">
      {questions.map((p, i) => {
        const o = answers[i];
        return (
          <li key={p.question}>
            <fieldset disabled={o !== undefined}>
              <legend className="text-xl font-bold">{i + 1}. {p.question}</legend>
              <div className="mt-3 space-y-2">
                {p.options.map((op, n) => {
                  const optionClass = o === undefined ? 'border-rule hover:border-ink'
                    : n === p.correct ? 'border-lymph bg-lymph text-white'
                    : n === o ? 'border-artery bg-artery text-white' : 'border-rule';
                  return (
                    <button key={op} onClick={() => setAnswers({ ...answers, [i]: n })}
                      className={`block w-full border-2 px-4 py-2.5 text-left ${optionClass}`}>{op}</button>
                  );
                })}
              </div>
            </fieldset>
            <p aria-live="polite" className="mt-3">
              {o !== undefined && <><strong>{o === p.correct ? 'Tačno.' : 'Netačno.'}</strong> {p.explanation}</>}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
