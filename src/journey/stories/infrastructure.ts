import { INK, label, tile } from '../drawings';
import type { Station } from '../engine';
import { find, pop } from '../moves';
import { floorOfRooms, type Room } from '../rooms';

const rooms: Room[] = [
  { id: 'workers', name: 'Dve radionice', color: '#ffc542', dark: '#f09a1a', wall: 'tiles' },
  { id: 'relay', name: 'Prevodioci', color: '#6fd0ff', dark: '#2f9fe0', wall: 'waves' },
  { id: 'memory', name: 'Memorija', color: '#3fd6b0', dark: '#12a583', wall: 'dots' },
  { id: 'press', name: 'Presa', color: '#ff92c6', dark: '#e25a9d', wall: 'stripes' },
  { id: 'bus', name: 'Autobus', color: '#b58cff', dark: '#8455dd', wall: 'flags' },
  { id: 'rent', name: 'Iznajmi ili kupi', color: '#ff7a6b', dark: '#dd4a45', wall: 'tiles' },
  { id: 'hall', name: 'Mašinska sala', color: '#2c3270', dark: '#1a1e4d', wall: 'stars' },
];
/** A small worker with a coloured body. */
const worker = (c: string, k = 1) => `<g transform="scale(${k})"><rect x="-15" y="-2" width="30" height="26" rx="9" fill="${c}" stroke="${INK}" stroke-width="4"/><circle cy="-14" r="13" fill="#ffe1c2" stroke="${INK}" stroke-width="4"/><circle cx="-5" cy="-14" r="2.4" fill="${INK}"/><circle cx="5" cy="-14" r="2.4" fill="${INK}"/><path d="M-4 -8Q0 -5 4 -8" stroke="${INK}" stroke-width="2" fill="none"/></g>`;
const box = (w: number, h: number, c: string, t: string, size = 19) => `<g><rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" rx="7" fill="${c}" stroke="${INK}" stroke-width="5"/>${label(t, -h / 2 + 6, size)}</g>`;

const stations: Station[] = [
  { id: 'workers', zone: 'workers', title: 'CPU i GPU',
    info: {
      crew: [['chip', 'CPU', 'vodi program i rešava korake koji zavise jedan od drugog.'], ['chip', 'GPU', 'isti lak račun radi na hiljadama mesta odjednom.'], ['code', 'Python', 'radi na CPU-u i teške račune šalje kartici.']],
      terms: [['CPU', 'central processing unit', 'glavni procesor: malo jezgara, ali svako ume sve.'], ['GPU', 'graphics processing unit', 'grafička kartica: mnogo jednostavnih jezgara.'], ['Jezgro', 'core', 'jedan radnik u procesoru.'], ['Paralelizam', 'parallelism', 'više delova posla se radi u isto vreme.']],
    },
    async run(s) {
      s.say('Dve radionice! U CPU rade dva majstora, a u GPU gomila pomoćnika. Ko će brže obojiti 36 pločica? Klikni.');
      await s.go(215, 336, 0.7);
      const shop = (name: string, crowd: string) => `<g><rect x="-66" y="-46" width="132" height="92" rx="12" fill="#fff" stroke="${INK}" stroke-width="5"/>${crowd}${label(name, -56, 21)}</g>`;
      const cpu = s.add(shop('CPU', `<g transform="translate(-26 6)">${worker('#5b7cff', 1.15)}</g><g transform="translate(26 6)">${worker('#5b7cff', 1.15)}</g>`), 136, 104);
      const gpu = s.add(shop('GPU', Array.from({ length: 18 }, (_, i) => `<g transform="translate(${-48 + (i % 6) * 19} ${-22 + Math.floor(i / 6) * 27})">${worker('#3fd6b0', 0.52)}</g>`).join('')), 294, 104);
      const grid = (x: number) => Array.from({ length: 36 }, (_, i) => s.add(`<rect x="-8" y="-8" width="16" height="16" rx="3" fill="#fff" stroke="${INK}" stroke-width="2.5"/>`, x - 45 + (i % 6) * 18, 184 + Math.floor(i / 6) * 18));
      const a = grid(136), b = grid(294);
      s.tl().from([cpu, gpu], { scale: 0, duration: 0.5, ease: 'back.out(1.8)', stagger: 0.15 }).from([...a, ...b], { scale: 0, duration: 0.2, stagger: 0.008 });
      const paint = (cells: SVGGElement[], per: number, every: number, c: string) => { const t = s.tl(); for (let i = 0; i < cells.length; i += per) t.to(cells.slice(i, i + per).map((e) => e.firstElementChild), { fill: c, duration: 0.12 }, (i / per) * every); return t; };
      const pick = await s.tap([{ el: cpu, label: 'CPU' }, { el: gpu, label: 'GPU' }]);
      const slow = paint(a, 2, 0.2, '#5b7cff');
      await paint(b, 18, 0.4, '#3fd6b0').then();
      s.mood('wow');
      s.confetti(294, 220);
      s.say(pick === 1 ? 'Pogodak! Pomoćnici su gotovi, a majstori još boje...' : 'Majstori su brzi, ali ih je samo dvoje. Pomoćnici su već gotovi!');
      await slow.then();
      s.say('Sada obrnuto: zagonetka u kojoj svaki korak čeka prethodni. Kome je daješ?');
      s.mood('think');
      const chain = Array.from({ length: 5 }, (_, i) => s.add(`<circle r="15" fill="#fff" stroke="${INK}" stroke-width="4"/>${label(String(i + 1), 6, 17)}`, 95 + i * 60, 318, 0));
      s.tl().to([...a, ...b], { scale: 0, duration: 0.2 }).to(chain, { scale: 1, y: 240, duration: 0.4, ease: 'back.out(2)', stagger: 0.08 });
      await s.wait(0.8);
      await find(s, [{ el: cpu, label: 'CPU' }, { el: gpu, label: 'GPU' }], 0, 'Gomila pomoćnika ovde samo čeka u redu. Treba nam majstor.');
      await s.tl().to(chain.map((c) => c.firstElementChild), { fill: '#5b7cff', duration: 0.25, stagger: 0.25 }).then();
      s.mood('happy');
      s.say('Tako je! Model je kao pločice: mnogo lakih računa odjednom. Zato AI voli GPU.');
      await s.next('Kako kartica dobije posao?');
    } },

  { id: 'relay', zone: 'relay', title: 'Od Python-a do kartice',
    info: {
      crew: [['code', 'Python', 'kaže šta želi, u jednoj kratkoj liniji.'], ['code', 'PyTorch', 'to pretvara u množenje velikih tabela. Iznutra je pisan u C++.'], ['code', 'CUDA', 'pokreće gotove programe za karticu, zvane kerneli.'], ['chip', 'GPU', 'računa i ostavlja rezultat u svojoj memoriji.']],
      terms: [['Biblioteka', 'library', 'gotov kod koji drugi programi koriste.'], ['Kernel', 'kernel', 'mali program koji se izvršava na kartici, na mnogo jezgara.'], ['Drajver', 'driver', 'program koji omogućava računaru da razgovara sa karticom.'], ['Asinhrono', 'asynchronous', 'Python preda posao i nastavlja, ne čeka da kartica završi.']],
    },
    async run(s) {
      s.say('Python i kartica ne govore istim jezikom. Klikni na Python da pošalje poruku.');
      await s.go(352, 70, 0.62);
      const who = ['Python', 'PyTorch', 'CUDA', 'GPU'];
      const cs = ['#ffd94a', '#ff8a5c', '#8fe06a', '#3fd6b0'];
      const says = ['„odgovori!“', '„pomnoži tabele“', '„pokreni kernel“', '1 0 1 1 0 1'];
      const at: [number, number][] = [[118, 104], [118, 176], [118, 248], [118, 320]];
      const els = who.map((n, i) => s.add(`<g><rect x="-50" y="-26" width="100" height="52" rx="14" fill="${cs[i]}" stroke="${INK}" stroke-width="5"/>${label(n, 7, 20)}</g>`, ...at[i]));
      const lines = [0, 1, 2].map((i) => s.add(`<path d="M0 -8V6M-6 0L0 7L6 0" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>`, 118, 140 + i * 72));
      s.tl().from([...els, ...lines], { scale: 0, duration: 0.4, ease: 'back.out(1.8)', stagger: 0.07 });
      const text = ['Python kaže samo šta želi. Klikni na PyTorch da prevede.', 'PyTorch zna da je to množenje velikih tabela. Klikni na CUDA.', 'CUDA bira program koji kartica razume. Ostala je kartica!', 'Kartica računa na hiljadama mesta. Gotovo za tren!'];
      let note: SVGGElement | null = null;
      for (let i = 0; i < 4; i++) {
        await s.tap([{ el: els[i], label: who[i] }]);
        if (note) s.tl().to(note, { x: 330, opacity: 0.25, scale: 0.8, duration: 0.3 });
        note = s.add(tile(says[i], '#fff', 18, 170), 180, at[i][1], 0);
        await s.tl().to(note, { scale: 1, x: 264, duration: 0.45, ease: 'back.out(1.8)' }).fromTo(els[i], { scale: 1.2 }, { scale: 1, duration: 0.5, ease: 'elastic.out(1, .5)' }, 0).then();
        s.say(text[i]);
        if (i === 3) for (let k = 0; k < 18; k++) { const c = s.add(`<rect x="-7" y="-7" width="14" height="14" rx="3" fill="${cs[k % 4]}" stroke="${INK}" stroke-width="2.5"/>`, 200 + (k % 9) * 17, 356 + Math.floor(k / 9) * 17, 0); s.tl().to(c, { scale: 1, duration: 0.25, ease: 'back.out(3)', delay: k * 0.03 }).to(c, { y: '-=5', duration: 0.2, yoyo: true, repeat: 5 }); }
      }
      s.mood('wow');
      await s.wait(0.8);
      const back = s.add(tile('odgovor', '#ffd94a', 19), 60, 320, 0);
      await s.tl().to(back, { scale: 0.8, duration: 0.2 }).to(back, { y: 66, duration: 0.9, ease: 'power2.inOut' }).to(back, { x: 118, scale: 1, y: 56, duration: 0.3, ease: 'back.out(2)' }).then();
      s.confetti(118, 80);
      s.say('Rezultat se vraća Python-u. Svako radi samo svoj deo, i zato je lako za korišćenje, a brzo.');
      await s.next('Staje li model u karticu?');
    } },

  { id: 'memory', zone: 'memory', title: 'Memorija kartice',
    info: {
      crew: [['person', 'Inženjer', 'računa koliko memorije treba pre nego što iznajmi karticu.'], ['code', 'Python', 'učitava model sa diska u memoriju kartice.'], ['chip', 'VRAM', 'drži model i tok razgovora blizu jezgara.']],
      terms: [['VRAM', 'video memory', 'memorija same grafičke kartice.'], ['Težine', 'weights', 'svi brojevi modela. Oni zauzimaju najviše mesta.'], ['KV keš', 'KV cache', 'beleške o razgovoru, da se ne računa sve ispočetka.'], ['Propusnost memorije', 'memory bandwidth', 'koliko brzo podaci stižu do jezgara.']],
    },
    async run(s) {
      s.say('Kartica ima policu od 24 GB. Klikni na model koji staje, a da ostane mesta i za razgovor.');
      await s.go(350, 62, 0.62);
      const shelf = s.add(`<path d="M-62 -192V0H62V-192" fill="#ffffff55" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/><path d="M-62 -144h124M-62 -96h124M-62 -48h124" stroke="${INK}" stroke-width="2" opacity=".3"/>${label('kartica 24 GB', -204, 18)}`, 144, 350);
      const defs: [string, number, string][] = [['40 GB', 40, '#ff7a6b'], ['24 GB', 24, '#ffc542'], ['14 GB', 14, '#6fd0ff']];
      const X = [250, 318, 284], Yb = [350, 350, 142], S = [0.52, 0.52, 0.52];
      const ms = defs.map(([t, g, c], i) => s.add(box(108, g * 8, c, t, 24), X[i], Yb[i], S[i]));
      s.tl().from([shelf, ...ms], { y: -200, duration: 0.7, ease: 'bounce.out', stagger: 0.12 });
      for (;;) {
        const i = await s.tap(ms.map((el, k) => ({ el, label: `Model od ${defs[k][0]}` })));
        await s.tl().to(ms[i], { x: 144, y: 120, scale: 1, duration: 0.45, ease: 'power2.out' }).to(ms[i], { y: 345, duration: 0.45, ease: 'bounce.out' }).then();
        if (i === 2) break;
        s.mood('think');
        s.say(i === 0 ? 'Viri preko police! Ovaj model je prevelik za jednu karticu.' : 'Staje tačno, ali nema mesta za razgovor. Čim počneš da pišeš, memorija pukne.');
        if (i === 1) { const talk = s.add(tile('razgovor', '#fff', 16), 144, 60, 0); await s.tl().to(talk, { scale: 1, duration: 0.3, ease: 'back.out(2)' }).to(talk, { y: 140, duration: 0.3 }).to(talk, { x: 40, y: 300, rotation: -40, opacity: 0, duration: 0.6 }).then(); } else await s.tl().to(ms[i], { x: '+=7', duration: 0.06, yoyo: true, repeat: 7 }).then();
        await s.tl().to(ms[i], { x: X[i], y: Yb[i], scale: S[i], duration: 0.5, ease: 'power2.inOut' }).then();
        s.mood('happy');
      }
      const talk = s.add(box(108, 46, '#fff', 'razgovor', 19), 144, 60, 0);
      await s.tl().to(talk, { scale: 1, duration: 0.3, ease: 'back.out(2)' }).to(talk, { y: 231, duration: 0.5, ease: 'bounce.out' }).then();
      s.mood('wow');
      s.confetti(144, 220);
      s.say('Savršeno! Model staje, a ostalo je mesta i za razgovor.');
      await s.next('A kada je model prevelik?');
    } },

  { id: 'press', zone: 'press', title: 'Kvantizacija',
    info: {
      crew: [['person', 'ML inženjer', 'bira koliko sme da se zaokruži i proverava kvalitet.'], ['code', 'Python', 'pokreće alat koji zaokružuje sve brojeve modela.'], ['chip', 'GPU', 'manje brojeve brže dovlači iz memorije.']],
      terms: [['Kvantizacija', 'quantization', 'zaokruživanje brojeva modela da zauzmu manje mesta.'], ['Bit', 'bit', 'najmanje polje memorije: 0 ili 1.'], ['Preciznost', 'precision', 'koliko bitova ima svaki broj, na primer 16 ili 4.'], ['Kompromis', 'trade-off', 'manje memorije u zamenu za malo slabiji kvalitet.']],
    },
    async run(s) {
      s.say('Model je prevelik? Stisni ga! Slika desno pokazuje koliko detalja ostaje. Klikni na presu.');
      await s.go(322, 326, 0.7);
      const cube = s.add(box(124, 150, '#5b7cff', '32 GB', 26), 158, 350);
      const press = s.add(`<g><path d="M0 -90V-30" stroke="${INK}" stroke-width="20"/><rect x="-74" y="-32" width="148" height="34" rx="8" fill="#e5383b" stroke="${INK}" stroke-width="5"/>${label('PRESA', -9, 19, '#fff')}</g>`, 158, 128);
      const N = 12;
      const shade = (x: number, y: number) => { const dx = (x - 5.5) / 5.4, dy = (y - 5.5) / 5.4, r = dx * dx + dy * dy; return r > 1 ? 1 : Math.max(0.05, 0.25 + 0.7 * Math.max(0, -dx * 0.5 - dy * 0.55 + Math.sqrt(1 - r) * 0.62)); };
      const pic = s.add(`<rect x="-52" y="-52" width="104" height="104" fill="${INK}"/>${Array.from({ length: N * N }, (_, i) => `<rect class="px" x="${-48 + (i % N) * 8}" y="${-48 + Math.floor(i / N) * 8}" width="8.3" height="8.3"/>`).join('')}`, 314, 160);
      const px = [...pic.querySelectorAll('.px')];
      const show = (levels: number) => px.forEach((p, i) => { const v = Math.round(shade(i % N, Math.floor(i / N)) * levels) / levels; p.setAttribute('fill', `rgb(${Math.round(30 + v * 225)},${Math.round(40 + v * 165)},${Math.round(90 + v * 60)})`); });
      show(255);
      const tag = s.add(`<text class="t" text-anchor="middle" font-size="22" font-weight="800" fill="${INK}">16 bita</text>`, 314, 246);
      s.tl().from([cube, press, pic, tag], { scale: 0, duration: 0.5, ease: 'back.out(1.6)', stagger: 0.1 });
      const steps: [string, number, number, string, string][] = [['16 GB', 0.62, 60, '8 bita', 'Upola manji, a slika izgleda skoro isto! Još jednom.'], ['8 GB', 0.4, 14, '4 bita', 'Četiri puta manji! Detalji se malo gube, ali sve se prepoznaje. Probaj još.'], ['4 GB', 0.24, 2, '2 bita', 'Joj, previše! Lopta se jedva vidi. Klikni na sliku da vratimo jedan korak.']];
      for (const [gb, k, lv, bits, t] of steps) {
        await s.tap([{ el: press, label: 'Stisni model' }]);
        const h = 150 * k;
        await s.tl().to(press, { y: 348 - h, duration: 0.35, ease: 'power3.in' }).to(cube, { scaleY: k, scaleX: 1.08, y: 350, transformOrigin: '50% 50%', duration: 0.18 }, 0.26).then();
        cube.querySelector('text')!.textContent = gb;
        s.tl().set(cube.querySelector('text'), { scaleY: 1 / k, transformOrigin: '50% 50%' });
        show(lv);
        tag.querySelector('.t')!.textContent = bits;
        s.tl().fromTo(pic, { scale: 1.15 }, { scale: 1, duration: 0.4, ease: 'elastic.out(1, .5)' }).to(press, { y: 128, duration: 0.5, ease: 'power2.out' }, 0.1);
        s.say(t);
        await s.wait(0.6);
      }
      s.mood('think');
      await s.tap([{ el: pic, label: 'Vrati na 4 bita' }]);
      show(14);
      tag.querySelector('.t')!.textContent = '4 bita';
      cube.querySelector('text')!.textContent = '8 GB';
      s.tl().to(cube, { scaleY: 0.4, scaleX: 1, duration: 0.4, ease: 'back.out(2)' }).set(cube.querySelector('text'), { scaleY: 2.5 }, 0);
      s.mood('wow');
      s.confetti(314, 160);
      s.say('Četiri bita je čest izbor: model je četiri puta manji, a odgovori su i dalje dobri.');
      await s.next('A kada pita mnogo ljudi?');
    } },

  { id: 'bus', zone: 'bus', title: 'Grupisanje pitanja',
    info: {
      crew: [['code', 'Server za modele', 'na primer vLLM. Prima pitanja i slaže ih u grupe.'], ['chip', 'GPU', 'računa celu grupu u jednom prolazu.'], ['person', 'Inženjer', 'meri koliko ljudi čekaju i podešava veličinu grupe.']],
      terms: [['Grupisanje', 'batching', 'više pitanja se računa zajedno.'], ['Propusnost', 'throughput', 'koliko posla sistem završi u sekundi.'], ['Kašnjenje', 'latency', 'koliko jedan korisnik čeka odgovor.'], ['Serviranje', 'model serving', 'model stalno radi na serveru i odgovara mnogima.']],
    },
    async run(s) {
      s.say('Šest ljudi čeka odgovor. Klikni na taksi, pa na autobus, i uporedi.');
      await s.go(352, 66, 0.6);
      const cs = ['#ff7a6b', '#ffd94a', '#3fd6b0', '#6fd0ff', '#ff92c6', '#fff'];
      s.add(`<path d="M-160 0H160" stroke="${INK}" stroke-width="7"/><path d="M-160 0H160" stroke="#fff" stroke-width="2.5" stroke-dasharray="14 12"/>`, 215, 262);
      const people = cs.map((c, i) => s.add(worker(c, 0.95), 82 + (i % 3) * 32, 118 + Math.floor(i / 3) * 56));
      const goal = s.add(`<rect x="-44" y="-38" width="88" height="76" rx="8" fill="#fff" stroke="${INK}" stroke-width="5"/>${label('odgovor', 6, 18)}`, 322, 146);
      const wheel = (x: number) => `<circle cx="${x}" cy="17" r="9" fill="${INK}"/><circle cx="${x}" cy="17" r="3.5" fill="#fff"/>`;
      const taxi = s.add(`<g><path d="M-34 16V-2L-20 -4L-12 -18H14L22 -4L34 0V16z" fill="#ffd94a" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>${label('taksi', 12, 13)}${wheel(-18)}${wheel(18)}</g>`, 112, 330, 1.15);
      const bus = s.add(`<g><rect x="-62" y="-30" width="124" height="46" rx="10" fill="#e5383b" stroke="${INK}" stroke-width="5"/>${[-44, -18, 8, 34].map((x) => `<rect x="${x - 8}" y="-23" width="18" height="15" rx="3" fill="#dff4ff"/>`).join('')}${label('autobus', 11, 14, '#fff')}${wheel(-36)}${wheel(36)}</g>`, 262, 330, 1.1);
      const clock = s.add(`<rect x="-52" y="-18" width="104" height="36" rx="10" fill="${INK}"/><text class="c" y="7" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">0 s</text>`, 215, 60);
      s.tl().from([...people, goal, taxi, bus, clock], { scale: 0, duration: 0.4, ease: 'back.out(1.8)', stagger: 0.05 });
      const face = clock.querySelector('.c')!;
      const home = people.map((_, i): [number, number] => [82 + (i % 3) * 32, 118 + Math.floor(i / 3) * 56]);
      const seated = (i: number): [number, number] => [294 + (i % 3) * 27, 206 + Math.floor(i / 3) * 8];
      const seen = new Set<number>();
      while (seen.size < 2) {
        const v = await s.tap([{ el: taxi, label: 'Taksi' }, { el: bus, label: 'Autobus' }]);
        const car = v ? bus : taxi, back: [number, number] = v ? [262, 330] : [112, 330], per = v ? 6 : 1, ride = v ? 0.9 : 0.42;
        await s.tl().to(car, { x: 112, y: 244, duration: 0.4 }).then();
        for (let i = 0; i < 6; i += per) {
          const who = people.slice(i, i + per);
          await s.tl().to(who, { x: 112, y: 220, scale: 0.3, duration: 0.18, stagger: 0.03 }).set(who, { opacity: 0 }).to(car, { x: 318, duration: ride, ease: 'power1.inOut' }).then();
          who.forEach((p, k) => { const [x, y] = seated(i + k); s.tl().set(p, { x: 318, y: 230, opacity: 1 }).to(p, { x, y, scale: 0.85, duration: 0.25, ease: 'back.out(2)' }); });
          face.textContent = `${v ? 3 : (i + 1) * 2} s`;
          if (i + per < 6) await s.tl().to(car, { x: 112, duration: ride * 0.7, ease: 'power1.inOut' }).then();
        }
        seen.add(v);
        s.say(v ? 'Autobus je sve odvezao za 3 sekunde. Kartica tako računa celu grupu odjednom.' : 'Taksi vozi jednog po jednog: 12 sekundi. Poslednji je dugo čekao!');
        s.confetti(318, 190);
        await s.wait(1);
        if (seen.size < 2) await s.tl().to(car, { x: back[0], y: back[1], duration: 0.4 }).to(people, { x: (i: number) => home[i][0], y: (i: number) => home[i][1], scale: 1, duration: 0.4, stagger: 0.04 }, 0).then();
      }
      s.mood('wow');
      await s.wait(0.8);
      s.say('Zato server skuplja pitanja u grupe. Samo ne sme predugo da čeka da se autobus napuni!');
      await s.next('Čija je kartica?');
    } },

  { id: 'rent', zone: 'rent', title: 'Iznajmi ili kupi',
    info: {
      crew: [['person', 'Arhitekta', 'poredi cenu, pravila o podacima i broj korisnika.'], ['app', 'Cloud', 'iznajmljuje kartice i gotove modele po korišćenju.'], ['person', 'Admin', 'održava sopstvene servere kada ih firma ima.']],
      terms: [['Cloud', 'cloud', 'tuđi računari koje iznajmljuješ preko interneta.'], ['Sopstveni hardver', 'on-premises', 'serveri koje firma ima kod sebe.'], ['Skaliranje', 'scaling', 'dodavanje ili gašenje servera prema broju korisnika.'], ['API modela', 'model API', 'koristiš tuđi model i plaćaš po broju tokena.']],
    },
    async run(s) {
      s.say('Kartica može da se iznajmi ili kupi. Škola ima 50 pitanja dnevno. Šta joj treba?');
      await s.go(215, 344, 0.62);
      const cloud = s.add(`<g><path d="M-48 22a24 24 0 0 1-2-47a32 32 0 0 1 60-9a24 24 0 0 1 34 22a18 18 0 0 1-4 34z" fill="#fff" stroke="${INK}" stroke-width="5"/>${label('iznajmi', 6, 20)}</g>`, 134, 96);
      const own = s.add(`<g><rect x="-42" y="-38" width="84" height="76" rx="8" fill="#5b7cff" stroke="${INK}" stroke-width="5"/>${[-22, 0].map((y) => `<rect x="-32" y="${y - 7}" width="64" height="14" rx="3" fill="${INK}"/><circle cx="-23" cy="${y}" r="3.5" fill="#3fd6b0"/>`).join('')}${label('kupi', 29, 18)}</g>`, 304, 96);
      pop(s, [cloud, own]);
      const house = (c: string, sign: string, t: string) => `<g><rect x="-58" y="-30" width="116" height="74" fill="${c}" stroke="${INK}" stroke-width="5"/><path d="M-70 -28L0 -66L70 -28z" fill="#8a5a34" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><rect x="-12" y="12" width="24" height="32" fill="${INK}"/>${sign}${label(t, -8, 17)}</g>`;
      const cases: [string, number, string, string][] = [
        [house('#ffd94a', '', 'škola'), 0, 'Svoj server bi skoro stalno stajao prazan, a košta i tada. Razmisli još!', 'Tako je! Malo pitanja, mala cena. Sledi bolnica: podaci pacijenata ne smeju napolje.'],
        [house('#fff', `<path d="M36 -20v16M28 -12h16" stroke="#e5383b" stroke-width="6"/>`, 'bolnica'), 1, 'Oprez! Podaci pacijenata bi otišli na tuđe računare.', 'Tačno! Pravilo o podacima je važnije od cene. Još nova firma: ne zna koliko će korisnika imati.'],
        [house('#8fe6b4', '', 'nova firma'), 0, 'Šta ako dođe samo desetak ljudi? Skup server ostaje.', 'Bravo! Iznajmi, pa povećaj kada ljudi dođu. Kupovina može i kasnije.'],
      ];
      for (const [art, right, no, yes] of cases) {
        const h = s.add(art, 215, 252);
        s.tl().from(h, { x: 700, duration: 0.6, ease: 'back.out(1.1)' });
        await s.wait(0.5);
        await find(s, [{ el: cloud, label: 'Iznajmi' }, { el: own, label: 'Kupi' }], right, no);
        const from = right ? 304 : 134;
        const beam = s.add(`<path d="M${from} 138Q${from} 180 215 188" fill="none" stroke="#ffd94a" stroke-width="10" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1"/>`, 0, 0);
        s.mood('wow');
        await s.tl().fromTo(beam.firstElementChild, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.5 }).to(h, { scale: 1.12, duration: 0.15, yoyo: true, repeat: 1 }).then();
        s.confetti(215, 230);
        s.say(yes);
        s.mood('happy');
        await s.wait(1.4);
        if (art !== cases[2][0]) await s.tl().to(beam, { opacity: 0, duration: 0.2 }).to(h, { x: -300, duration: 0.45, ease: 'power2.in' }, 0).then();
      }
      await s.next('Uključi celu salu');
    } },

  { id: 'hall', zone: 'hall', title: 'Sve radi zajedno',
    info: {
      crew: [['app', 'Server', 'prima pitanja i šalje odgovore.'], ['code', 'Python', 'povezuje sve delove.'], ['chip', 'GPU', 'računa svaku reč odgovora.'], ['person', 'Inženjer', 'gleda merače: brzinu, zauzeće memorije i cenu.']],
      terms: [['Trening klaster', 'training cluster', 'hiljade kartica povezanih da zajedno uče jedan model.'], ['Iskorišćenost', 'utilization', 'koliki deo vremena kartica stvarno radi.'], ['Tokena u sekundi', 'tokens per second', 'najčešća mera brzine modela.'], ['Hlađenje', 'cooling', 'odvođenje toplote. Kartice troše mnogo struje.']],
    },
    async run(s) {
      s.say('Sala je u mraku. Klikni na delove redom, od pitanja do odgovora, i poveži ih.');
      await s.go(352, 300, 0.68);
      const names = ['pitanje', 'server', 'grupa', 'kartica', 'odgovor'];
      const cs = ['#ffd94a', '#6fd0ff', '#b58cff', '#3fd6b0', '#ff92c6'];
      const at: [number, number][] = [[118, 74], [262, 120], [118, 178], [262, 232], [118, 296]];
      const wires = [0, 1, 2, 3].map((i) => s.add(`<path d="M${at[i][0]} ${at[i][1]}C${at[i][0]} ${at[i][1] + 46} ${at[i + 1][0]} ${at[i + 1][1] - 46} ${at[i + 1][0]} ${at[i + 1][1]}" fill="none" stroke="#59e0ff" stroke-width="9" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/>`, 0, 0));
      const els = names.map((n, i) => s.add(tile(n, '#8089cc', 20, 116), ...at[i]));
      pop(s, els, 0.1);
      const text = ['Stiglo je pitanje!', 'Server ga prima. On nikada ne spava.', 'Ulazi u autobus sa još nekoliko pitanja.', 'Stisnut model na kartici računa...', 'Odgovor! I tako hiljade puta u minuti.'];
      for (let i = 0; i < 5; i++) {
        await find(s, els.slice(i).map((el, k) => ({ el, label: names[i + k] })), 0, 'Polako, neki deo pre toga još nije povezan.');
        if (i) await s.tl().to(wires[i - 1].firstElementChild, { strokeDashoffset: 0, duration: 0.45, ease: 'power1.inOut' }).then();
        s.tl().to(els[i].querySelector('rect'), { fill: cs[i], duration: 0.2 }).fromTo(els[i], { scale: 1.3 }, { scale: 1, duration: 0.5, ease: 'elastic.out(1, .5)' }, 0);
        s.say(text[i]);
      }
      for (let k = 0; k < 4; k++) { const d = s.add(`<circle r="8" fill="#fff" stroke="${INK}" stroke-width="3"/>`, ...at[0]); const t = s.tl({ repeat: -1, delay: k * 0.8 }); for (let i = 1; i < 5; i++) t.to(d, { x: at[i][0], duration: 0.8, ease: 'sine.inOut' }).to(d, { y: at[i][1], duration: 0.8, ease: 'none' }, '<'); }
      s.mood('wow');
      s.confetti(190, 190);
      await s.wait(1);
      s.say('Sala radi! A šta se dešava unutar samog modela dok računa? To je sledeća priča.');
      s.finish();
      s.link('Sledeća priča: Modeli', '/stories/models/', true);
    } },
];

export const infrastructure = { id: 'infrastructure', title: 'Ko sve to računa?', world: floorOfRooms(rooms, '#ff92c6', '#10133a'), stations };
