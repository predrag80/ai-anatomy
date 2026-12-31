/** A tiny event-driven shop. Pure functions: the same input always gives the same run. */
export type StationId = 'pay' | 'stock' | 'mail' | 'ai';
export type Bug = 'lost' | 'double' | 'poison' | 'inject';
export const TICK = 400;
export const seconds = (ticks: number) => ((ticks * TICK) / 1000).toFixed(1).replace('.', ',');
export const MAX_TRIES = 3;
/** Ticks one message takes at each station. */
const effort: Record<StationId, number> = { pay: 2, stock: 3, mail: 2, ai: 4 };
const SLOW_MAIL = 12;

export interface Order { id: number; at: number; bad: boolean; note?: number; start: Partial<Record<StationId, number>>; done: Partial<Record<StationId, number>> }
export interface Job { id: number; st: StationId; place: 'queue' | 'work' | 'side'; left: number; tries: number; born: number }
export interface Shop {
  t: number;
  orders: Order[];
  belt: { id: number; since: number }[];
  jobs: Job[];
  stockOff: boolean;
  /** The next message at the warehouse is interrupted by a crash. */
  crash: boolean;
  /** The next payment is made, but its confirmation never reaches the queue. */
  cut: boolean;
  lost: number[];
  charges: Record<number, number>;
  skipped: number[];
  workers: number;
}
export interface Rules { bus: boolean; stations: StationId[]; bug?: string }

export const openShop = (workers = 1): Shop => ({ t: 0, orders: [], belt: [], jobs: [], stockOff: false, crash: false, cut: false, lost: [], charges: {}, skipped: [], workers });

export function place(shop: Shop, rules: Rules, { bad = false, note, count = 1 }: { bad?: boolean; note?: number; count?: number } = {}): Shop {
  const first = (shop.orders.at(-1)?.id ?? 0) + 1;
  const fresh = Array.from({ length: count }, (_, i): Order => ({ id: first + i, at: shop.t + i, bad, note, start: {}, done: {} }));
  const next = { ...shop, orders: [...shop.orders, ...fresh].slice(-40) };
  if (rules.bus) return { ...next, belt: [...shop.belt, ...fresh.map((o) => ({ id: o.id, since: o.at }))] };
  return { ...next, jobs: [...shop.jobs, ...fresh.map((o): Job => ({ id: o.id, st: 'pay', place: 'queue', left: 0, tries: 0, born: shop.t }))] };
}

export function advance(old: Shop, rules: Rules): Shop {
  const s = structuredClone(old);
  s.t++;
  const order = (id: number) => s.orders.find((o) => o.id === id);
  for (const b of s.belt.filter((x) => s.t - x.since >= 3)) for (const st of rules.stations) s.jobs.push({ id: b.id, st, place: 'queue', left: 0, tries: 0, born: s.t });
  s.belt = s.belt.filter((x) => s.t - x.since < 3);

  const finished = new Set<Job>();
  for (const st of rules.stations) {
    const mine = s.jobs.filter((j) => j.st === st && j.born < s.t);
    if (st === 'stock' && s.stockOff) continue;
    for (const j of mine.filter((x) => x.place === 'work')) {
      j.left--;
      if (st === 'stock' && s.crash && j.left === 1) {
        s.crash = false;
        s.stockOff = true;
        if (rules.bug === 'lost') { s.lost.push(j.id); finished.add(j); } else j.place = 'queue';
        break;
      }
      if (j.left > 0) continue;
      const o = order(j.id);
      if (st === 'stock' && o?.bad) {
        j.tries++;
        // Going back to the front of the queue blocks everyone behind it.
        j.place = rules.bug !== 'poison' && j.tries >= MAX_TRIES ? 'side' : 'queue';
        continue;
      }
      if (st === 'pay') {
        const paid = s.charges[j.id] ?? 0;
        if (paid && rules.bug !== 'double') s.skipped.push(j.id); else s.charges[j.id] = paid + 1;
        if (s.cut) { s.cut = false; j.place = 'queue'; continue; }
      }
      if (o) o.done[st] = s.t;
      finished.add(j);
      if (!rules.bus && st !== 'mail') s.jobs.push({ id: j.id, st: st === 'pay' ? 'stock' : 'mail', place: 'queue', left: 0, tries: 0, born: s.t });
    }
    if (st === 'stock' && s.stockOff) continue;
    let free = (st === 'ai' ? s.workers : 1) - mine.filter((j) => j.place === 'work' && !finished.has(j)).length;
    for (const j of mine.filter((x) => x.place === 'queue')) {
      if (free-- <= 0) break;
      j.place = 'work';
      j.left = !rules.bus && st === 'mail' ? SLOW_MAIL : effort[st];
      const o = order(j.id);
      if (o) o.start[st] ??= s.t;
    }
  }
  s.jobs = s.jobs.filter((j) => !finished.has(j));
  return s;
}

export const busy = (s: Shop) => s.belt.length > 0 || s.jobs.some((j) => j.place !== 'side' && !(j.st === 'stock' && s.stockOff));
export const waiting = (s: Shop, st: StationId) => s.jobs.filter((j) => j.st === st && j.place === 'queue').length;
