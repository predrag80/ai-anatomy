import type { ReactNode } from 'react';

export const broj = (n: number, decimala = 2) => n.toLocaleString('sr-Latn-RS', { maximumFractionDigits: decimala, minimumFractionDigits: decimala });

export function Klizac({ naziv, prikaz, ...p }: { naziv: string; prikaz: string; min: number; max: number; step: number; value: number; onChange: (n: number) => void }) {
  const { onChange, ...ostalo } = p;
  return (
    <label className="block">
      <span className="flex justify-between gap-4"><strong>{naziv}</strong><span>{prikaz}</span></span>
      <input type="range" {...ostalo} aria-valuetext={prikaz} onChange={(e) => onChange(Number(e.target.value))} className="h-8 w-full accent-vena" />
    </label>
  );
}

export function Traka({ udeo, boja }: { udeo: number; boja: string }) {
  return <span aria-hidden="true" className="block h-4 bg-list"><span className="block h-full" style={{ width: `${Math.max(0, Math.min(1, udeo)) * 100}%`, background: boja }} /></span>;
}

export function Zakljucak({ children }: { children: ReactNode }) {
  return <p aria-live="polite" className="mt-5 border-l-4 border-mastilo pl-4">{children}</p>;
}

/** Ocena rizika i da li je transakcija zaista bila prevara. Isti primer prolazi kroz ceo sloj Osnove. */
export const transakcije = [
  [0.97, 1], [0.91, 1], [0.84, 0], [0.78, 1], [0.66, 0], [0.61, 1], [0.52, 0], [0.44, 0], [0.38, 1], [0.27, 0], [0.18, 0], [0.09, 0],
] as const;
