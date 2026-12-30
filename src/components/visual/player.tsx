import { useEffect, useState } from 'react';

/** Steps through an animation. Starts on its own unless the visitor prefers reduced motion. */
export function usePlayer(total: number, ms: number, autoStop = total - 1) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPlaying(true);
  }, []);

  useEffect(() => {
    if (!playing) return;
    if (step >= autoStop) {
      setPlaying(false);
      return;
    }
    const id = setTimeout(() => setStep(step + 1), ms);
    return () => clearTimeout(id);
  }, [playing, step, ms, autoStop]);

  return {
    step,
    playing,
    goTo: (n: number) => { setPlaying(false); setStep(Math.max(0, Math.min(total - 1, n))); },
    restart: () => { setStep(0); setPlaying(true); },
    toggle: () => { if (!playing && step >= autoStop) setStep(0); setPlaying(!playing); },
  };
}

export function PlayButton({ playing, ended, onClick }: { playing: boolean; ended: boolean; onClick: () => void }) {
  return <button className="btn" onClick={onClick}>{playing ? 'Pauza' : ended ? 'Pusti ponovo' : 'Pusti'}</button>;
}

/** One dot per step; each dot is also a button. */
export function StepDots({ total, step, labels, onSelect }: { total: number; step: number; labels: string[]; onSelect: (n: number) => void }) {
  return (
    <div className="flex">
      {Array.from({ length: total }, (_, i) => (
        <button key={i} aria-label={`Korak ${i + 1}: ${labels[i]}`} aria-current={i === step ? 'step' : undefined} onClick={() => onSelect(i)} className="grid size-9 place-items-center">
          <span className={`block size-3.5 border-2 border-ink transition-colors ${i <= step ? 'bg-ink' : 'bg-paper'}`} />
        </button>
      ))}
    </div>
  );
}

export function Choice<T extends string | number>({ label, options, value, onChange }: { label: string; options: [T, string][]; value: T; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-2">
      <span className="mr-1 w-full font-bold sm:w-auto">{label}</span>
      {options.map(([v, text]) => <button key={v} aria-pressed={v === value} onClick={() => onChange(v)} className={`btn ${v === value ? '' : 'quiet'}`}>{text}</button>)}
    </div>
  );
}
