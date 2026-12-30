import { useState } from 'react';

const circles = [
  { id: 'ai', name: 'Veštačka inteligencija', en: 'artificial intelligence', short: 'AI', cy: 200, r: 192, y: 62, color: '#d3e0e8', text: '#152a38',
    description: 'Svaki sistem koji rešava zadatke za koje inače treba ljudsko rasuđivanje. Pravila može da napiše i čovek.',
    example: 'Program za šah koji pretražuje poteze po ručno napisanim pravilima.' },
  { id: 'ml', name: 'Mašinsko učenje', en: 'machine learning', short: 'ML', cy: 246, r: 146, y: 152, color: '#8fb3cf', text: '#152a38',
    description: 'Pravilo ne piše čovek. Sistem ga izvodi iz primera.',
    example: 'Model koji iz ranijih transakcija uči kako izgleda prevara.' },
  { id: 'dl', name: 'Duboko učenje', en: 'deep learning', short: 'DL', cy: 292, r: 100, y: 240, color: '#2f6da8', text: '#fff',
    description: 'Mašinsko učenje sa neuronskim mrežama od mnogo slojeva. Samo pronalazi obeležja u slici, zvuku ili tekstu.',
    example: 'Prepoznavanje lica na fotografiji.' },
  { id: 'gen', name: 'Generativni AI', en: 'generative AI', short: 'GenAI', cy: 337, r: 55, y: 343, color: '#a92632', text: '#fff',
    description: 'Modeli koji prave nov sadržaj, a ne samo ocenu ili kategoriju.',
    example: 'Jezički model koji piše odgovor kupcu.' },
];

export default function NestedCircles() {
  const [selected, setSelected] = useState('ai');
  const k = circles.find((x) => x.id === selected)!;
  return (
    <div className="my-6 grid items-center gap-6 md:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
      <svg viewBox="0 0 400 400" className="mx-auto w-full max-w-sm" aria-hidden="true">
        {circles.map((x) => (
          <g key={x.id} onClick={() => setSelected(x.id)} className="cursor-pointer">
            <circle cx="200" cy={x.cy} r={x.r} fill={x.color} stroke={x.id === selected ? '#152a38' : '#fff'} strokeWidth={x.id === selected ? 6 : 2} />
            <text x="200" y={x.y} textAnchor="middle" fill={x.text} fontSize="26" fontWeight="800">{x.short}</text>
          </g>
        ))}
      </svg>
      <div>
        <div role="group" aria-label="Izaberi oblast" className="flex flex-wrap gap-2">
          {circles.map((x) => (
            <button key={x.id} aria-pressed={x.id === selected} onClick={() => setSelected(x.id)}
              className={`btn ${x.id === selected ? '' : 'quiet'}`}>{x.short}</button>
          ))}
        </div>
        <div aria-live="polite" className="mt-4 min-h-44">
          <p className="text-2xl font-extrabold">{k.name} <span className="nomen">{k.en}</span></p>
          <p className="mt-2">{k.description}</p>
          <p className="mt-2"><strong>Primer:</strong> {k.example}</p>
        </div>
      </div>
    </div>
  );
}
