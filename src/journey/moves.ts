import { INK, tile } from './drawings';
import type { Scene } from './engine';

/** Small "no" shake. */
export const shake = (s: Scene, el: Element) => s.tl().to(el, { x: '+=9', duration: 0.06, yoyo: true, repeat: 5 }).then();
export const pop = (s: Scene, els: Element | Element[], stagger = 0.1) => s.tl().from(els, { scale: 0, duration: 0.5, ease: 'back.out(2)', stagger });

/** Waits until the right drawing is clicked. Wrong clicks shake it and may say something. */
export async function find(s: Scene, items: { el: SVGGElement; label: string }[], right: number, hint: string | ((i: number) => string)) {
  for (;;) {
    const i = await s.tap(items);
    if (i === right) return;
    s.say(typeof hint === 'string' ? hint : hint(i));
    s.mood('think');
    await shake(s, items[i].el);
    s.mood('happy');
  }
}
/** Lets every listed drawing be clicked once, in any order. */
export async function each(s: Scene, items: { el: SVGGElement; label: string }[], act: (i: number, count: number) => Promise<unknown>) {
  const left = items.map((_, i) => i);
  while (left.length) {
    const k = await s.tap(left.map((i) => items[i]));
    const [i] = left.splice(k, 1);
    await act(i, items.length - left.length);
  }
}

/** Final room of a story: the reader connects all parts in order and a signal starts to travel through them. */
export async function chain(s: Scene, names: string[], colors: string[], texts: string[], at: [number, number][], off = '#fff') {
  const d = (i: number) => { const [a, b] = at[i], [x, y] = at[i + 1], my = (b + y) / 2; return `M${a} ${b}C${a} ${my} ${x} ${my} ${x} ${y}`; };
  const wires = names.slice(1).map((_, i) => s.add(`<path d="${d(i)}" fill="none" stroke="${INK}" stroke-width="18" stroke-linecap="round"/><path class="on" d="${d(i)}" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/>`, 0, 0));
  const els = names.map((n, i) => s.add(tile(n, off, 18.5, Math.max(104, n.length * 10 + 26)), ...at[i]));
  pop(s, els, 0.08);
  for (let i = 0; i < names.length; i++) {
    await find(s, els.slice(i).map((el, k) => ({ el, label: names[i + k] })), 0, 'Polako, nešto dolazi pre toga.');
    if (i) await s.tl().to(wires[i - 1].querySelector('.on'), { strokeDashoffset: 0, duration: 0.4, ease: 'power1.inOut' }).then();
    s.tl().to(els[i].querySelector('rect'), { fill: colors[i % colors.length], duration: 0.2 }).fromTo(els[i], { scale: 1.3 }, { scale: 1, duration: 0.5, ease: 'elastic.out(1, .5)' }, 0);
    s.say(texts[i]);
  }
  for (let k = 0; k < 4; k++) {
    const dot = s.add(`<circle r="8" fill="#ffd94a" stroke="${INK}" stroke-width="3"/>`, ...at[0]);
    const t = s.tl({ repeat: -1, delay: k * 0.7 });
    for (let i = 1; i < at.length; i++) t.to(dot, { x: at[i][0], duration: 0.7, ease: 'sine.inOut' }).to(dot, { y: at[i][1], duration: 0.7, ease: 'none' }, '<');
  }
  s.mood('wow');
  s.confetti(215, 180);
  await s.wait(1);
  return els;
}
/** Text broken into centred lines. */
export function lines(t: string, max: number, size = 17, color = INK) {
  const rows = [''];
  t.split(' ').forEach((w) => { const last = rows.length - 1; if (rows[last] && (rows[last] + ' ' + w).length > max) rows.push(w); else rows[last] = `${rows[last]} ${w}`.trim(); });
  return `<text text-anchor="middle" font-size="${size}" font-weight="800" fill="${color}">${rows.map((r, i) => `<tspan x="0" y="${((i - (rows.length - 1) / 2) * size * 1.2 + size * 0.34).toFixed(1)}">${r}</tspan>`).join('')}</text>`;
}
export const paper = (t: string, w: number, h: number, c = '#fff', max = Math.floor(w / 9), size = 17) => `<g><rect class="bg" x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="12" fill="${c}" stroke="${INK}" stroke-width="5"/>${lines(t, max, size)}</g>`;
