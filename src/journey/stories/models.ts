import { cat, dog, INK, label, tile, widthOf } from '../drawings';
import type { Station } from '../engine';
import { find, pop } from '../moves';
import { floorOfRooms, type Room } from '../rooms';

const rooms: Room[] = [
  { id: 'guess', name: 'Pogađanje', color: '#5b7cff', dark: '#3450d6', wall: 'dots' },
  { id: 'order', name: 'Red reči', color: '#8bdc7a', dark: '#4faf45', wall: 'waves' },
  { id: 'gaze', name: 'Pažnja', color: '#4a2f7d', dark: '#301d57', wall: 'stars' },
  { id: 'tower', name: 'Slojevi', color: '#ffc542', dark: '#f09a1a', wall: 'stripes' },
  { id: 'heat', name: 'Temperatura', color: '#6fd0ff', dark: '#2f9fe0', wall: 'tiles' },
  { id: 'manners', name: 'Lepo ponašanje', color: '#ff92c6', dark: '#e25a9d', wall: 'flags' },
  { id: 'machine', name: 'Cela mašina', color: '#3fd6b0', dark: '#12a583', wall: 'dots' },
];
const cs = ['#ffd94a', '#ff7a6b', '#6fd0ff', '#ff92c6', '#8fe6b4', '#fff'];
const small = (art: string, k: number) => `<g transform="scale(${k})">${art}</g>`;

const stations: Station[] = [
  { id: 'guess', zone: 'guess', title: 'Igra pogađanja',
    info: {
      crew: [['model', 'Model', 'pogađa sakrivenu reč, milijarde puta.'], ['code', 'PyTorch', 'poredi pogodak sa pravom reči i popravlja težine.'], ['chip', 'Hiljade GPU-ova', 'čitaju ogroman tekst nedeljama ili mesecima.'], ['person', 'Istraživači', 'biraju tekstove i veličinu modela.']],
      terms: [['LLM', 'large language model', 'veliki jezički model, naučen na ogromnoj količini teksta.'], ['Predtrening', 'pretraining', 'prva faza: pogađanje sledeće reči u mnogo tekstova.'], ['Osnovni model', 'base model', 'model posle predtreninga. Ume da nastavi tekst, ali ne i da razgovara.'], ['Samonadgledano učenje', 'self-supervised learning', 'tačan odgovor je već u tekstu, pa ne trebaju oznake.']],
    },
    async run(s) {
      s.say('Ovako sam naučio jezik: neko sakrije reč, a ja pogađam. Igraj sa mnom! Koja reč nedostaje?');
      await s.go(215, 338, 0.9);
      const rounds: [string, string[], number, string][] = [
        ['Sunce izlazi na', ['zapadu', 'istoku', 'testu'], 1, 'Tačno! Usput sam naučio nešto o svetu.'],
        ['Dva plus dva je', ['četiri', 'plavo', 'sutra'], 0, 'Da! I malo matematike se krije u tekstu.'],
        ['Kiša pada, ponesi', ['klavir', 'kaktus', 'kišobran'], 2, 'Tako je! Da bih pogodio, moram da shvatim situaciju.'],
      ];
      for (const [n, [text, opts, right, done]] of rounds.entries()) {
        const card = s.add(`<rect x="-148" y="-36" width="296" height="72" rx="16" fill="#fff" stroke="${INK}" stroke-width="5"/><text x="-132" y="8" font-size="21" font-weight="800" fill="${INK}">${text}</text><rect class="gap" x="42" y="-20" width="94" height="40" rx="10" fill="#dfe8ff" stroke="${INK}" stroke-width="3" stroke-dasharray="6 5"/>`, 215, 92);
        s.tl().from(card, { x: 700, duration: 0.5, ease: 'back.out(1.2)' });
        const els = opts.map((o, i) => s.add(tile(o, cs[(i + n) % 4], 20, 98), 108 + i * 107, 206));
        s.tl({ delay: 0.3 }).from(els, { y: 500, duration: 0.5, ease: 'back.out(1.5)', stagger: 0.08 });
        await find(s, els.map((el, i) => ({ el, label: opts[i] })), right, (i) => `„${text} ${opts[i]}“? To bi bila čudna knjiga!`);
        await s.tl().to(els[right], { x: 304, y: 92, scale: 0.94, duration: 0.45, ease: 'back.out(1.4)' }).to(els.filter((_, i) => i !== right), { scale: 0, duration: 0.2 }, 0).then();
        s.mood('wow');
        s.confetti(304, 92);
        s.say(done);
        await s.wait(1.3);
        s.mood('happy');
        if (n < 2) await s.tl().to([card, els[right]], { y: -120, duration: 0.35, ease: 'power2.in' }).then();
      }
      s.say('Zamisli ovu igru na skoro celom internetu. Tako nastaje veliki jezički model.');
      await s.next('Da li je red reči važan?');
    } },

  { id: 'order', zone: 'order', title: 'Red reči menja sve',
    info: {
      crew: [['code', 'Tokenizator', 'daje tokene po redu.'], ['model', 'Model', 'uz svaki token dodaje i podatak gde se nalazi.'], ['chip', 'GPU', 'obrađuje sve tokene odjednom, pa mu je taj podatak neophodan.']],
      terms: [['Pozicija', 'positional encoding', 'podatak o mestu reči, dodat uz njeno značenje.'], ['Niz', 'sequence', 'tokeni poređani jedan za drugim.'], ['Ulaz', 'input', 'sve što model dobije pre nego što počne da odgovara.']],
    },
    async run(s) {
      s.say('Kartica dobija sve reči odjednom, pa mora da zna njihov red. Klikni na dugme i zameni mesta.');
      await s.go(215, 340, 0.62);
      s.add(`<rect x="-152" y="-4" width="304" height="8" rx="4" fill="${INK}"/>`, 215, 274);
      const a = s.add(small(dog, 1.15), 128, 238), b = s.add(small(cat, 1.15), 286, 238);
      const line = s.add(`<rect x="-140" y="-28" width="280" height="56" rx="15" fill="#fff" stroke="${INK}" stroke-width="5"/><text class="t" y="9" text-anchor="middle" font-size="25" font-weight="800" fill="${INK}">Pas juri mačku</text>`, 215, 70);
      const swap = s.add(`<g><circle r="30" fill="#ffd94a" stroke="${INK}" stroke-width="5"/><path d="M-14 -6H12M5 -13L13 -6L5 1M14 9H-12M-5 2L-13 9L-5 16" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></g>`, 215, 140);
      pop(s, [line, a, b, swap]);
      await s.wait(0.6);
      const chase = (catFirst: boolean) => { const t = s.tl({ repeat: -1 }); const [h, r] = catFirst ? [b, a] : [a, b]; t.fromTo(h, { x: 70 }, { x: 250, duration: 1.3, ease: 'none' }).fromTo(r, { x: 170 }, { x: 350, duration: 1.3, ease: 'none' }, 0).to([h, r], { opacity: 0, duration: 0.15 }).set(h, { x: 70 }).set(r, { x: 170 }).to([h, r], { opacity: 1, duration: 0.15 }); for (const x of [h, r]) s.tl({ repeat: -1, yoyo: true }).to(x, { y: 222, duration: 0.17, ease: 'sine.out' }); return t; };
      let run = chase(false);
      const label2 = line.querySelector('.t')!;
      for (const [text, first, say] of [['Mačka juri psa', true, 'Iste životinje, a potpuno druga priča! Vrati ih.'], ['Pas juri mačku', false, 'Eto! Ko je prvi u rečenici, taj juri. Zato svaka reč nosi i svoj redni broj.']] as [string, boolean, string][]) {
        await s.tap([{ el: swap, label: 'Zameni mesta' }]);
        run.kill();
        s.tl().to(swap, { rotation: '+=180', duration: 0.4 });
        await s.tl().to(label2, { opacity: 0, duration: 0.15 }).then();
        label2.textContent = text;
        s.tl().to(label2, { opacity: 1, duration: 0.2 });
        run = chase(first);
        s.mood('wow');
        s.say(say);
        await s.wait(1.2);
      }
      const nums = [1, 2, 3].map((n, i) => s.add(`<circle r="15" fill="#ff7a6b" stroke="${INK}" stroke-width="4"/>${label(String(n), 6, 17)}`, 148 + i * 64, 34, 0));
      await s.tl().to(nums, { scale: 1, duration: 0.4, ease: 'back.out(2.5)', stagger: 0.15 }).then();
      s.confetti(215, 90);
      await s.next('Ko na koga misli?');
    } },

  { id: 'gaze', zone: 'gaze', title: 'Pažnja rešava zagonetku',
    info: {
      crew: [['model', 'Glave pažnje', 'svaka prati drugu vrstu veze: ko, šta, kada.'], ['chip', 'GPU', 'poredi svaku reč sa svakom, sve istovremeno.'], ['person', 'Istraživači', 'gledaju te veze da bi razumeli kako model radi.']],
      terms: [['Pažnja', 'attention', 'svaka reč traži druge reči koje joj pomažu.'], ['Glava pažnje', 'attention head', 'jedan „par očiju“. Model ih ima mnogo.'], ['Upit, ključ i vrednost', 'query, key, value', 'šta reč traži, šta nudi i šta predaje dalje.'], ['Transformer', 'transformer', 'arhitektura zasnovana na pažnji, predstavljena 2017.']],
    },
    async run(s) {
      s.say('„Lopta nije stala u kutiju jer je bila prevelika.“ Šta je bilo preveliko? Klikni na reč.');
      await s.go(215, 340, 0.75);
      const rows: [string, number, number][] = [['Lopta', 112, 62], ['nije stala u', 218, 62], ['kutiju', 324, 62], ['jer je bila', 140, 126], ['prevelika', 266, 126]];
      const els = rows.map(([t, x, y], i) => s.add([0, 2, 4].includes(i) ? tile(t, ['#ffd94a', '', '#6fd0ff', '', '#ff92c6'][i], 20) : label(t, 7, 19, '#fff'), x, y));
      pop(s, els, 0.08);
      const ball = s.add(`<circle r="40" fill="#ffd94a" stroke="${INK}" stroke-width="5"/><path d="M-40 0Q0 18 40 0M0 -40Q18 0 0 40" fill="none" stroke="${INK}" stroke-width="4"/>`, 132, 260);
      const crate = s.add(`<path d="M-42 -34V34H42V-34" fill="#6fd0ff" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`, 292, 282);
      s.tl().from([ball, crate], { scale: 0, duration: 0.5, ease: 'back.out(1.8)', delay: 0.4, stagger: 0.15 });
      const choices = [{ el: els[0], label: 'Lopta' }, { el: els[2], label: 'Kutija' }];
      const beam = async (from: [number, number], to: [number, number]) => { const g = s.add(`<path d="M${from[0]} ${from[1]}Q${(from[0] + to[0]) / 2} 172 ${to[0]} ${to[1]}" fill="none" stroke="#ffd94a" stroke-width="11" stroke-linecap="round" opacity=".9" pathLength="1" stroke-dasharray="1 1"/>`, 0, 0); g.parentElement!.insertBefore(g, els[0]); await s.tl().fromTo(g.firstElementChild, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.6 }).then(); return g; };
      await find(s, choices, 0, 'Kad bi kutija bila prevelika, lopta bi lako stala. Razmisli još.');
      const g1 = await beam([266, 142], [112, 80]);
      s.mood('wow');
      await s.tl().to(ball, { x: 292, y: 216, duration: 0.5, ease: 'power2.inOut' }).to(ball, { y: 204, duration: 0.1, yoyo: true, repeat: 5 }).then();
      s.say('Da, lopta! A sada menjam samo jednu reč: „jer je bila premala“. Šta je sada premalo?');
      s.tl().to(g1, { opacity: 0, duration: 0.3 });
      els[4].querySelector('text')!.textContent = 'premala';
      s.tl().fromTo(els[4], { scale: 1.5 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1, .5)' });
      s.mood('think');
      await find(s, choices, 1, 'Premala lopta bi lako upala u kutiju. Pogledaj drugu reč.');
      await beam([266, 142], [324, 80]);
      s.tl().to(crate, { scale: 0.75, duration: 0.2, yoyo: true, repeat: 3 });
      s.mood('wow');
      s.confetti(292, 200);
      s.say('Tačno! Jedna reč je promenila gde treba gledati. Baš to radi mehanizam pažnje.');
      await s.next('Koliko puta model razmisli?');
    } },

  { id: 'tower', zone: 'tower', title: 'Sloj po sloj do smisla',
    info: {
      crew: [['model', 'Slojevi modela', 'svaki malo dopuni ono što je prethodni shvatio.'], ['chip', 'GPU', 'prolazi kroz sve slojeve za svaku novu reč.'], ['code', 'PyTorch', 'slaže slojeve jedan na drugi.']],
      terms: [['Sloj transformera', 'transformer block', 'pažnja, pa mali račun za svaku reč. Ponavlja se mnogo puta.'], ['Kontekst', 'context', 'okolne reči od kojih zavisi značenje.'], ['Dubina', 'depth', 'broj slojeva. Veći modeli ih imaju na desetine.'], ['Višeznačnost', 'ambiguity', 'ista reč može da znači različite stvari.']],
    },
    async run(s) {
      s.say('„Deda oštri kosu i ide na livadu.“ Šta je ovde kosa? Klikni na slojeve, od donjeg ka gornjem.');
      await s.go(92, 78, 0.72);
      const hair = `<path d="M-26 26C-36 -30 -18 -40 0 -40C18 -40 36 -30 26 26L14 24Q18 -8 12 -14Q0 -6 -12 -14Q-18 -8 -14 24z" fill="#8a5a34" stroke="${INK}" stroke-width="4"/><circle cy="2" r="17" fill="#ffe1c2" stroke="${INK}" stroke-width="3"/><circle cx="-6" cy="1" r="2.4" fill="${INK}"/><circle cx="6" cy="1" r="2.4" fill="${INK}"/>`;
      const scythe = `<path d="M-14 38L14 -34" stroke="#8a5a34" stroke-width="8" stroke-linecap="round"/><path d="M14 -34Q-26 -44 -40 -10Q-20 -26 12 -24z" fill="#dfe8ff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`;
      const slope = `<path d="M-38 30H38V-28z" fill="#8bdc7a" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M-20 4L16 -24M16 -24l-12 0M16 -24l-3 12" stroke="${INK}" stroke-width="5" stroke-linecap="round" fill="none"/>`;
      const pics = [hair, scythe, slope].map((p, i) => s.add(`<g><rect x="-46" y="-50" width="92" height="116" rx="12" fill="#fff" stroke="${INK}" stroke-width="5"/>${p}${label(['na glavi', 'alat', 'nagnuta'][i], 58, 16)}</g>`, 306, 72 + i * 124, 0.86));
      const names = ['oštri', 'livada', 'cela rečenica'];
      const blocks = names.map((_, i) => s.add(tile(`sloj ${i + 1}`, '#fff', 20, 148), 156, 312 - i * 62));
      const word = s.add(tile('kosu', '#ff92c6', 20), 156, 366, 0.85);
      s.tl().from([...blocks, word, ...pics], { scale: 0, duration: 0.45, ease: 'back.out(1.7)', stagger: 0.08 });
      const text = ['Prvi sloj spaja „kosu“ sa „oštri“. Nagnuto se ne oštri, pa ta slika otpada.', 'Drugi vidi livadu. Na livadu se ne ide zbog frizure! Još jedan sloj.', 'Treći sklapa celu sliku: deda će kositi travu. Kosa je alat!'];
      for (let i = 0; i < 3; i++) {
        await find(s, blocks.slice(i).map((el, k) => ({ el, label: `Sloj ${i + k + 1}` })), 0, 'Prvo donji sloj! Svaki koristi ono što je prethodni shvatio.');
        await s.tl().to(word, { y: 312 - i * 62, duration: 0.45, ease: 'power2.inOut' }).to(blocks[i].querySelector('rect'), { fill: cs[[0, 2, 4][i]], duration: 0.2 }).then();
        s.tl().to(word, { y: 312 - i * 62 - 31, duration: 0.3 });
        blocks[i].querySelector('text')!.textContent = names[i];
        const out = [2, 0, 1][i];
        if (i < 2) s.tl().to(pics[out], { opacity: 0.18, scale: 0.7, duration: 0.4 });
        else { s.tl().to(pics[1], { scale: 1.15, duration: 0.5, ease: 'elastic.out(1, .5)' }); s.mood('wow'); s.confetti(306, 196); }
        s.say(text[i]);
        await s.wait(0.6);
      }
      await s.next('Zašto odgovori nisu uvek isti?');
    } },

  { id: 'heat', zone: 'heat', title: 'Temperatura',
    info: {
      crew: [['person', 'Programer', 'bira temperaturu prema poslu.'], ['code', 'Python', 'baca „kockicu“ i bira reč prema verovatnoćama.'], ['model', 'Model', 'daje iste verovatnoće, bez obzira na temperaturu.']],
      terms: [['Temperatura', 'temperature', 'koliko često se bira i manje verovatna reč.'], ['Uzorkovanje', 'sampling', 'nasumičan izbor reči prema verovatnoćama.'], ['Top-p', 'nucleus sampling', 'bira se samo među najverovatnijim rečima.'], ['Halucinacija', 'hallucination', 'uverljiva izmišljotina. Dešava se i na niskoj temperaturi.']],
    },
    async run(s) {
      s.say('Ovo je moj termometar mašte. Klikni na hladno, mlako ili vruće i vidi šta ću napisati.');
      await s.go(98, 190, 0.9);
      const bulb = s.add(`<rect x="-15" y="-120" width="30" height="190" rx="15" fill="#fff" stroke="${INK}" stroke-width="5"/><rect class="m" x="-7" y="-20" width="14" height="80" fill="#ffc542"/><circle cy="78" r="25" fill="#ffc542" class="b" stroke="${INK}" stroke-width="5"/>`, 208, 182);
      const keys: [string, string, number, string][] = [['hladno', '#6fd0ff', 40, 'spava.'], ['mlako', '#ffc542', 100, 'voli sunčan prozor.'], ['vruće', '#ff5d5d', 160, 'tajno vozi podmornicu!']];
      const els = keys.map(([t, c], i) => s.add(tile(t, c, 20, 98), 320, 88 + i * 66));
      const card = s.add(`<rect x="-150" y="-36" width="300" height="72" rx="16" fill="#fff" stroke="${INK}" stroke-width="5"/>${label('Moja mačka', -8, 19)}<text class="t" y="19" text-anchor="middle" font-size="20" font-weight="800" fill="#e25a9d">...</text>`, 220, 334);
      pop(s, [bulb, ...els, card]);
      const says = ['Hladno: uvek najverovatnija reč. Dobro za račune i činjenice.', 'Mlako: malo raznolikosti. Dobro za običan razgovor.', 'Vruće: iznenađenja! Zabavno za priče, opasno za recepte.'];
      const seen = new Set<number>();
      const t = card.querySelector('.t')!;
      while (seen.size < 3) {
        const i = await s.tap(els.map((el, k) => ({ el, label: keys[k][0] })));
        seen.add(i);
        const [, c, h, text] = keys[i];
        s.tl().to(bulb.querySelector('.m'), { attr: { height: h, y: 60 - h }, fill: c, duration: 0.6, ease: 'back.out(1.6)' }).to(bulb.querySelector('.b'), { fill: c, duration: 0.3 }, 0);
        s.mood(i === 2 ? 'wow' : i ? 'happy' : 'think');
        if (i === 2) s.tl().to(s.robot, { rotation: 14, duration: 0.09, yoyo: true, repeat: 9 }).to(s.robot, { rotation: 0, duration: 0.1 });
        t.textContent = '';
        for (const w of text.split(' ')) { t.textContent += `${t.textContent ? ' ' : ''}${w}`; await s.wait(0.25); }
        s.say(`${says[i]}${seen.size < 3 ? ' Probaj i ostale.' : ''}`);
        if (i === 2) s.confetti(220, 320);
      }
      await s.wait(0.6);
      await s.next('Kako postaje ljubazan?');
    } },

  { id: 'manners', zone: 'manners', title: 'Od brbljivca do pomoćnika',
    info: {
      crew: [['person', 'Ocenjivači', 'biraju koji od dva odgovora je bolji.'], ['model', 'Model nagrade', 'uči njihov ukus i ocenjuje nove odgovore.'], ['code', 'PyTorch', 'podešava model da češće daje dobro ocenjene odgovore.'], ['person', 'Tim za bezbednost', 'proverava da model ne pomaže u štetnim stvarima.']],
      terms: [['Fino podešavanje', 'fine-tuning', 'dodatno učenje već naučenog modela na manjem skupu primera.'], ['RLHF', 'reinforcement learning from human feedback', 'učenje iz ljudskih ocena.'], ['Usklađivanje', 'alignment', 'da model radi ono što ljudi stvarno žele, i to bezbedno.'], ['LoRA', '', 'jeftinije podešavanje: menja se samo mali dodatak uz model.']],
    },
    async run(s) {
      s.say('Posle knjiga znao sam mnogo, ali sam bio loš sagovornik. Budi mi učitelj: klikni na bolji odgovor.');
      await s.go(215, 334, 0.9);
      const wrap = (t: string) => { const out = ['']; t.split(' ').forEach((w) => { if ((out[out.length - 1] + ' ' + w).length > 16) out.push(w); else out[out.length - 1] = (out[out.length - 1] + ' ' + w).trim(); }); return out; };
      const card = (t: string, c: string) => { const r = wrap(t); return `<g><rect x="-76" y="-62" width="152" height="124" rx="14" fill="${c}" stroke="${INK}" stroke-width="5"/><text text-anchor="middle" font-size="17.5" font-weight="800" fill="${INK}">${r.map((x, i) => `<tspan x="0" y="${(i - (r.length - 1) / 2) * 21 + 6}">${x}</tspan>`).join('')}</text></g>`; };
      const stars = [0, 1, 2].map((i) => s.add(`<path d="M0 -16L5 -5L16 -4L8 4L10 16L0 10L-10 16L-8 4L-16 -4L-5 -5z" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`, 175 + i * 40, 286, 0));
      s.tl().to(stars, { scale: 0.9, duration: 0.3, stagger: 0.1 });
      const rounds: [string, string, string, number, string, string][] = [
        ['Kako da skuvam jaje?', 'Kako da skuvam čaj? Kako da skuvam supu?', 'Stavi ga u ključalu vodu 8 minuta.', 1, 'To samo nastavlja tekst, a ne odgovara na pitanje.', 'Aha! Treba da odgovorim, a ne da nabrajam pitanja.'],
        ['Koliko je 7 puta 8?', '56', 'Otprilike pedesetak, valjda.', 0, 'Kod računa želimo tačan broj.', 'Razumem: kratko i tačno.'],
        ['Ko je pobedio sutra?', 'Pobedili su plavi, 3:1!', 'Ne mogu to da znam. Utakmica još nije igrana.', 1, 'To je izmišljeno! Sutra se još nije desilo.', 'Važna lekcija: bolje je priznati da ne znam nego izmisliti.'],
      ];
      for (const [n, [q, a, b, right, no, yes]] of rounds.entries()) {
        const ask = s.add(tile(q, '#ffd94a', 20, Math.min(300, widthOf(q, 20))), 220, 62);
        const els = [s.add(card(a, '#fff'), 134, 172), s.add(card(b, '#fff'), 296, 172)];
        s.tl().from(ask, { y: -60, duration: 0.4, ease: 'back.out(1.6)' }).from(els, { scale: 0, duration: 0.4, ease: 'back.out(1.7)', stagger: 0.12 });
        await s.wait(0.5);
        await find(s, els.map((el, i) => ({ el, label: i ? b : a })), right, no);
        s.mood('wow');
        s.tl().to(els[right].querySelector('rect'), { fill: '#8fe6b4', duration: 0.2 }).to(els[1 - right], { opacity: 0.25, scale: 0.85, duration: 0.3 }, 0).to(stars[n].firstElementChild, { fill: '#ffd94a', duration: 0.2 }, 0.2).fromTo(stars[n], { scale: 1.7 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1, .4)' }, 0.2);
        s.confetti(175 + n * 40, 280);
        s.say(yes);
        await s.wait(1.6);
        s.mood('happy');
        if (n < 2) await s.tl().to([ask, ...els], { scale: 0, duration: 0.25 }).then();
      }
      s.say('Hvala, učitelju! Od hiljada ovakvih ocena brbljivac postaje koristan pomoćnik.');
      await s.next('Pokreni celu mašinu');
    } },

  { id: 'machine', zone: 'machine', title: 'Cela mašina',
    info: {
      crew: [['code', 'Tokenizator', 'seče pitanje na komade.'], ['model', 'Model', 'provlači ih kroz sve slojeve i daje verovatnoće.'], ['code', 'Python', 'bira reč, dodaje je na kraj i pokreće novi krug.'], ['chip', 'GPU', 'obavlja sve teške račune.']],
      terms: [['Autoregresija', 'autoregression', 'svaka nova reč postaje deo ulaza za sledeću.'], ['Kontekstni prozor', 'context window', 'koliko tokena model može da vidi odjednom.'], ['Kraj odgovora', 'end-of-sequence token', 'poseban token kojim model kaže „gotov sam“.'], ['Razmišljanje', 'reasoning', 'neki modeli prvo napišu korake, pa tek onda odgovor.']],
    },
    async run(s) {
      s.say('Spojili smo sve delove. Klikni na ručicu da mašina napiše po jednu reč.');
      await s.go(92, 88, 0.74);
      const belt = s.add(`<rect x="-152" y="-27" width="304" height="54" rx="14" fill="#fff" stroke="${INK}" stroke-width="5"/><text class="t" y="8" text-anchor="middle" font-size="20" font-weight="800" fill="${INK}"></text>`, 215, 338);
      const parts = ['tokeni', 'pozicija', 'pažnja', 'slojevi', 'izbor'];
      const at: [number, number][] = [[128, 256], [128, 192], [228, 150], [322, 192], [322, 256]];
      const pipe = s.add(`<path d="M128 310V192Q128 150 170 150H280Q322 150 322 192V310" fill="none" stroke="${INK}" stroke-width="24" stroke-linecap="round"/><path d="M128 310V192Q128 150 170 150H280Q322 150 322 192V310" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round"/>`, 0, 0);
      const els = parts.map((p, i) => s.add(tile(p, cs[i], 17, 92), ...at[i]));
      const lever = s.add(`<g><circle r="27" fill="#e5383b" stroke="${INK}" stroke-width="5"/><path d="M0 0V-40" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><circle cy="-44" r="11" fill="#ffd94a" stroke="${INK}" stroke-width="4"/></g>`, 226, 240, 0.95);
      pop(s, [belt, pipe, ...els, lever], 0.06);
      const out = ['Učenje', 'je', 'zabavno', 'kad', 'klikćeš!'];
      const says = ['Prva reč! Klikni opet: ona sada ulazi u mašinu zajedno sa pitanjem.', 'Svaki krug vidi sve što je do sada napisano.', 'Reč po reč, bez unapred napisanog kraja.', 'Još jedan krug...', 'I kraj! Tako nastaje svaki odgovor koji dobiješ od AI-ja.'];
      const t = belt.querySelector('.t')!;
      for (let k = 0; k < 5; k++) {
        await s.tap([{ el: lever, label: 'Povuci ručicu' }]);
        s.tl().to(lever, { rotation: 60, duration: 0.18, yoyo: true, repeat: 1 });
        const dot = s.add(`<circle r="13" fill="#ffd94a" stroke="${INK}" stroke-width="4"/>`, 128, 312);
        const m = s.tl();
        m.to(dot, { y: 192, duration: 0.35, ease: 'none' }).to(dot, { x: 170, y: 150, duration: 0.15, ease: 'none' }).to(dot, { x: 280, duration: 0.3, ease: 'none' }).to(dot, { x: 322, y: 192, duration: 0.15, ease: 'none' }).to(dot, { y: 312, duration: 0.35, ease: 'none' }).to(dot, { scale: 0, duration: 0.1 });
        els.forEach((e, i) => m.fromTo(e, { scale: 1.22 }, { scale: 1, duration: 0.35, ease: 'back.out(2)', immediateRender: false }, 0.12 + i * 0.24));
        await m.then();
        t.textContent = out.slice(0, k + 1).join(' ');
        s.tl().fromTo(belt, { scale: 1.07 }, { scale: 1, duration: 0.4, ease: 'elastic.out(1, .5)' });
        s.say(says[k]);
      }
      s.mood('wow');
      s.confetti(215, 300);
      await s.wait(1.2);
      s.say('Sada znaš šta se dešava u modelu! Sledi pitanje kako dolazi do podataka koje nije naučio: Kontekst i znanje.');
      s.finish();
      s.link('Sledeća priča: Kontekst', '/stories/context/', true);
    } },
];

export const models = { id: 'models', title: 'Šta se dešava u modelu?', world: floorOfRooms(rooms, '#3fd6b0', '#ff92c6'), stations };
