import { useEffect, useState } from 'react';
import { drums, midiFile, notes, playNote, playRow, row, startPattern, STEPS, unlock, useSequencer, type Pattern } from './audio';
import type { PreviewProps } from './previews';

const names: Record<string, string> = { kick: 'Bas', snare: 'Doboš', hat: 'Činela' };
const colors: Record<string, string> = { kick: '#b32a35', snare: '#1f5792', hat: '#27704f' };
const ideas: [string, Record<string, string>][] = [
  ['Mirno', { kick: '10000000', snare: '00001000', hat: '10101010', n69: '00000000', n67: '00100000', n64: '00001000', n62: '00000000', n60: '10000010' }],
  ['Energično', { kick: '10101010', snare: '00100010', hat: '11111111', n69: '00010010', n67: '10000100', n64: '00100000', n62: '00000001', n60: '01001000' }],
  ['Kao sat', { kick: '10001000', snare: '00000000', hat: '10101010', n69: '10000000', n67: '00001000', n64: '00000000', n62: '00000000', n60: '00000000' }],
];

/** The music app the project builds. Features and the current bug come from the step. */
export default function SequencerApp({ features, bug, fixed, step }: PreviewProps) {
  const has = (f: string) => features.includes(f);
  const [pattern, setPattern] = useState<Pattern>(startPattern);
  const [bpm, setBpm] = useState(120);
  const [idea, setIdea] = useState<number | null>(null);
  const [message, setMessage] = useState<number[] | null>(null);
  const [silentClicks, setSilentClicks] = useState(0);
  const melody = has('melody');
  const audible = Object.fromEntries(Object.entries(pattern).filter(([n]) => melody || !n.startsWith('n')).map(([n, r]) => [n, r.slice(0, STEPS)]));
  const seq = useSequencer(audible, bpm, bug === 'drift');
  const { stop } = seq;

  useEffect(stop, [step, stop]);
  // A repaired app also drops the broken data the bug left behind.
  useEffect(() => { if (bug !== 'nine') setPattern((p) => Object.fromEntries(Object.entries(p).map(([n, r]) => [n, r.slice(0, STEPS)]))); }, [bug]);

  if (!features.length) return <p className="grid min-h-72 place-items-center text-center text-muted">Još nema aplikacije.<br />Za sada postoji samo plan.</p>;

  if (!has('grid')) {
    return (
      <div className="font-mono">
        {drums.map((d) => <div key={d} className="mb-2 flex items-center gap-1.5"><span className="w-14 text-sm">{d}</span>{pattern[d].map((on, i) => <span key={i} className={`grid h-9 flex-1 place-items-center border text-lg ${on ? 'border-ink font-bold' : 'border-rule text-muted'}`}>{on ? 1 : 0}</span>)}</div>)}
      </div>
    );
  }

  const toggle = (name: string, i: number) => {
    const on = !pattern[name][i];
    setPattern({ ...pattern, [name]: pattern[name].map((x, k) => (k === i ? on : x)) });
    if (!has('sound')) return;
    if (bug === 'silent') setSilentClicks(silentClicks + 1);
    else if (on && !seq.playing) { unlock(); playRow(name); }
  };
  const suggest = (n: number) => {
    setIdea(n);
    const extra = bug === 'nine' ? '1' : '';
    setPattern(Object.fromEntries(Object.entries(ideas[n][1]).map(([k, v]) => [k, row(v + (k.startsWith('n') ? '' : extra))])));
  };
  const line = (name: string, label: string, color: string, small = false) => (
    <div key={name} className="flex items-center gap-1">
      <span className="w-13 shrink-0 text-base leading-none">{label}</span>
      {pattern[name].map((on, i) => {
        const over = i >= STEPS;
        return <button key={i} aria-label={`${label}, polje ${i + 1}`} aria-pressed={on} onClick={() => toggle(name, i)}
          className={`min-w-0 flex-1 border-2 transition-colors ${small ? 'h-8' : 'h-10'} ${seq.at === i ? 'border-ink' : over ? 'border-artery' : 'border-rule'} ${over ? 'border-dashed' : ''}`}
          style={{ background: over ? '#f3c9cc' : on ? color : seq.at === i ? '#d3e0e8' : i % 2 ? '#fff' : '#f3f6f8' }} />;
      })}
    </div>
  );
  const midi = has('export') ? midiFile(audible, bpm) : null;
  const download = () => {
    if (!midi) return;
    const url = URL.createObjectURL(new Blob([midi], { type: 'audio/midi' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'ritam.mid'; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const press = (note: number) => { setMessage([144, note, 100]); playNote(note); };

  return (
    <div>
      {has('ai') && (
        <div className="mb-3">
          <p className="mb-1 font-bold">Opiši ritam</p>
          <div className="flex flex-wrap gap-1.5">{ideas.map(([n], i) => <button key={n} aria-pressed={idea === i} onClick={() => suggest(i)} className={`border-2 border-ink px-3 py-1.5 font-bold ${idea === i ? 'bg-ink text-white' : 'bg-white'}`}>{n}</button>)}</div>
          {bug === 'nine' && idea !== null && <p className="mt-1.5 font-bold text-artery">Model je vratio 9 polja.</p>}
          {fixed && idea !== null && <p className="mt-1.5 text-base text-lymph">Odgovor proveren: 8 polja u svakom redu.</p>}
        </div>
      )}
      <div className="space-y-1">
        {drums.map((d) => line(d, names[d], colors[d]))}
        {melody && <div className="space-y-1 pt-2">{notes.map((n) => line(`n${n}`, String(n), '#7a4a8c', true))}</div>}
      </div>
      {has('sound') && bug === 'silent' && silentClicks > 0 && <p className="mt-3 font-bold text-artery">Zvučnik: tišina</p>}
      {has('play') && (
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
          <button className="btn" onClick={seq.toggle}>{seq.playing ? 'Zaustavi' : 'Pusti'}</button>
          {has('tempo') && <label className="flex min-w-40 flex-1 items-center gap-2"><span className="whitespace-nowrap">Tempo {bpm}</span><input type="range" min="60" max="180" step="5" value={bpm} onChange={(e) => setBpm(Number(e.target.value))} className="h-10 min-w-0 flex-1 accent-ink" /></label>}
        </div>
      )}
      {has('timing') && !has('tempo') && (
        <div className="mt-4">
          <p className="text-base font-bold">Kašnjenje udara: {seq.late.length ? Math.round(seq.late[seq.late.length - 1]) : 0} ms</p>
          <div className="mt-1 flex h-20 items-end gap-1 border-b-2 border-ink">{Array.from({ length: 16 }, (_, i) => { const v = seq.late[i]; return <span key={i} className="flex-1" style={{ height: v === undefined ? 0 : `${Math.max(4, Math.min(100, v / 5))}%`, background: v !== undefined && v > 25 ? '#b32a35' : '#27704f' }} />; })}</div>
        </div>
      )}
      {has('keys') && (
        <div className="mt-4">
          <div className="flex gap-1">{[60, 62, 64, 65, 67, 69, 71, 72].map((n) => <button key={n} aria-label={`Dirka ${n}`} onPointerDown={() => press(n)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); press(n); } }} className={`h-20 flex-1 border-2 border-ink pb-1 text-sm transition-colors ${message?.[1] === n ? 'bg-[#d9c4e2]' : 'bg-white'}`}><span className="flex h-full items-end justify-center">{n}</span></button>)}</div>
          <p className="mt-2 font-mono text-base">MIDI poruka: {message ? message.join(', ') : '...'}</p>
        </div>
      )}
      {midi && (
        <div className="mt-4 border-t border-rule pt-3">
          <button className="btn quiet" onClick={download}>Preuzmi MIDI fajl</button>
          <p className="mt-2 font-mono text-sm break-words"><strong className="bg-[#fbe3db]">{[...midi.slice(0, 4)].map((b) => b.toString(16).toUpperCase().padStart(2, '0')).join(' ')}</strong> {[...midi.slice(4, 18)].map((b) => b.toString(16).toUpperCase().padStart(2, '0')).join(' ')} ...</p>
        </div>
      )}
    </div>
  );
}
