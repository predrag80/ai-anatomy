import type { World } from './engine';
import { INK, robot } from './drawings';

export const ROOM = 1040;
export interface Room { id: string; name: string; color: string; dark: string; wall?: 'dots' | 'stripes' | 'flags' | 'stars' | 'tiles' | 'waves' }

const rep = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join('');
const L = 215 - ROOM / 2;
const walls: Record<NonNullable<Room['wall']>, (d: string) => string> = {
  dots: (d) => rep(78, (i) => `<circle cx="${L + 40 + (i % 13) * 80 + (Math.floor(i / 13) % 2) * 40}" cy="${34 + Math.floor(i / 13) * 62}" r="9" fill="${d}" opacity=".3"/>`),
  stripes: (d) => rep(9, (i) => `<rect x="${L + 20 + i * 120}" y="0" width="60" height="372" fill="${d}" opacity=".22"/>`),
  flags: (d) => `<path d="M${L} 26H${L + ROOM}" stroke="${INK}" stroke-width="4"/>${rep(10, (i) => `<path d="M${L + 10 + i * 104} 26h80l-40 40z" fill="${['#ffd94a', '#5b7cff', '#3fd6b0', '#ff7a6b'][i % 4]}"/>`)}<rect x="${L}" y="300" width="${ROOM}" height="72" fill="${d}" opacity=".25"/>`,
  stars: () => rep(80, (i) => `<circle cx="${L + 14 + ((i * 263) % (ROOM - 28))}" cy="${12 + ((i * 139) % 350)}" r="${1.5 + (i % 3)}" fill="#fff" class="twinkle"/>`),
  tiles: (d) => rep(60, (i) => `<rect x="${L + 12 + (i % 12) * 86}" y="${12 + Math.floor(i / 12) * 72}" width="74" height="60" rx="10" fill="${d}" opacity="${0.12 + ((i * 7) % 4) * 0.07}"/>`),
  waves: (d) => rep(5, (k) => `<path d="M${L} ${50 + k * 74}${rep(13, () => 'q20 -26 40 0t40 0')}" fill="none" stroke="${d}" stroke-width="9" opacity=".3"/>`),
};

/** A story happens on one floor of the building: rooms side by side, with doors between them. */
export function floorOfRooms(rooms: Room[], above: string, below: string): World {
  const from = L - 1500, width = rooms.length * ROOM + 3000;
  return {
    zones: rooms,
    origin: (i) => [i * ROOM, 0],
    rail: 372,
    html: `
      <rect x="${from}" y="-900" width="${width}" height="900" fill="${above}"/><rect x="${from}" y="440" width="${width}" height="900" fill="${below}"/>
      <rect x="${from}" y="0" width="${width}" height="440" fill="${INK}"/>
      ${rooms.map((r, i) => `<g transform="translate(${i * ROOM} 0)"><rect x="${L}" y="0" width="${ROOM + 1}" height="440" fill="${r.color}"/><g class="art">${walls[r.wall ?? 'dots'](r.dark)}</g><rect x="${L}" y="372" width="${ROOM + 1}" height="68" fill="${r.dark}"/></g>`).join('')}
      ${rep(rooms.length + 1, (i) => `<path d="M${L + i * ROOM - 17} 0h34v190h-34z" fill="${INK}"/><rect x="${L + i * ROOM - 17}" y="400" width="34" height="40" fill="${INK}"/>`)}
      <rect x="${from}" y="-10" width="${width}" height="20" fill="${INK}"/><rect x="${from}" y="430" width="${width}" height="20" fill="${INK}"/>
      <path class="flow" d="M${L} 408H${L + rooms.length * ROOM}" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-dasharray="2 34" opacity=".7"/>
      ${rooms.map((_, i) => `<g class="stage" data-stage="${i}" transform="translate(${i * ROOM} 0)"></g>`).join('')}
      <g class="robot">${robot}</g>`,
  };
}
