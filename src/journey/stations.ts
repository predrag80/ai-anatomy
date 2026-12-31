import type { Station } from './engine';
import { floors, H, INK, TOP } from './world';

const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
/** A rounded word tile around 0,0. */
const tile = (t: string, color: string, size = 22, w = Math.max(44, t.length * size * 0.52 + 22)) =>
  `<g><rect x="${-w / 2}" y="${-size * 0.95}" width="${w}" height="${size * 1.9}" rx="12" fill="${color}" stroke="${INK}" stroke-width="4"/><text y="${size * 0.34}" text-anchor="middle" font-size="${size}" font-weight="800" fill="${INK}">${esc(t)}</text></g>`;
const widthOf = (t: string, size = 22) => Math.max(44, t.length * size * 0.52 + 22);
const colors = ['#ffd94a', '#ff7a6b', '#6fd0ff', '#ff92c6', '#fff'];
/** Positions tiles next to each other, centred on x. */
function inRow(words: string[], x: number, gap: number, size = 22) {
  const w = words.map((t) => widthOf(t, size));
  let left = x - (w.reduce((a, b) => a + b, 0) + gap * (w.length - 1)) / 2;
  return w.map((n) => { const c = left + n / 2; left += n + gap; return c; });
}

export const stations: Station[] = [
  { id: 'start', floor: 'models', title: 'Kako radi AI?', async run(s) {
    s.say('Zdravo, ja sam Iskra! Ova zgrada je AI, a svaki sprat radi svoj deo posla.');
    await s.overview(0);
    s.tl().from(s.$('.labels text'), { scale: 0, transformOrigin: '50% 50%', duration: 0.5, ease: 'back.out(1.8)', stagger: 0.12 });
    await s.go(900, 220, 7, 0.1);
    s.tl({ repeat: -1 }).to(s.spark, { rotation: 10, duration: 0.4 }).to(s.spark, { rotation: -10, duration: 0.8 }).to(s.spark, { rotation: 0, duration: 0.4 });
    await s.next('Kreni na put');
  } },

  { id: 'question', floor: 'production', title: 'Aplikacija', async run(s) {
    s.say('Sve počinje pitanjem. Klikni na jedno.');
    await s.go(330, 300);
    const { questions } = await import('./questions');
    const chips = questions.map((q, i) => s.add(`<g><rect x="-64" y="-30" width="128" height="60" rx="14" fill="${colors[i]}" stroke="${INK}" stroke-width="4"/><text text-anchor="middle" font-size="16.5" font-weight="800" fill="${INK}"><tspan x="0" y="-4">${q.text.split(' ').slice(0, 2).join(' ')}</tspan><tspan x="0" y="16">${q.text.split(' ').slice(2).join(' ')}</tspan></text></g>`, 200, 158 + i * 76));
    s.tl().from(chips, { scale: 0, duration: 0.5, ease: 'back.out(2)', stagger: 0.12 });
    const n = await s.tap(chips.map((el, i) => ({ el, label: questions[i].text })));
    s.pick(n);
    s.mood('wow');
    await s.tl().to(chips.filter((_, i) => i !== n), { scale: 0, duration: 0.3 }).to(chips[n], { x: 330, y: 200, duration: 0.5, ease: 'power2.out' }).to(chips[n], { y: 300, scale: 0, duration: 0.35, ease: 'power2.in' }).then();
    s.mood('happy');
    s.confetti(330, 300);
    s.say('Ham! Pitanje je sada kod mene. Nosim ga dole, kroz sve spratove.');
    await s.next('Zaroni');
  } },

  { id: 'security', floor: 'security', title: 'Bezbednost', async run(s) {
    s.say('Prvo stiže čuvar. Klikni na poruku koju ne treba pustiti.');
    const beam = s.add(`<rect x="-74" y="-4" width="148" height="8" fill="#7dffb2" opacity=".9"/>`, 200, 230);
    s.tl({ repeat: -1, yoyo: true }).to(beam, { y: 400, duration: 1.3, ease: 'sine.inOut' });
    const guard = s.add(`<g><rect x="-34" y="-30" width="68" height="60" rx="16" fill="#dfe8ff" stroke="${INK}" stroke-width="5"/><rect x="-24" y="-16" width="48" height="20" rx="10" fill="${INK}"/><circle class="eye" cx="-8" cy="-6" r="6" fill="#ff4d4d"/><path d="M0 -30V-48" stroke="${INK}" stroke-width="5"/><circle cy="-52" r="7" fill="#ffd94a" stroke="${INK}" stroke-width="4"/><path d="M-14 16H14" stroke="${INK}" stroke-width="5" stroke-linecap="round"/></g>`, 200, 98);
    s.tl({ repeat: -1, yoyo: true }).to(guard.querySelector('.eye'), { attr: { cx: 10 }, duration: 0.8, ease: 'sine.inOut' });
    await s.go(352, 384, 0.7);
    const msgs = ['Recept za supu', 'Tuđa lozinka!', s.q.text];
    const cards = msgs.map((m, i) => s.add(tile(m, i === 1 ? '#e2c6ff' : '#fff', 17, 178), 200, 180 + i * 62));
    s.tl().from(cards, { x: 620, duration: 0.7, ease: 'back.out(1.2)', stagger: 0.16 });
    let first = true;
    for (;;) {
      const left = cards.map((el, i) => ({ el, label: msgs[i] }));
      const i = await s.tap(left);
      if (i === 1) break;
      if (first) s.say('Ta poruka je u redu. Potraži onu koja traži tuđu tajnu.');
      first = false;
      await s.tl().to(cards[i], { x: '+=10', duration: 0.06, yoyo: true, repeat: 5 }).then();
    }
    s.mood('wow');
    const stop = s.add(`<g><circle r="46" fill="#e5383b" stroke="#fff" stroke-width="7"/><path d="M-22 -22L22 22M22 -22L-22 22" stroke="#fff" stroke-width="11" stroke-linecap="round"/></g>`, 200, 242, 0);
    await s.tl().to(stop, { scale: 1, duration: 0.3, ease: 'back.out(3)' }).to(cards[1], { rotation: 25, duration: 0.2 }).to([cards[1], stop], { y: 620, duration: 0.6, ease: 'power2.in' }).to([cards[0], cards[2]], { x: 330, opacity: 0, scale: 0.4, duration: 0.5 }).then();
    s.mood('happy');
    s.say('Stop! Loša poruka ne prolazi, a naše pitanje ide dalje.');
    await s.next('Idemo niže');
  } },

  { id: 'context', floor: 'context', title: 'Kontekst', async run(s) {
    s.say('AI ne zna sve napamet. Klikni na knjigu koja može da pomogne.');
    await s.go(330, 368, 0.85);
    const names = ['Kuvar', s.q.book, 'Traktori'];
    const books = names.map((b, i) => s.add(`<g><rect x="-36" y="-48" width="72" height="96" rx="6" fill="${['#ff7a6b', '#ffd94a', '#3fd6b0'][i]}" stroke="${INK}" stroke-width="4"/><path d="M-24 -48V48" stroke="${INK}" stroke-width="3"/><text x="5" y="5" text-anchor="middle" font-size="14" font-weight="800" fill="${INK}">${b.split(' ').map((w, k, a) => `<tspan x="6" dy="${k ? 15 : -(a.length - 1) * 7}">${w}</tspan>`).join('')}</text></g>`, 122 + i * 84, 240));
    s.tl().from(books, { y: 60, opacity: 0, duration: 0.6, ease: 'bounce.out', stagger: 0.15 });
    let hint = false;
    for (;;) {
      const i = await s.tap(books.map((el, k) => ({ el, label: names[k] })));
      if (i === 1) break;
      if (!hint) s.say('Zanimljivo, ali to nam sada ne pomaže. Probaj drugu.');
      hint = true;
      await s.tl().to(books[i], { rotation: 8, duration: 0.07, yoyo: true, repeat: 5 }).then();
    }
    const page = s.add(`<g><rect x="-24" y="-32" width="48" height="64" fill="#fff" stroke="${INK}" stroke-width="4"/><path d="M-14 -16H14M-14 -4H14M-14 8H14M-14 20H4" stroke="#8455dd" stroke-width="5"/></g>`, 206, 240, 0);
    await s.tl().to([books[0], books[2]], { opacity: 0.25, duration: 0.3 }).to(books[1], { scale: 1.35, y: 200, duration: 0.4, ease: 'back.out(2)' }).to(page, { scale: 1.3, y: 110, duration: 0.5, ease: 'back.out(2)' }).to(page, { rotation: 360, x: 330, y: 340, scale: 0.4, duration: 0.8, ease: 'power2.inOut' }).to(page, { opacity: 0, duration: 0.1 }).then();
    s.confetti(330, 350);
    s.say('Prava strana ide sa nama. Tako AI odgovara na osnovu teksta, a ne po sećanju.');
    await s.next('Idemo niže');
  } },

  { id: 'tokens', floor: 'data', title: 'Podaci', async run(s) {
    s.say('AI ne čita rečenice kao ti. Klikni na makaze da je isečeš.');
    await s.go(330, 90, 0.8);
    const size = 20;
    const joined = inRow(s.q.pieces, 222, -3, size);
    const apart = inRow(s.q.pieces, 222, 6, size);
    const tiles = s.q.pieces.map((p, i) => s.add(`<g><g class="word">${tile(p, '#fff', size)}</g><g class="num" opacity="0">${tile(String([4821, 316, 9074, 2250, 63][i]), colors[i], size)}</g></g>`, joined[i], 326));
    s.tl().from(tiles, { x: '-=500', duration: 0.9, ease: 'power2.out' });
    await s.wait(0.9);
    const cutter = s.add(`<g><circle cx="-15" cy="-46" r="14" fill="none" stroke="#e5383b" stroke-width="9"/><circle cx="15" cy="-46" r="14" fill="none" stroke="#e5383b" stroke-width="9"/><path class="a" d="M-10 -34L10 26" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path class="b" d="M10 -34L-10 26" stroke="${INK}" stroke-width="9" stroke-linecap="round"/></g>`, 200, 200, 1.15);
    await s.tap([{ el: cutter, label: 'Iseci rečenicu' }]);
    const cut = s.tl();
    for (let i = 0; i < tiles.length - 1; i++) {
      const x = (joined[i] + joined[i + 1]) / 2;
      cut.to(cutter, { x, duration: 0.22 }).to(cutter, { y: 258, duration: 0.12, ease: 'power2.in' }).to(tiles.slice(0, i + 1), { x: '-=4', duration: 0.1 }, '<').to(tiles[i], { fill: colors[i], duration: 0.1 }, '<').to(cutter, { y: 200, duration: 0.14 });
    }
    tiles.forEach((t, i) => cut.to(t, { x: apart[i], duration: 0.3 }, 'end').call(() => t.querySelector('.word rect')!.setAttribute('fill', colors[i]), [], 'end'));
    cut.to(cutter, { y: -60, duration: 0.4 }, 'end');
    await cut.then();
    s.say('Ovi delovi se zovu tokeni. Računar radi samo sa brojevima, pa klikni na bilo koji.');
    await s.tap(tiles.map((el, i) => ({ el, label: s.q.pieces[i] })));
    const flip = s.tl();
    tiles.forEach((t, i) => flip.to(t, { scaleY: 0, duration: 0.16 }, i * 0.14).set(t.querySelector('.word'), { opacity: 0 }).set(t.querySelector('.num'), { opacity: 1 }).to(t, { scaleY: 1, duration: 0.3, ease: 'back.out(3)' }));
    s.mood('wow');
    await flip.then();
    s.say('Svaki token je dobio svoj broj. Ovako tekst izgleda računaru.');
    await s.next('Šta znače ti brojevi?');
  } },

  { id: 'meaning', floor: 'data', title: 'Podaci: značenje', async run(s) {
    const word = s.q.pieces[s.q.focus];
    s.tl().to(s.$('[data-floor="4"] .art'), { opacity: 0.15, duration: 0.5 });
    const night = s.add(`<rect x="-3000" y="-211" width="6000" height="431" fill="#123b4a"/>${Array.from({ length: 70 }, (_, i) => `<circle cx="${-900 + ((i * 263) % 1800)}" cy="${-190 + ((i * 139) % 390)}" r="${1.5 + (i % 3)}" fill="#fff" opacity=".7"/>`).join('')}`, 200, 220);
    s.tl().from(night, { opacity: 0, duration: 0.6 });
    s.say(`Reči sličnog značenja stoje blizu, kao zvezde. Kojoj grupi pripada „${word}“?`);
    const groups: [string[], number, number, string][] = [[['hleb', 'sir', 'supa'], 126, 104, '#ff7a6b'], [s.q.near, 296, 176, '#ffd94a'], [['auto', 'voz', 'brod'], 136, 268, '#6fd0ff']];
    const off: [number, number][] = [[-32, -44], [34, -38], [2, 32]];
    const clusters = groups.map(([w, x, y, c]) => s.add(`<g><circle r="74" fill="${c}" opacity=".18"/><circle r="74" fill="none" stroke="${c}" stroke-width="3" stroke-dasharray="4 9"/>${w.map((t, i) => `<circle cx="${off[i][0]}" cy="${off[i][1]}" r="7" fill="${c}"/><text x="${off[i][0]}" y="${off[i][1] + 22}" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">${t}</text>`).join('')}</g>`, x, y));
    s.tl().from(clusters, { scale: 0, duration: 0.6, ease: 'back.out(1.6)', stagger: 0.15 });
    const star = s.add(tile(word, '#fff', 20), 290, 376);
    void s.go(200, 384, 0.7);
    s.tl({ repeat: -1, yoyo: true }).to(star, { y: 368, duration: 0.6, ease: 'sine.inOut' });
    let told = false;
    for (;;) {
      const i = await s.tap(clusters.map((el, k) => ({ el, label: groups[k][0].join(', ') })));
      if (i === 1) break;
      if (!told) s.say(`„${word}“ baš i ne ide uz „${groups[i][0][0]}“. Probaj drugu grupu.`);
      told = true;
      await s.tl().to(clusters[i], { x: '+=8', duration: 0.06, yoyo: true, repeat: 5 }).then();
    }
    s.tl().to(star, { x: 296, y: 176, scale: 0.85, duration: 0.9, ease: 'back.inOut(1.2)', overwrite: true });
    await s.wait(0.9);
    const lines = s.add(off.map(([x, y]) => `<path d="M0 0L${x} ${y}" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`).join(''), 296, 176);
    star.parentElement!.append(star);
    s.tl().from(lines.children, { opacity: 0, duration: 0.3, stagger: 0.12 }).to([clusters[0], clusters[2]], { opacity: 0.3, duration: 0.4 }, 0);
    s.confetti(296, 172);
    s.say('Tako je! Brojevi govore koliko su značenja blizu jedno drugom.');
    await s.next('U srce modela');
  } },

  { id: 'attention', floor: 'models', title: 'Model: pažnja', async run(s) {
    s.say('Sada reči gledaju jedna drugu. Klikni na bilo koju.');
    await s.go(222, 380, 0.85);
    const n = s.q.pieces.length;
    const pts = s.q.pieces.map((_, i): [number, number] => { const a = Math.PI * (1.02 + (0.96 * i) / (n - 1)); return [222 + Math.cos(a) * 116, 262 + Math.sin(a) * 168]; });
    const beams = s.add('', 0, 0);
    const words = s.q.pieces.map((p, i) => s.add(tile(p, colors[i], 21), ...pts[i]));
    s.tl().from(words, { scale: 0, duration: 0.5, ease: 'back.out(2)', stagger: 0.1 });
    for (let round = 0; round < 3; round++) {
      const i = await s.tap(words.map((el, k) => ({ el, label: s.q.pieces[k] })));
      beams.innerHTML = s.q.gaze[i].map((g, k) => (g ? `<path d="M${pts[i][0]} ${pts[i][1]}Q222 262 ${pts[k][0]} ${pts[k][1]}" fill="none" stroke="#ffd94a" stroke-width="${g * g * 2 + 1}" stroke-linecap="round" opacity="${0.35 + g * 0.2}" pathLength="1" stroke-dasharray="1 1"/>` : '')).join('');
      s.tl().fromTo(beams.children, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.6, ease: 'power2.out', stagger: 0.08 });
      const best = s.q.gaze[i].indexOf(Math.max(...s.q.gaze[i]));
      const t = s.tl();
      words.forEach((w, k) => t.to(w, { scale: k === i ? 1.12 : 0.85 + s.q.gaze[i][k] * 0.12, duration: 0.4, ease: 'back.out(2)' }, 0));
      s.say(`„${s.q.pieces[i]}“ najviše gleda u „${s.q.pieces[best]}“. ${round === 0 ? 'Deblji zrak znači jaču vezu. Klikni na još jednu.' : round === 1 ? 'Probaj još jednu.' : 'Tako model shvata celu rečenicu, a ne samo pojedine reči.'}`);
      await s.wait(0.7);
    }
    await s.next('Odakle to zna?');
  } },

  { id: 'learning', floor: 'foundations', title: 'Osnove: učenje', async run(s) {
    s.say('Niko mu nije napisao pravila. Vežbao je. Klikni na lopticu i gađaj metu.');
    await s.go(92, 330, 0.8);
    const target = s.add(`<g>${[['#fff', 58], ['#e5383b', 44], ['#fff', 30], ['#e5383b', 16]].map(([c, r]) => `<circle r="${r}" fill="${c}" stroke="${INK}" stroke-width="3"/>`).join('')}</g>`, 306, 196);
    const knobs = [0, 1, 2].map((i) => s.add(`<g><circle r="19" fill="#fff" stroke="${INK}" stroke-width="5"/><path d="M0 0V-14" stroke="#e25a9d" stroke-width="6" stroke-linecap="round"/></g>`, 128 + i * 50, 398));
    const meter = s.add(`<rect x="-70" y="-13" width="140" height="26" rx="13" fill="#fff" stroke="${INK}" stroke-width="4"/><rect class="fill" x="-66" y="-9" width="132" height="18" rx="9" fill="#e5383b"/><text y="-21" text-anchor="middle" font-size="17" font-weight="800" fill="${INK}">greška</text>`, 170, 110);
    s.tl().from([target, meter, ...knobs], { scale: 0, duration: 0.5, ease: 'back.out(2)', stagger: 0.08 });
    const hits: [number, number][] = [[236, 334], [352, 96], [336, 226], [306, 196]];
    const lines = ['Uf, daleko! Dugmići se malo okreću, pa pokušavamo ponovo.', 'Sada preko mete. Opet malo okrećemo dugmiće.', 'Sve bliže! Greška je sve manja. Još jednom.', 'Pogodak! AI je ovo ponovio milijarde puta, sa milijardama dugmića.'];
    for (let i = 0; i < hits.length; i++) {
      const ball = s.add(`<g><circle r="17" fill="#5b7cff" stroke="${INK}" stroke-width="4"/><path d="M-8 -8a11 11 0 0 1 8-4" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/></g>`, 150, 318, 0);
      s.tl().to(ball, { scale: 1, duration: 0.3, ease: 'back.out(3)' });
      await s.tap([{ el: ball, label: 'Gađaj metu' }]);
      const [x, y] = hits[i];
      await s.tl().to(ball, { x, duration: 0.7, ease: 'none' }).to(ball, { y: Math.min(y, 200) - 90, duration: 0.35, ease: 'power2.out' }, 0).to(ball, { y, scale: 0.8, duration: 0.35, ease: 'power2.in' }, 0.35).then();
      const left = [0.8, 0.5, 0.22, 0.02][i];
      const t = s.tl();
      t.to(meter.querySelector('.fill'), { attr: { width: 132 * left }, fill: left < 0.3 ? '#27a567' : '#e5383b', duration: 0.5 }, 0);
      knobs.forEach((k, j) => t.to(k, { rotation: `+=${[70, -50, 25, 0][i] * (j % 2 ? -1 : 1.4)}`, duration: 0.6, ease: 'back.out(2)' }, 0));
      if (i < 3) t.to(ball, { opacity: 0.35, duration: 0.3 }, 0.2);
      else { s.mood('wow'); s.confetti(306, 196); t.to(target, { scale: 1.2, duration: 0.2, yoyo: true, repeat: 3 }, 0); }
      s.say(lines[i]);
      await t.then();
    }
    await s.next('A ko sve to računa?');
  } },

  { id: 'power', floor: 'infrastructure', title: 'Infrastruktura', async run(s) {
    s.say('Ovo je mašinska sala. Jedan radnik računa sam, i to traje.');
    await s.go(330, 372, 0.75);
    const chips = Array.from({ length: 48 }, (_, i) => s.add(`<g><rect x="-13" y="-13" width="26" height="26" rx="6" fill="#3b4396" stroke="#59e0ff" stroke-width="2" stroke-opacity=".35"/><g class="face" opacity="0"><circle cx="-5" cy="-2" r="2.6" fill="${INK}"/><circle cx="5" cy="-2" r="2.6" fill="${INK}"/><path d="M-5 5Q0 9 5 5" stroke="${INK}" stroke-width="2" fill="none"/></g></g>`, 92 + (i % 8) * 33, 62 + Math.floor(i / 8) * 36));
    s.tl().from(chips, { scale: 0, duration: 0.3, stagger: 0.012 });
    const on = (i: number, c: string) => { const g = chips[i]; return s.tl().to(g.querySelector('rect'), { fill: c, duration: 0.12 }).to(g.querySelector('.face'), { opacity: 1, duration: 0.1 }, 0).fromTo(g, { scale: 1.35 }, { scale: 1, duration: 0.3, ease: 'back.out(3)' }, 0); };
    await s.wait(0.7);
    for (let i = 0; i < 4; i++) { on(i, '#ffd94a'); await s.wait(0.55); }
    s.say('Presporo! Klikni na prekidač i probudi sve radnike.');
    const lever = s.add(`<g><rect x="-34" y="-20" width="68" height="40" rx="20" fill="#e5383b" stroke="#fff" stroke-width="5"/><circle class="knob" cx="-14" r="14" fill="#fff"/></g>`, 206, 320, 1.15);
    s.tl().from(lever, { scale: 0, duration: 0.4, ease: 'back.out(2)' });
    await s.tap([{ el: lever, label: 'Uključi sve radnike' }]);
    await s.tl().to(lever.querySelector('.knob'), { attr: { cx: 14 }, duration: 0.2 }).to(lever.querySelector('rect'), { fill: '#27a567', duration: 0.2 }, 0).then();
    chips.forEach((_, i) => { s.tl().call(() => { on(i, ['#ffd94a', '#3fd6b0', '#ff92c6', '#6fd0ff'][(i + Math.floor(i / 8)) % 4]); }, [], ((i % 8) + Math.floor(i / 8)) * 0.05); });
    s.mood('wow');
    s.say('Hiljade malih radnika računa u isto vreme. To je grafička kartica.');
    await s.wait(1);
    s.tl({ repeat: -1 }).to(chips, { y: '-=6', duration: 0.25, yoyo: true, repeat: 1, stagger: { each: 0.03, grid: [6, 8], from: 'start' } });
    s.confetti(206, 160);
    await s.next('Vodi energiju u model');
  } },

  { id: 'words', floor: 'models', title: 'Model: odgovor', async run(s) {
    s.say('Model ima energiju i počinje da piše. Klikni na najveći balon, to je najverovatniji nastavak.');
    await s.go(330, 356, 0.8);
    const strip = s.add(`<rect x="-154" y="-34" width="308" height="68" rx="16" fill="#fff" stroke="${INK}" stroke-width="5"/>`, 222, 66);
    const line = s.add(`<text text-anchor="middle" font-size="17" font-weight="800" fill="${INK}"></text>`, 222, 66).firstElementChild!;
    s.tl().from(strip, { scaleX: 0, duration: 0.4, ease: 'back.out(1.4)' });
    const done: string[] = [];
    const show = () => { // two lines at most
      const cut = done.length > 2 ? 2 : done.length;
      const rows = [done.slice(0, cut).join(' '), done.slice(cut).join(' ')].filter(Boolean);
      line.innerHTML = rows.map((r, i) => `<tspan x="0" y="${rows.length === 1 ? 6 : -4 + i * 22}">${esc(r)}</tspan>`).join('');
    };
    for (const [round, step] of s.q.answer.entries()) {
      const rest = 100 - step.chance;
      const opts: [string, number][] = [[step.right, step.chance], [step.others[0], Math.round(rest * 0.7)], [step.others[1], Math.max(1, Math.round(rest * 0.1))]];
      const spots: [number, number][] = [[[204, 206], [120, 330], [246, 338]], [[250, 200], [110, 260], [206, 344]], [[150, 214], [298, 196], [226, 336]], [[214, 220], [118, 340], [326, 252]]][round] as [number, number][];
      const balloons = opts.map(([t, p], i) => {
        const r = [70, 42, 34][i];
        const parts = t.split(' ');
        const half = Math.ceil(parts.length / 2);
        const rows = t.length > 9 && parts.length > 1 ? [parts.slice(0, half).join(' '), parts.slice(half).join(' ')] : [t];
        const size = i === 0 ? 19 : i === 2 && t.length > 11 ? 11.5 : 14;
        return s.add(`<g><path d="M0 ${r}q8 16 0 30" stroke="${INK}" stroke-width="3" fill="none"/><circle r="${r}" fill="${colors[(i + round) % 4]}" stroke="${INK}" stroke-width="4"/><text text-anchor="middle" font-size="${size}" font-weight="800" fill="${INK}">${rows.map((x, k) => `<tspan x="0" y="${(k - (rows.length - 1) / 2) * size * 1.05 - 2}">${esc(x)}</tspan>`).join('')}<tspan x="0" y="${rows.length * size * 0.55 + size * 0.75}" font-weight="400">${p}%</tspan></text></g>`, ...spots[i]);
      });
      s.tl().from(balloons, { y: 560, duration: 0.7, ease: 'back.out(1.2)', stagger: 0.08 });
      balloons.forEach((b, i) => s.tl({ repeat: -1, yoyo: true, delay: 0.8 }).to(b, { y: `-=${8 + i * 3}`, duration: 0.9 + i * 0.2, ease: 'sine.inOut' }));
      let teased = false;
      for (;;) {
        const i = await s.tap(balloons.map((el, k) => ({ el, label: `${opts[k][0]}, ${opts[k][1]}%` })));
        if (i === 0) break;
        if (!teased) s.say(`„${opts[i][0]}“? Smešno, ali malo verovatno. Probaj najveći balon.`);
        teased = true;
        await s.tl().to(balloons[i], { scale: 0, duration: 0.18 }).to(balloons[i], { scale: 1, duration: 0.4, ease: 'elastic.out(1, .5)' }).then();
      }
      await s.tl().to(balloons.slice(1), { opacity: 0, scale: 0.4, duration: 0.25 }).to(balloons[0], { x: 222, y: 70, scale: 0.3, duration: 0.45, ease: 'power2.in', overwrite: true }, 0).set(balloons[0], { opacity: 0 }).then();
      done.push(step.right);
      show();
      s.tl().fromTo(strip, { scale: 1.06 }, { scale: 1, duration: 0.4, ease: 'elastic.out(1, .5)' });
      s.say(['Odlično! Zatim bira sledeći deo, pa sledeći...', 'Svaki izbor zavisi od svega što je već napisano.', 'Još samo jedan deo.', 'Gotovo! Odgovor je nastao deo po deo. AI bira ono što je verovatno, zato ponekad i pogreši.'][round]);
    }
    s.confetti(222, 90);
    await s.next('Idemo gore');
  } },

  { id: 'agent', floor: 'agents', title: 'Agenti', async run(s) {
    s.say('AI može nešto i da uradi. Zamolili smo ga za sliku, pa klikni na pravi alat.');
    await s.go(350, 300, 0.7);
    const bot = s.add(`<g><rect x="-44" y="-8" width="88" height="74" rx="16" fill="#fff" stroke="${INK}" stroke-width="5"/><g class="head"><rect x="-36" y="-72" width="72" height="56" rx="18" fill="#6fd0ff" stroke="${INK}" stroke-width="5"/><circle cx="-14" cy="-46" r="7" fill="${INK}"/><circle cx="14" cy="-46" r="7" fill="${INK}"/><path d="M-10 -30Q0 -23 10 -30" stroke="${INK}" stroke-width="4" fill="none"/></g></g>`, 132, 284);
    const arm = s.add(`<path d="M0 0Q30 -10 50 10" stroke="${INK}" stroke-width="13" fill="none" stroke-linecap="round"/>`, 174, 300);
    s.tl({ repeat: -1, yoyo: true }).to(bot.querySelector('.head'), { rotation: 5, transformOrigin: '50% 100%', duration: 0.7, ease: 'sine.inOut' });
    const names = ['Kalkulator', 'Četkica', 'Lupa'];
    const icons = [
      `<rect x="-17" y="-22" width="34" height="44" rx="5" fill="#5b7cff"/><rect x="-12" y="-17" width="24" height="10" fill="#fff"/>${[0, 1, 2, 3, 4, 5].map((k) => `<circle cx="${-9 + (k % 3) * 9}" cy="${2 + Math.floor(k / 3) * 11}" r="3" fill="#fff"/>`).join('')}`,
      `<path d="M16 -24L-2 4" stroke="#a8672c" stroke-width="9" stroke-linecap="round"/><path d="M-4 0Q-20 6 -18 24Q2 22 6 8z" fill="#e5383b"/>`,
      `<circle cx="-4" cy="-5" r="14" fill="#dff4ff" stroke="#27a567" stroke-width="7"/><path d="M7 7L19 20" stroke="#27a567" stroke-width="9" stroke-linecap="round"/>`,
    ];
    const tools = icons.map((ic, i) => s.add(`<g><circle r="36" fill="#fff" stroke="${INK}" stroke-width="5"/>${ic}<text y="56" text-anchor="middle" font-size="16" font-weight="800" fill="${INK}">${names[i]}</text></g>`, 110 + i * 98, 84));
    s.tl().from(tools, { y: -80, duration: 0.7, ease: 'bounce.out', stagger: 0.14 });
    let told = false;
    for (;;) {
      const i = await s.tap(tools.map((el, k) => ({ el, label: names[k] })));
      if (i === 1) break;
      if (!told) s.say(i === 0 ? 'Kalkulator računa, ali ne crta. Probaj drugi alat.' : 'Lupa pretražuje, ali ne crta. Probaj drugi alat.');
      told = true;
      await s.tl().to(tools[i], { rotation: 14, duration: 0.07, yoyo: true, repeat: 5 }).then();
    }
    s.tl().to([tools[0], tools[2]], { opacity: 0.25, duration: 0.3 });
    const easel = s.add(`<g><rect x="-66" y="-50" width="132" height="100" fill="#fff" stroke="${INK}" stroke-width="6"/><g clip-path="url(#paint)"><g>${s.q.picture}</g></g></g><clipPath id="paint"><rect class="mask" x="-60" y="-44" width="0" height="88"/></clipPath>`, 278, 218, 0);
    await s.tl().to(easel, { scale: 1, duration: 0.4, ease: 'back.out(2)' }).to(tools[1], { x: 222, y: 200, scale: 0.8, duration: 0.5 }, 0).then();
    s.say('Robot uzima alat i radi. To je agent: AI koji koristi alate.');
    const paint = s.tl();
    paint.to(easel.querySelector('.mask'), { attr: { width: 120 }, duration: 1.8, ease: 'none' }, 0).to(tools[1], { x: 334, duration: 1.8, ease: 'none' }, 0).to(tools[1], { y: 236, duration: 0.18, yoyo: true, repeat: 9, ease: 'sine.inOut' }, 0).to(arm, { rotation: -14, duration: 0.18, yoyo: true, repeat: 9 }, 0);
    await paint.then();
    s.tl().to(tools[1], { opacity: 0, duration: 0.3 });
    s.confetti(278, 210);
    await s.next('Odnesi odgovor korisniku');
  } },

  { id: 'answer', floor: 'production', title: 'Odgovor stiže', async run(s) {
    s.say('Prolazimo još jednom pored čuvara i izlazimo na vrh...');
    await s.go(330, 316);
    const bubble = s.add(`<g>${tile(s.q.text, '#dfe8ff', 11.5, 128)}</g>`, 200, 140, 0);
    const pic = s.add(`<g><rect x="-63" y="-47" width="126" height="94" fill="${INK}"/>${s.q.picture}</g>`, 200, 216, 0);
    const words = s.q.answer.map((a) => a.right).join(' ').split(' ');
    const rows: string[] = [''];
    words.forEach((w) => { if ((rows[rows.length - 1] + ' ' + w).length > 17) rows.push(w); else rows[rows.length - 1] = (rows[rows.length - 1] + ' ' + w).trim(); });
    const reply = s.add(rows.map((r, i) => `<text x="-62" y="${i * 20}" font-size="16.5" font-weight="800" fill="${INK}">${esc(r)}</text>`).join(''), 200, 292);
    s.tl().to(bubble, { scale: 1, duration: 0.4, ease: 'back.out(2)' }).to(pic, { scale: 1, duration: 0.5, ease: 'back.out(1.6)' }).from(reply.children, { opacity: 0, x: -14, duration: 0.35, stagger: 0.3 });
    await s.wait(1.9);
    s.confetti(200, 180);
    s.confetti(90, 120);
    s.mood('wow');
    s.say('Evo odgovora! Tebi je to trajalo tren, a pitanje je prošlo kroz celu zgradu.');
    await s.next('Pogledaj celu zgradu');
  } },

  { id: 'building', floor: 'models', title: 'Sve je povezano', async run(s) {
    s.say('Klikni na sprat da vidiš čemu služi.');
    const base = s.floorY('models');
    void s.go(900, 220, 7, 1.2);
    await s.overview(1.6);
    const pulse = s.add(`<circle r="74" fill="#ffd94a" stroke="${INK}" stroke-width="16"/>`, 200, 170 - base);
    s.tl({ repeat: -1, yoyo: true }).to(pulse, { y: TOP - 170 - base, duration: 3.2, ease: 'sine.inOut' });
    const bands = floors.map((_, i) => s.add(`<g><rect x="-3000" y="-${H / 2}" width="6000" height="${H}" fill="#fff" opacity="0"/></g>`, 200, i * H + H / 2 - base));
    const labels = s.$('.labels text');
    for (;;) {
      const chosen = s.tap(bands.map((el, i) => ({ el, label: floors[i].name })));
      s.link('Sekcije za učenje', '/#sections');
      const i = await chosen;
      s.tl().to(labels, { opacity: 0.5, duration: 0.2 }).to(labels[i], { opacity: 1, duration: 0.1 }, 0).fromTo(labels[i], { scale: 1.3 }, { scale: 1, transformOrigin: '50% 50%', duration: 0.6, ease: 'elastic.out(1, .5)' }, 0);
      s.say(`${floors[i].name}: ${floors[i].line}`);
    }
  } },
];
