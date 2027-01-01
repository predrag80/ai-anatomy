import { INK, label } from '../drawings';

/** Drawings used only by the system design stories. Each one is centred on 0,0. */
export const person = (c = '#ffd2a8') => `<g><circle r="27" fill="${c}" stroke="${INK}" stroke-width="5"/><circle cx="-9" cy="-4" r="3.6" fill="${INK}"/><circle cx="9" cy="-4" r="3.6" fill="${INK}"/><path class="lips" d="M-9 8Q0 18 9 8" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/></g>`;
export const feel = (el: Element, glad: boolean) => el.querySelector('.lips')?.setAttribute('d', glad ? 'M-9 8Q0 18 9 8' : 'M-9 14Q0 5 9 14');
export const pot = (c: string, name: string, w = 120) => `<g><path d="M${-w / 2} -28H${w / 2}V18Q${w / 2} 44 ${w / 2 - 26} 44H${-w / 2 + 26}Q${-w / 2} 44 ${-w / 2} 18z" fill="${c}" stroke="${INK}" stroke-width="5"/><path d="M${-w / 2 - 10} -28H${w / 2 + 10}" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>${label(name, 14, w > 110 ? 20 : 16)}</g>`;
/** A labelled box that things are put into. */
export const bin = (c: string, name: string, w = 130, h = 66) => `<g><path d="M${-w / 2} ${-h / 2}V${h / 2}H${w / 2}V${-h / 2}" fill="${c}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>${label(name, 9, 18)}</g>`;
export const engine = (c: string, name: string) => `<g><path d="M-46 -22H-30V-38H30V-22H46V-8H56V18H46V32H-46V18H-56V-8H-46z" fill="${c}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>${[-16, 0, 16].map((x) => `<path d="M${x} -38V-48" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`).join('')}${label(name, 8, 19)}</g>`;
export const plug = `<g><circle r="30" fill="#ffd94a" stroke="${INK}" stroke-width="5"/><path d="M5 -18L-10 4H0L-5 19L11 -4H1z" fill="${INK}"/></g>`;
export const book = `<g><rect x="-24" y="-30" width="48" height="60" rx="5" fill="#8fe6b4" stroke="${INK}" stroke-width="5"/><path d="M-14 -30V30M-4 -12H14M-4 0H14M-4 12H8" stroke="${INK}" stroke-width="4"/></g>`;
const icon = (d: string) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
export const icons = {
  library: icon('M-18 -14V16M-8 -14V16M2 -14V16M10 -12L20 15M-24 18H24'),
  paper: icon('M-15 -18H8L16 -9V18H-15zM-7 -4H8M-7 6H8'),
  code: icon('M-9 -12L-21 1L-9 14M9 -12L21 1L9 14M4 -16L-4 18'),
  check: icon('M-17 2L-5 14L18 -12'),
  eye: `${icon('M-23 0Q0 -24 23 0Q0 24 -23 0z')}<circle r="6" fill="${INK}"/>`,
  lead: `${icon('M0 -6V4M-18 16V6H18V16')}<circle cy="-12" r="6" fill="${INK}"/><circle cx="-18" cy="17" r="5" fill="${INK}"/><circle cx="18" cy="17" r="5" fill="${INK}"/>`,
};
