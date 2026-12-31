/** Shared drawings. Each one is centred on 0,0. */
export const INK = '#17203f';

/** AI robot Byte, the guide through every tour. The mouth and eyes are animated by the engine. */
export const robot = `
  <g class="robot-body">
    <path class="jet" d="M-12 33Q0 70 12 33z" fill="#ff8a1f"/><path d="M-6 33Q0 52 6 33z" fill="#ffd94a"/>
    <path d="M0 -28V-42" stroke="${INK}" stroke-width="5"/><circle cy="-46" r="7" fill="#ff5d5d" stroke="${INK}" stroke-width="4"/>
    <rect x="-41" y="-10" width="12" height="22" rx="5" fill="#ff8a1f" stroke="${INK}" stroke-width="4"/><rect x="29" y="-10" width="12" height="22" rx="5" fill="#ff8a1f" stroke="${INK}" stroke-width="4"/>
    <rect x="-33" y="-29" width="66" height="62" rx="19" fill="#ffd94a" stroke="${INK}" stroke-width="4.5"/>
    <rect x="-24" y="-19" width="48" height="40" rx="13" fill="${INK}"/>
    <g class="eyes" fill="#7df3ff"><rect x="-15" y="-11" width="9" height="13" rx="4.5"/><rect x="6" y="-11" width="9" height="13" rx="4.5"/></g>
    <path class="mouth" d="M-8 9Q0 17 8 9" fill="none" stroke="#7df3ff" stroke-width="3.5" stroke-linecap="round"/>
  </g>`;

const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
export const widthOf = (t: string, size = 22) => Math.max(44, t.length * size * 0.52 + 22);
/** A rounded word tile. */
export const tile = (t: string, color: string, size = 22, w = widthOf(t, size), ink = INK) =>
  `<g><rect x="${-w / 2}" y="${-size * 0.95}" width="${w}" height="${size * 1.9}" rx="12" fill="${color}" stroke="${INK}" stroke-width="4"/><text y="${size * 0.34}" text-anchor="middle" font-size="${size}" font-weight="800" fill="${ink}">${esc(t)}</text></g>`;
export const label = (t: string, y = 0, size = 17, color = INK) => `<text y="${y}" text-anchor="middle" font-size="${size}" font-weight="800" fill="${color}">${esc(t)}</text>`;

export const apple = (c = '#e5383b') => `<g><path d="M0 -14C-10 -24 -32 -18 -30 6C-28 26 -12 34 0 27C12 34 28 26 30 6C32 -18 10 -24 0 -14z" fill="${c}" stroke="${INK}" stroke-width="4"/><path d="M0 -14Q0 -26 7 -31" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M6 -24Q18 -36 26 -26Q16 -16 6 -24z" fill="#59c665" stroke="${INK}" stroke-width="3"/><path d="M-19 -2Q-18 -10 -11 -11" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/></g>`;
export const banana = (c = '#ffd94a') => `<g><path d="M-30 -20C-30 14 -4 32 30 18C34 16 33 9 28 9C4 12 -12 -2 -17 -24C-19 -31 -30 -29 -30 -20z" fill="${c}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M-22 -14C-19 6 -4 20 18 19" stroke="${INK}" stroke-width="2.5" fill="none" opacity=".45"/></g>`;
export const cat = `<g><path d="M-26 -10L-24 -34L-9 -22H9L24 -34L26 -10Q30 28 0 28Q-30 28 -26 -10z" fill="#ff8a1f" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><circle cx="-10" cy="-2" r="4" fill="${INK}"/><circle cx="10" cy="-2" r="4" fill="${INK}"/><path d="M-5 9L0 13L5 9" fill="none" stroke="${INK}" stroke-width="3"/></g>`;
export const dog = `<g><path d="M-22 -22Q-38 -26 -36 6Q-34 14 -24 6zM22 -22Q38 -26 36 6Q34 14 24 6z" fill="#8a5a34" stroke="${INK}" stroke-width="4"/><path d="M-24 -20Q0 -36 24 -20Q30 28 0 28Q-30 28 -24 -20z" fill="#e9b877" stroke="${INK}" stroke-width="4"/><circle cx="-9" cy="-5" r="4" fill="${INK}"/><circle cx="9" cy="-5" r="4" fill="${INK}"/><ellipse cy="8" rx="7" ry="5" fill="${INK}"/></g>`;
export const check = `<g><circle r="24" fill="#27a567" stroke="#fff" stroke-width="5"/><path d="M-11 1L-3 10L12 -8" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>`;
export const cross = `<g><circle r="24" fill="#e5383b" stroke="#fff" stroke-width="5"/><path d="M-9 -9L9 9M9 -9L-9 9" stroke="#fff" stroke-width="6" stroke-linecap="round"/></g>`;
export const lamp = (on: boolean, c = '#ffd94a', r = 17) => `<g><circle r="${r}" fill="${on ? c : '#fff'}" stroke="${INK}" stroke-width="4"/></g>`;
