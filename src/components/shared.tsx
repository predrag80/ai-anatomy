import type { ReactNode } from 'react';

export const formatNumber = (n: number, decimals = 2) => n.toLocaleString('sr-Latn-RS', { maximumFractionDigits: decimals, minimumFractionDigits: decimals });

export function Slider({ name, display, ...p }: { name: string; display: string; min: number; max: number; step: number; value: number; onChange: (n: number) => void }) {
  const { onChange, ...rest } = p;
  return (
    <label className="block">
      <span className="flex justify-between gap-4"><strong>{name}</strong><span>{display}</span></span>
      <input type="range" {...rest} aria-valuetext={display} onChange={(e) => onChange(Number(e.target.value))} className="h-8 w-full accent-vein" />
    </label>
  );
}

export function Bar({ fraction, color }: { fraction: number; color: string }) {
  return <span aria-hidden="true" className="block h-4 bg-page"><span className="block h-full" style={{ width: `${Math.max(0, Math.min(1, fraction)) * 100}%`, background: color }} /></span>;
}

export function Conclusion({ children }: { children: ReactNode }) {
  return <p aria-live="polite" className="mt-5 border-l-4 border-ink pl-4">{children}</p>;
}

/** Risk score and whether the transaction really was fraud. This example runs through the whole Foundations layer. */
export const transactions = [
  [0.97, 1], [0.91, 1], [0.84, 0], [0.78, 1], [0.66, 0], [0.61, 1], [0.52, 0], [0.44, 0], [0.38, 1], [0.27, 0], [0.18, 0], [0.09, 0],
] as const;
