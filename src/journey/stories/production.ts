import { INK, label, tile } from '../drawings';
import type { Station } from '../engine';
import { chain, each, find, pop } from '../moves';
import { floorOfRooms, type Room } from '../rooms';

const rooms: Room[] = [
  { id: 'crowd', name: 'Gužva', color: '#6fd0ff', dark: '#2f9fe0', wall: 'waves' },
  { id: 'exam', name: 'Provera', color: '#ffc542', dark: '#f09a1a', wall: 'tiles' },
  { id: 'gates', name: 'Kapije', color: '#3fd6b0', dark: '#12a583', wall: 'dots' },
  { id: 'canary', name: 'Kanarinac', color: '#8bdc7a', dark: '#4faf45', wall: 'waves' },
  { id: 'gauges', name: 'Merači', color: '#2c3270', dark: '#1a1e4d', wall: 'stars' },
  { id: 'wallet', name: 'Novčanik', color: '#ff92c6', dark: '#e25a9d', wall: 'stripes' },
  { id: 'recap', name: 'Ceo krug', color: '#ff7a6b', dark: '#dd4a45', wall: 'flags' },
];
const cs = ['#ffd94a', '#6fd0ff', '#8fe6b4', '#ff92c6', '#ffb27a'];
const face = (c: string) => `<circle r="12" fill="${c}" stroke="${INK}" stroke-width="3.5"/><circle cx="-4" cy="-2" r="2" fill="${INK}"/><circle cx="4" cy="-2" r="2" fill="${INK}"/><path d="M-4 4Q0 7 4 4" stroke="${INK}" stroke-width="2" fill="none"/>`;
const serverBox = `<g><rect x="-30" y="-38" width="60" height="76" rx="8" fill="#5b7cff" stroke="${INK}" stroke-width="5"/>${[-20, 0, 20].map((y) => `<rect x="-21" y="${y - 7}" width="42" height="13" rx="3" fill="${INK}"/><circle cx="-13" cy="${y - 0.5}" r="3" fill="#3fd6b0"/>`).join('')}</g>`;

const stations: Station[] = [
  { id: 'crowd', zone: 'crowd', title: 'Radi kod mene!',
    info: {
      crew: [['person', 'Inženjer', 'priprema sistem za mnogo ljudi odjednom.'], ['app', 'Raspoređivač', 'šalje svakog korisnika na slobodan server.'], ['app', 'Kubernetes', 'pali nove servere kada gužva raste, a gasi ih kada prođe.'], ['code', 'Python', 'na svakom serveru radi isti program.']],
      terms: [['Produkcija', 'production', 'sistem koji koriste pravi ljudi, a ne samo ti.'], ['Skaliranje', 'scaling', 'dodavanje servera kada poraste broj korisnika.'], ['Raspodela opterećenja', 'load balancing', 'ravnomerno deljenje posla na više servera.'], ['Probna verzija', 'prototype', 'brz dokaz da ideja radi. Još nije za javnost.']],
    },
    async run(s) {
      s.say('Aplikacija savršeno radi za jednog korisnika. A sada dolazi gužva! Klikni na vrata.');
      await s.go(215, 344, 0.66);
      const srv = [s.add(serverBox, 215, 200)];
      const door = s.add(`<g><rect x="-26" y="-42" width="52" height="84" rx="6" fill="#a8672c" stroke="${INK}" stroke-width="5"/><circle cx="14" cy="2" r="4.5" fill="#ffd94a"/>${label('ulaz', -54, 17)}</g>`, 102, 96);
      pop(s, [door, srv[0]], 0.15);
      await s.tap([{ el: door, label: 'Otvori vrata' }]);
      const people = Array.from({ length: 15 }, (_, i) => s.add(face(cs[i % 5]), 102, 96, 0));
      await s.tl().to(people, { scale: 1, x: (i: number) => 160 + (i % 5) * 28, y: (i: number) => 62 + Math.floor(i / 5) * 28, duration: 0.5, stagger: 0.04, ease: 'back.out(1.4)' }).then();
      const shaking = s.tl({ repeat: -1 }).to(srv[0], { rotation: 5, duration: 0.05 }).to(srv[0], { rotation: -5, duration: 0.1 }).to(srv[0], { rotation: 0, duration: 0.05 });
      const smoke = Array.from({ length: 3 }, (_, i) => s.add(`<circle r="11" fill="#7d8a99" opacity=".75"/>`, 200 + i * 14, 160));
      const fumes = s.tl({ repeat: -1 }).fromTo(smoke, { y: 164, opacity: 0.9, scale: 0.6 }, { y: 126, opacity: 0, scale: 1.5, duration: 0.8, stagger: 0.2 });
      s.mood('wow');
      s.say('Jedan server ne može da stigne sve! Klikni na plus i dodaj pomoć.');
      const plus = s.add(`<g><circle r="25" fill="${INK}"/><path d="M-11 0H11M0 -11V11" stroke="#fff" stroke-width="6" stroke-linecap="round"/></g>`, 338, 296, 0);
      s.tl().to(plus, { scale: 1, duration: 0.4, ease: 'back.out(2)' });
      for (let n = 1; n < 3; n++) {
        await s.tap([{ el: plus, label: 'Dodaj server' }]);
        const e = s.add(serverBox, 338, 296, 0);
        srv.push(e);
        await s.tl().to(srv, { x: (i: number) => (n === 1 ? 170 + i * 90 : 122 + i * 93), y: 212, scale: 1, duration: 0.5, ease: 'back.out(1.5)' }).then();
        s.say(n === 1 ? 'Lakše je, ali još škripi. Dodaj još jedan.' : 'Tri servera! Sada raspoređivač deli ljude ravnomerno.');
      }
      fumes.kill();
      shaking.kill();
      s.tl().to(srv[0], { rotation: 0, duration: 0.1 });
      s.tl().to(smoke, { opacity: 0, duration: 0.2 });
      await s.tl().to(people, { x: (i: number) => 122 + (i % 3) * 93 + ((Math.floor(i / 3) % 5) - 2) * 14, y: (i: number) => 142 - (Math.floor(i / 3) % 2) * 20, scale: 0.8, duration: 0.6, stagger: 0.03, ease: 'power2.inOut' }).then();
      s.mood('happy');
      s.confetti(215, 170);
      await s.next('Kako znam da odgovara dobro?');
    } },

  { id: 'exam', zone: 'exam', title: 'Koja verzija je bolja?',
    info: {
      crew: [['person', 'Inženjer', 'sastavlja pitanja sa poznatim dobrim odgovorom.'], ['code', 'Python', 'pušta obe verzije kroz ista pitanja.'], ['model', 'Model sudija', 'ocenjuje odgovore koje program ne ume sam da oceni.'], ['person', 'Stručnjak', 'povremeno proverava i samog sudiju.']],
      terms: [['Evaluacija', 'evaluation', 'merenje kvaliteta na istim pitanjima, pre i posle izmene.'], ['Zlatni skup', 'golden dataset', 'pažljivo proverena pitanja i odgovori.'], ['Model sudija', 'LLM as a judge', 'jedan model ocenjuje odgovore drugog.'], ['Regresija', 'regression', 'nešto što je ranije radilo sada više ne radi.']],
    },
    async run(s) {
      s.say('Promenio sam uputstvo. Da li je sada bolje? Ne pogađaj, nego izmeri: klikni na obe verzije.');
      await s.go(215, 344, 0.66);
      const v = ['stara', 'nova'].map((t, i) => s.add(tile(t, i ? '#8fe6b4' : '#fff', 22, 116), 138 + i * 156, 72));
      const res = [[1, 1, 0, 1, 0, 1, 0, 1], [1, 1, 1, 1, 0, 1, 1, 1]];
      const lamps = res.map((r, k) => r.map((_, i) => s.add(`<circle r="16" fill="#fff" stroke="${INK}" stroke-width="4"/>`, 90 + k * 156 + (i % 4) * 32, 144 + Math.floor(i / 4) * 40)));
      const score = [0, 1].map((k) => s.add(`<text class="t" text-anchor="middle" font-size="30" font-weight="800" fill="${INK}"></text>`, 138 + k * 156, 250));
      pop(s, [...v, ...lamps.flat()], 0.03);
      await each(s, v.map((el, i) => ({ el, label: i ? 'Izmeri novu verziju' : 'Izmeri staru verziju' })), async (k, n) => {
        for (let i = 0; i < 8; i++) { s.tl().to(lamps[k][i].firstElementChild, { fill: res[k][i] ? '#27a567' : '#e5383b', duration: 0.1 }).fromTo(lamps[k][i], { scale: 1.5 }, { scale: 1, duration: 0.3, ease: 'back.out(2)' }, 0); await s.wait(0.14); }
        const sum = res[k].reduce((a, b) => a + b, 0);
        score[k].querySelector('.t')!.textContent = `${sum} od 8`;
        s.tl().from(score[k], { scale: 0, duration: 0.4, ease: 'back.out(2)' });
        s.say(n < 2 ? `${sum} od 8 tačnih. Izmeri i drugu!` : 'Obe su izmerene na istim pitanjima. Klikni na onu koju puštamo.');
      });
      await find(s, v.map((el, i) => ({ el, label: i ? 'nova' : 'stara' })), 1, 'Pogledaj brojeve: ova ima manje tačnih.');
      s.mood('wow');
      s.tl().to(v[1], { scale: 1.25, duration: 0.5, ease: 'elastic.out(1, .5)' }).to([v[0], score[0], ...lamps[0]], { opacity: 0.25, duration: 0.3 }, 0);
      s.confetti(294, 90);
      s.say('Nova je bolja: 7 od 8. Za pravu odluku treba više pitanja, ali način je isti.');
      await s.next('Kako nova verzija ide napolje?');
    } },

  { id: 'gates', zone: 'gates', title: 'Kapije pre objave',
    info: {
      crew: [['person', 'Programer', 'pošalje izmenu i ispravi grešku ako se pojavi.'], ['app', 'GitHub Actions', 'sam pokreće sve provere, jednu za drugom.'], ['code', 'Docker', 'pakuje program sa svim što mu treba.']],
      terms: [['CI/CD', 'continuous integration and delivery', 'automatska provera i objava posle svake izmene.'], ['Kontejner', 'container', 'paket u kom program radi isto na svakom računaru.'], ['Automatski test', 'automated test', 'program koji proverava drugi program.'], ['Povratak', 'rollback', 'brzo vraćanje na prethodnu dobru verziju.']],
    },
    async run(s) {
      s.say('Nova verzija mora da prođe tri kapije. Klikni na paket da krene.');
      await s.go(92, 78, 0.72);
      s.add(`<rect x="-156" y="-7" width="312" height="14" rx="7" fill="${INK}"/>`, 215, 272);
      const names = ['kod', 'testovi', 'kvalitet'];
      const gates = names.map((n, i) => s.add(`<path d="M-30 98V-10a30 30 0 0 1 60 0V98" fill="none" stroke="${INK}" stroke-width="11"/><circle class="l" cy="-54" r="13" fill="#fff" stroke="${INK}" stroke-width="4"/>${label(n, 0, 13)}`, 158 + i * 76, 170));
      const box = s.add(`<g><rect x="-20" y="-20" width="40" height="40" rx="5" fill="#e9b877" stroke="${INK}" stroke-width="4.5"/><path d="M-20 -4H20M0 -20V-4" stroke="${INK}" stroke-width="3"/></g>`, 92, 244);
      s.tl().from([...gates, box], { scale: 0, duration: 0.4, ease: 'back.out(1.6)', stagger: 0.1 });
      const light = (i: number, c: string) => s.tl().to(gates[i].querySelector('.l'), { fill: c, duration: 0.15 }).fromTo(gates[i].querySelector('.l'), { attr: { r: 20 } }, { attr: { r: 13 }, duration: 0.4 });
      await s.tap([{ el: box, label: 'Pošalji paket' }]);
      await s.tl().to(box, { x: 158, duration: 0.5 }).then();
      light(0, '#27d07a');
      await s.tl().to(box, { x: 212, duration: 0.5 }).then();
      light(1, '#ff4d4d');
      s.mood('think');
      await s.tl().to(box, { x: 122, duration: 0.45, ease: 'back.out(2)' }).then();
      s.say('Stop! Test je našao bubu, i to pre korisnika. Klikni na nju da je ukloniš.');
      const bug = s.add(`<g><ellipse rx="15" ry="19" fill="#e5383b" stroke="${INK}" stroke-width="4"/><path d="M0 -18V18M-14 -8L-25 -15M-15 2H-27M-13 11L-24 19M14 -8L25 -15M15 2H27M13 11L24 19" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><circle cy="-21" r="8" fill="${INK}"/></g>`, 122, 210, 0);
      s.tl().to(bug, { scale: 1, duration: 0.4, ease: 'back.out(2)' }).to(bug, { x: 134, rotation: 14, duration: 0.25, yoyo: true, repeat: 11 });
      await s.tap([{ el: bug, label: 'Ukloni bubu' }]);
      await s.tl().to(bug, { y: 420, rotation: 260, duration: 0.5, ease: 'power2.in' }).then();
      s.mood('happy');
      s.say('Popravljeno! Klikni na paket da pokuša ponovo.');
      await s.tap([{ el: box, label: 'Pošalji ponovo' }]);
      for (let i = 0; i < 3; i++) { await s.tl().to(box, { x: 158 + i * 76, duration: 0.42, ease: 'none' }).then(); light(i, '#27d07a'); }
      await s.tl().to(box, { x: 366, duration: 0.35 }).to(box, { y: 90, scale: 1.4, duration: 0.6, ease: 'power2.in' }).then();
      s.mood('wow');
      s.confetti(340, 110);
      s.say('Tri zelena svetla! Ovaj sajt se objavljuje na isti način.');
      await s.next('Odmah svima?');
    } },

  { id: 'canary', zone: 'canary', title: 'Prvo jednoj kući',
    info: {
      crew: [['person', 'Inženjer', 'bira koliko korisnika prvo dobija novu verziju.'], ['app', 'Raspoređivač', 'šalje mali deo ljudi na novu verziju.'], ['code', 'Python', 'poredi greške i ocene stare i nove verzije.']],
      terms: [['Kanarinac', 'canary release', 'nova verzija prvo ide malom delu korisnika.'], ['A/B test', 'A/B test', 'dve verzije istovremeno, da se vidi koja je bolja.'], ['Prekidač funkcije', 'feature flag', 'uključivanje i isključivanje mogućnosti bez nove objave.'], ['Povratna ocena', 'user feedback', 'palac gore ili dole ispod odgovora.']],
    },
    async run(s) {
      s.say('Devet kuća čeka novu verziju. Klikni na jednu i pošalji joj kanarinca da proba prvi.');
      await s.go(92, 72, 0.7);
      const house = `<g><rect x="-24" y="-12" width="48" height="36" fill="#fff" class="w" stroke="${INK}" stroke-width="4.5"/><path d="M-31 -11L0 -34L31 -11z" fill="#8a5a34" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/><rect x="-6" y="4" width="12" height="20" fill="${INK}"/></g>`;
      const els = Array.from({ length: 9 }, (_, i) => s.add(house, 156 + (i % 3) * 80, 124 + Math.floor(i / 3) * 84));
      pop(s, els, 0.05);
      const bird = s.add(`<g><ellipse rx="19" ry="15" fill="#ffd94a" stroke="${INK}" stroke-width="4"/><circle cx="14" cy="-13" r="11" fill="#ffd94a" stroke="${INK}" stroke-width="4"/><circle cx="17" cy="-15" r="2.5" fill="${INK}"/><path d="M25 -13l11 4l-11 4z" fill="#ff8a1f" stroke="${INK}" stroke-width="2.5"/><path d="M-6 -2Q-18 -16 -26 -6Q-18 8 -4 6z" fill="#f0b52a" stroke="${INK}" stroke-width="3"/></g>`, 96, 200);
      const items = els.map((el, i) => ({ el, label: `Kuća ${i + 1}` }));
      const h = await s.tap(items);
      const X = 156 + (h % 3) * 80, Y = 124 + Math.floor(h / 3) * 84;
      const paint = (i: number, c: string) => s.tl().to(els[i].querySelector('.w'), { fill: c, duration: 0.2 }).fromTo(els[i], { scale: 1.25 }, { scale: 1, duration: 0.4, ease: 'elastic.out(1, .5)' }, 0);
      await s.tl().to(bird, { x: X, y: Y - 46, duration: 0.8, ease: 'power1.inOut' }).then();
      paint(h, '#ff9a92');
      s.mood('think');
      await s.tl().to(bird, { rotation: 18, duration: 0.07, yoyo: true, repeat: 9 }).then();
      s.say('Kanarinac se buni: odgovori su spori! Samo jedna kuća je to osetila. Klikni na strelicu da vratiš staru verziju.');
      const undo = s.add(`<g><circle r="27" fill="#fff" stroke="${INK}" stroke-width="5"/><path d="M-10 -8H6a9 9 0 0 1 0 18H-6M-4 -15L-12 -8L-4 -1" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>`, 92, 300, 0);
      s.tl().to(undo, { scale: 1, duration: 0.4, ease: 'back.out(2)' });
      await s.tap([{ el: undo, label: 'Vrati staru verziju' }]);
      paint(h, '#fff');
      s.tl().to(undo, { rotation: -360, scale: 0, duration: 0.5 });
      s.mood('happy');
      s.say('Vraćeno, popravljeno! Klikni ponovo na bilo koju kuću za novi pokušaj.');
      const h2 = await s.tap(items);
      await s.tl().to(bird, { x: 156 + (h2 % 3) * 80, y: 78 + Math.floor(h2 / 3) * 84, duration: 0.6, ease: 'power1.inOut' }).then();
      paint(h2, '#8fe6b4');
      s.say('Peva! Sve je u redu, pa verzija ide i ostalima.');
      await s.wait(0.9);
      for (let i = 0; i < 9; i++) if (i !== h2) { paint(i, '#8fe6b4'); await s.wait(0.1); }
      s.mood('wow');
      s.confetti(236, 200);
      await s.wait(0.5);
      await s.next('Ko čuva sistem noću?');
    } },

  { id: 'gauges', zone: 'gauges', title: 'Merači i alarm',
    info: {
      crew: [['code', 'Python', 'uz svaki odgovor beleži vreme, cenu i broj tokena.'], ['app', 'Grafana', 'crta merače i šalje alarm.'], ['person', 'Dežurni', 'dobija poruku i traži uzrok.']],
      terms: [['Nadzor', 'monitoring', 'stalno praćenje merača.'], ['Kašnjenje', 'latency', 'koliko korisnik čeka odgovor.'], ['Zapis', 'log', 'beleška o tome šta se desilo i kada.'], ['p95', '95th percentile', '95 od 100 korisnika čeka kraće od ove vrednosti.']],
    },
    async run(s) {
      s.say('Tri merača prate aplikaciju. Gledaj! Klikni na onaj koji pokazuje problem.');
      await s.go(215, 340, 0.7);
      const gauge = (t: string) => `<path d="M-46 0a46 46 0 0 1 92 0z" fill="#fff" stroke="${INK}" stroke-width="5"/><path d="M-32 -4a32 32 0 0 1 22 -27" fill="none" stroke="#27a567" stroke-width="9"/><path d="M-6 -32a32 32 0 0 1 20 5" fill="none" stroke="#ffc542" stroke-width="9"/><path d="M18 -24a32 32 0 0 1 14 20" fill="none" stroke="#e5383b" stroke-width="9"/>${label(t, 24, 17, '#fff')}`;
      const names = ['greške', 'čekanje', 'cena'];
      const at: [number, number][] = [[110, 118], [218, 118], [326, 118]];
      const gs = names.map((n, i) => s.add(`<g>${gauge(n)}</g>`, ...at[i]));
      const hands = at.map(([x, y]) => s.add(`<path d="M0 0V-30" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><circle r="6" fill="${INK}"/>`, x, y));
      pop(s, gs, 0.12);
      hands.forEach((h, i) => s.tl().set(h, { rotation: -55 + i * 8 }));
      hands.forEach((h, i) => i !== 1 && s.tl({ repeat: -1, yoyo: true }).to(h, { rotation: -45 + i * 8, duration: 0.5 + i * 0.2 }));
      s.tl().to(hands[1], { rotation: 62, duration: 1.4, ease: 'power2.in' });
      const bell = s.add(`<path d="M-15 10Q-11 4 -11 -6a11 11 0 0 1 22 0Q11 4 15 10z" fill="#ffd94a" stroke="${INK}" stroke-width="4"/><circle cy="15" r="4.5" fill="${INK}"/>`, 218, 36, 0);
      s.tl({ delay: 1.4 }).to(bell, { scale: 1.1, duration: 0.3, ease: 'back.out(3)' }).to(bell, { rotation: 20, duration: 0.08, yoyo: true, repeat: 15 });
      await s.wait(1.3);
      await find(s, gs.map((el, i) => ({ el, label: names[i] })), 1, 'Ovaj je u zelenom. Traži kazaljku u crvenom.');
      s.mood('think');
      s.say('Ljudi čekaju 9 sekundi! Zapis kaže šta se menjalo. Klikni na red koji je napravio problem.');
      const logs = ['13:40  nova slika na sajtu', '14:00  prompt 10 puta duži', '14:20  novi korisnik'];
      const rows = logs.map((t, i) => s.add(`<g><rect x="-146" y="-19" width="292" height="38" rx="9" fill="#fff" stroke="${INK}" stroke-width="4"/><text x="-132" y="6" font-size="18" font-weight="800" fill="${INK}">${t}</text></g>`, 217, 192 + i * 46));
      s.tl().from(rows, { x: 700, duration: 0.45, ease: 'back.out(1.2)', stagger: 0.08 });
      await find(s, rows.map((el, i) => ({ el, label: logs[i] })), 1, 'To ne bi usporilo odgovore. Šta bi moglo?');
      s.mood('wow');
      await s.tl().to(rows[1].querySelector('rect'), { fill: '#ff9a92', duration: 0.2 }).to(rows[1], { x: 720, duration: 0.45, ease: 'power2.in' }, 0.4).to(hands[1], { rotation: -48, duration: 0.9, ease: 'back.out(1.4)' }).then();
      s.confetti(218, 110);
      s.say('Vraćeno na staro, i čekanje je opet u zelenom. Bez zapisa bismo samo nagađali.');
      await s.next('Koliko to košta?');
    } },

  { id: 'wallet', zone: 'wallet', title: 'Novčanik aplikacije',
    info: {
      crew: [['person', 'Vlasnik proizvoda', 'odlučuje koliko sme da košta jedan korisnik.'], ['person', 'Inženjer', 'traži uštede koje ne kvare kvalitet.'], ['code', 'Python', 'lakša pitanja šalje manjem modelu.']],
      terms: [['Cena po tokenu', 'token pricing', 'plaćaš svaki ulazni i izlazni token.'], ['Keširanje prompta', 'prompt caching', 'isti početak se ne računa svaki put ispočetka.'], ['Usmeravanje', 'model routing', 'lako pitanje ide malom modelu, a teško velikom.'], ['Budžet', 'budget', 'gornja granica troška, uz upozorenje.']],
    },
    async run(s) {
      s.say('Svaki odgovor troši novčiće. Klikni na sva tri trika i gledaj kako se gomila smanjuje.');
      await s.go(92, 72, 0.7);
      const coin = `<ellipse rx="25" ry="9" fill="#ffd94a" stroke="${INK}" stroke-width="3.5"/>`;
      const pile = Array.from({ length: 24 }, (_, i) => s.add(coin, 262 + (i % 2) * 54, 346 - Math.floor(i / 2) * 12));
      s.tl().from(pile, { y: -60, duration: 0.5, ease: 'bounce.out', stagger: 0.025 });
      const cost = s.add(`<rect x="-62" y="-21" width="124" height="42" rx="12" fill="${INK}"/><text class="t" y="8" text-anchor="middle" font-size="23" font-weight="800" fill="#fff">240 €</text>`, 290, 160);
      const tricks: [string, number, string][] = [['kraći prompt', 8, 'Izbacili smo suvišan tekst. Isti posao, manje tokena.'], ['pamti početak', 6, 'Uputstvo je uvek isto, pa se ne računa svaki put ispočetka.'], ['manji model', 5, 'Laka pitanja rešava mali model, a teška i dalje veliki.']];
      const els = tricks.map(([t], i) => s.add(tile(t, cs[i], 17.5, 136), 138, 178 + i * 66));
      pop(s, [...els, cost], 0.12);
      let left = 24;
      await each(s, els.map((el, i) => ({ el, label: tricks[i][0] })), async (i) => {
        const go = pile.slice(left - tricks[i][1], left);
        left -= tricks[i][1];
        s.tl().to(els[i].querySelector('rect'), { fill: '#8fe6b4', duration: 0.2 }).fromTo(els[i], { scale: 1.2 }, { scale: 1, duration: 0.4, ease: 'elastic.out(1, .5)' }, 0);
        await s.tl().to([...go].reverse(), { y: -50, x: '+=30', rotation: 180, duration: 0.5, ease: 'power2.in', stagger: 0.05 }).then();
        cost.querySelector('.t')!.textContent = `${left * 10} €`;
        s.tl().fromTo(cost, { scale: 1.3 }, { scale: 1, duration: 0.4, ease: 'back.out(2)' });
        s.say(tricks[i][2]);
        await s.wait(0.5);
      });
      s.mood('wow');
      s.confetti(290, 200);
      await s.wait(0.9);
      s.say('Sa 240 na 50 evra! Posle svake uštede ponovo izmeri kvalitet. (Iznosi su primer.)');
      await s.next('Spoji ceo krug');
    } },

  { id: 'recap', zone: 'recap', title: 'Krug koji se ne završava',
    info: {
      crew: [['person', 'Tim', 'svake nedelje ponavlja isti krug.'], ['app', 'Automatika', 'obavlja provere i objavu.'], ['model', 'Model', 'menja se kada izađe bolji i kada to potvrde testovi.']],
      terms: [['LLMOps', 'LLM operations', 'sve što održava AI aplikaciju u životu.'], ['Iteracija', 'iteration', 'jedan krug: izmeni, izmeri, objavi, prati.'], ['Pouzdanost', 'reliability', 'sistem radi i kada je gužva i kada nešto zakaže.']],
    },
    async run(s) {
      s.say('Aplikacija nikada nije gotova. Klikni redom i pokreni krug.');
      await s.go(352, 312, 0.68);
      await chain(s, ['izmena', 'testovi', 'kapije', 'kanarinac', 'merači'], cs, ['Neko ima dobru ideju.', 'Merimo da li je stvarno bolje.', 'Automatika proverava svaki deo.', 'Prvo mali broj ljudi.', 'Pratimo, pa opet iz početka!'], [[120, 66], [266, 120], [120, 180], [266, 240], [120, 304]]);
      s.say('Aplikacija živi! Ostaje još najvažnije pitanje: kako da nikome ne naškodi? Poslednji sloj je Bezbednost.');
      s.finish();
      s.link('Poslednja priča: Bezbednost', '/stories/security/', true);
    } },
];

export const production = { id: 'production', title: 'Kako AI služi pravim ljudima?', world: floorOfRooms(rooms, '#bfeaff', '#ff7a6b'), stations };
