import { useState } from 'react';

const krugovi = [
  { id: 'ai', naziv: 'Veštačka inteligencija', en: 'artificial intelligence', kratko: 'AI', cy: 200, r: 192, y: 62, boja: '#d3e0e8', tekst: '#152a38',
    opis: 'Svaki sistem koji rešava zadatke za koje inače treba ljudsko rasuđivanje. Pravila može da napiše i čovek.',
    primer: 'Program za šah koji pretražuje poteze po ručno napisanim pravilima.' },
  { id: 'ml', naziv: 'Mašinsko učenje', en: 'machine learning', kratko: 'ML', cy: 246, r: 146, y: 152, boja: '#8fb3cf', tekst: '#152a38',
    opis: 'Pravilo ne piše čovek. Sistem ga izvodi iz primera.',
    primer: 'Model koji iz ranijih transakcija uči kako izgleda prevara.' },
  { id: 'dl', naziv: 'Duboko učenje', en: 'deep learning', kratko: 'DL', cy: 292, r: 100, y: 240, boja: '#2f6da8', tekst: '#fff',
    opis: 'Mašinsko učenje sa neuronskim mrežama od mnogo slojeva. Samo pronalazi obeležja u slici, zvuku ili tekstu.',
    primer: 'Prepoznavanje lica na fotografiji.' },
  { id: 'gen', naziv: 'Generativni AI', en: 'generative AI', kratko: 'GenAI', cy: 337, r: 55, y: 343, boja: '#a92632', tekst: '#fff',
    opis: 'Modeli koji prave nov sadržaj, a ne samo ocenu ili kategoriju.',
    primer: 'Jezički model koji piše odgovor kupcu.' },
];

export default function Krugovi() {
  const [izabran, setIzabran] = useState('ai');
  const k = krugovi.find((x) => x.id === izabran)!;
  return (
    <div className="my-6 grid items-center gap-6 md:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
      <svg viewBox="0 0 400 400" className="mx-auto w-full max-w-sm" aria-hidden="true">
        {krugovi.map((x) => (
          <g key={x.id} onClick={() => setIzabran(x.id)} className="cursor-pointer">
            <circle cx="200" cy={x.cy} r={x.r} fill={x.boja} stroke={x.id === izabran ? '#152a38' : '#fff'} strokeWidth={x.id === izabran ? 6 : 2} />
            <text x="200" y={x.y} textAnchor="middle" fill={x.tekst} fontSize="26" fontWeight="800">{x.kratko}</text>
          </g>
        ))}
      </svg>
      <div>
        <div role="group" aria-label="Izaberi oblast" className="flex flex-wrap gap-2">
          {krugovi.map((x) => (
            <button key={x.id} aria-pressed={x.id === izabran} onClick={() => setIzabran(x.id)}
              className={`dugme ${x.id === izabran ? '' : 'tiho'}`}>{x.kratko}</button>
          ))}
        </div>
        <div aria-live="polite" className="mt-4 min-h-44">
          <p className="text-2xl font-extrabold">{k.naziv} <span className="nomen">{k.en}</span></p>
          <p className="mt-2">{k.opis}</p>
          <p className="mt-2"><strong>Primer:</strong> {k.primer}</p>
        </div>
      </div>
    </div>
  );
}
