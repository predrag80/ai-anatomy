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
