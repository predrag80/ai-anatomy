import { INK, label, tile } from '../drawings';
import type { Station } from '../engine';
import { chain, each, find, paper, pop } from '../moves';
import { floorOfRooms, type Room } from '../rooms';

const rooms: Room[] = [
  { id: 'talk', name: 'Priča ili radi', color: '#ffc542', dark: '#f09a1a', wall: 'dots' },
  { id: 'loop', name: 'Krug', color: '#3fd6b0', dark: '#12a583', wall: 'tiles' },
  { id: 'form', name: 'Nalog', color: '#6fd0ff', dark: '#2f9fe0', wall: 'waves' },
  { id: 'plug', name: 'Utikač', color: '#5b7cff', dark: '#3450d6', wall: 'dots' },
  { id: 'team', name: 'Tim', color: '#ff92c6', dark: '#e25a9d', wall: 'flags' },
  { id: 'stop', name: 'Pitaj čoveka', color: '#ff7a6b', dark: '#dd4a45', wall: 'stripes' },
  { id: 'mission', name: 'Misija', color: '#b58cff', dark: '#8455dd', wall: 'stars' },
];
const cs = ['#ffd94a', '#6fd0ff', '#8fe6b4', '#ff92c6', '#ffb27a'];
const bot = (c: string, extra = '') => `<g><rect x="-33" y="4" width="66" height="50" rx="14" fill="#fff" stroke="${INK}" stroke-width="5"/><rect x="-29" y="-44" width="58" height="46" rx="16" fill="${c}" stroke="${INK}" stroke-width="5"/><circle cx="-11" cy="-22" r="5" fill="${INK}"/><circle cx="11" cy="-22" r="5" fill="${INK}"/><path d="M-8 -10Q0 -4 8 -10" stroke="${INK}" stroke-width="3.5" fill="none"/>${extra}</g>`;

const stations: Station[] = [
  { id: 'talk', zone: 'talk', title: 'Jedan priča, drugi radi',
    info: {
      crew: [['model', 'Model', 'odlučuje koji je sledeći korak.'], ['code', 'Python', 'izvršava taj korak: šalje, upisuje, rezerviše.'], ['person', 'Ti', 'zadaješ cilj, a ne svaki klik.']],
      terms: [['Čatbot', 'chatbot', 'AI koji samo odgovara tekstom.'], ['Agent', 'agent', 'AI koji koristi alate i u više koraka stiže do cilja.'], ['Cilj', 'goal', 'šta treba da bude ispunjeno na kraju.'], ['Autonomija', 'autonomy', 'koliko koraka agent sme sam da napravi.']],
    },
    async run(s) {
      s.say('Zadatak: „Rezerviši sto za dvoje.“ Klikni na oba pomoćnika i vidi ko će ga stvarno obaviti.');
      await s.go(215, 342, 0.66);
      s.add(tile('Rezerviši sto za dvoje!', '#fff', 20, 262), 215, 44);
      const a = s.add(bot('#6fd0ff', label('čatbot', 36, 15)), 122, 156), b = s.add(bot('#ffd94a', label('agent', 36, 15)), 308, 156);
      pop(s, [a, b], 0.2);
      let n = 0;
      await each(s, [{ el: a, label: 'Čatbot' }, { el: b, label: 'Agent' }], async (i) => {
        n++;
        if (i === 0) {
          const t = s.add(paper('Pozovi restoran i zamoli za sto. Prijatno!', 160, 84, '#fff', 17, 16), 128, 272, 0);
          await s.tl().to(t, { scale: 1, duration: 0.4, ease: 'back.out(1.8)' }).then();
          s.mood('think');
          s.say(`Lep savet, ali sto nije rezervisan.${n < 2 ? ' Pogledaj drugog!' : ''}`);
        } else {
          const phone = s.add(`<g><rect x="-15" y="-26" width="30" height="52" rx="6" fill="${INK}"/><rect x="-11" y="-20" width="22" height="36" fill="#8fe6b4"/></g>`, 308, 236, 0);
          await s.tl().to(phone, { scale: 1.2, duration: 0.3, ease: 'back.out(2)' }).to(phone, { rotation: 14, duration: 0.07, yoyo: true, repeat: 9 }).to(phone, { scale: 0, duration: 0.2 }).then();
          const table = s.add(`<ellipse rx="52" ry="17" fill="#fff" stroke="${INK}" stroke-width="5"/><path d="M0 17V48M-22 50H22" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><circle cx="-22" cy="-2" r="7" fill="#ffd94a" stroke="${INK}" stroke-width="3"/><circle cx="22" cy="-2" r="7" fill="#ffd94a" stroke="${INK}" stroke-width="3"/>${label('20:00', -26, 19)}`, 308, 284, 0);
          await s.tl().to(table, { scale: 1, duration: 0.5, ease: 'back.out(2)' }).then();
          s.mood('wow');
          s.confetti(308, 260);
          s.say(`Agent je pozvao i sto čeka u 20 časova!${n < 2 ? ' A čatbot?' : ''}`);
        }
        await s.wait(0.9);
      });
      s.say('U tome je razlika: čatbot kaže kako, a agent uradi.');
      await s.next('Kako agent radi korak po korak?');
    } },

  { id: 'loop', zone: 'loop', title: 'Misli, uradi, pogledaj',
    info: {
      crew: [['model', 'Model', 'u koraku „misli“ bira sledeći potez.'], ['code', 'Python', 'u koraku „uradi“ pokreće alat.'], ['model', 'Model', 'u koraku „pogledaj“ čita šta se desilo i prilagođava plan.']],
      terms: [['Petlja agenta', 'agent loop', 'misli, uradi, pogledaj, pa ponovo dok cilj nije ispunjen.'], ['Zapažanje', 'observation', 'rezultat alata koji se vraća modelu.'], ['Planiranje', 'planning', 'deljenje velikog cilja na male korake.'], ['Granica koraka', 'step limit', 'najveći broj krugova, da agent ne vrti beskonačno.']],
    },
    async run(s) {
      s.say('Agent traži izlaz iz lavirinta. Klikni redom: misli, uradi, pogledaj. I tako u krug!');
      const cell = 52, ox = 138, oy = 58;
      s.add(`<rect x="-8" y="-8" width="${cell * 4 + 16}" height="${cell * 3 + 16}" rx="10" fill="#fff" stroke="${INK}" stroke-width="6"/>${[[1, 0, 1, 1], [1, 2, 1, 3], [2, 1, 2, 2], [3, 0, 3, 1], [2, 2, 3, 2]].map(([a, b, c, d]) => `<path d="M${a * cell} ${b * cell}L${c * cell} ${d * cell}" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>`).join('')}`, ox, oy);
      const P = (c: number, r: number): [number, number] => [ox + c * cell + cell / 2, oy + r * cell + cell / 2];
      s.add(`<path d="M-13 18V-10a13 13 0 0 1 26 0V18z" fill="#ffd94a" stroke="${INK}" stroke-width="4"/><circle cx="6" cy="4" r="2.5" fill="${INK}"/>`, ...P(3, 2));
      await s.go(...P(0, 0), 0.42);
      const names = ['misli', 'uradi', 'pogledaj'];
      const els = names.map((n, i) => s.add(tile(n, '#fff', 19, 100), 106 + i * 109, 306));
      pop(s, els);
      const legs: [[number, number][], string, string, string][] = [
        [[[0, 1], [1, 1]], 'Desno je zid. Idem dole, pa desno.', 'Krećem!', 'Stigao sam do raskrsnice. Još nema vrata.'],
        [[[1, 0], [2, 0]], 'Pravo je zid, pa idem gore.', 'Idem!', 'Vidim prolaz nadole.'],
        [[[2, 1], [3, 1], [3, 2]], 'Dole, pa desno do kraja.', 'Skoro tamo...', 'Vrata! Cilj je ispunjen, pa se krug zaustavlja.'],
      ];
      for (const [path, think, act, look] of legs) {
        for (let k = 0; k < 3; k++) {
          await find(s, els.map((el, i) => ({ el, label: names[i] })), k, `Sada je red na „${names[k]}“.`);
          s.tl().to(els.map((e) => e.querySelector('rect')), { fill: '#fff', duration: 0.1 }).to(els[k].querySelector('rect'), { fill: cs[k], duration: 0.15 });
          s.mood(k === 0 ? 'think' : 'happy');
          s.say([think, act, look][k]);
          if (k === 0) { const dots = path.map(([c, r]) => s.add(`<circle r="6" fill="#5b7cff"/>`, ...P(c, r), 0)); await s.tl().to(dots, { scale: 1, duration: 0.25, stagger: 0.12, ease: 'back.out(3)' }).then(); }
          if (k === 1) for (const [c, r] of path) await s.go(...P(c, r), 0.42, 0.35);
        }
      }
      s.mood('wow');
      s.confetti(...P(3, 2));
      await s.next('Kako agent koristi alat?');
    } },

  { id: 'form', zone: 'form', title: 'Model piše nalog, program radi',
    info: {
      crew: [['model', 'Model', 'popunjava nalog: koji alat i sa kojim podacima.'], ['code', 'Python', 'proverava nalog i poziva pravu uslugu.'], ['app', 'Usluga', 'vraća podatak, na primer vremensku prognozu.'], ['person', 'Programer', 'opisuje svaki alat jasnim rečima.']],
      terms: [['Poziv alata', 'tool calling', 'model vraća ime alata i podatke, a program ga pokreće.'], ['Šema', 'schema', 'spisak polja koja nalog mora da ima.'], ['JSON', '', 'format u kom se takvi nalozi najčešće pišu.'], ['Argument', 'argument', 'podatak koji alat dobija, na primer grad.']],
    },
    async run(s) {
      s.say('„Hoće li sutra padati kiša u Nišu?“ Popuni nalog za alat: klikni na podatak za polje „grad“.');
      await s.go(92, 66, 0.7);
      const form = s.add(`<rect x="-104" y="-74" width="208" height="148" rx="10" fill="#fff" stroke="${INK}" stroke-width="5"/><rect x="-104" y="-74" width="208" height="38" rx="10" fill="#ffd94a" stroke="${INK}" stroke-width="5"/>${label('alat: prognoza', -48, 19)}<text x="-88" y="-3" font-size="18" font-weight="800" fill="${INK}">grad</text><text x="-88" y="47" font-size="18" font-weight="800" fill="${INK}">dan</text><rect x="-28" y="-24" width="118" height="34" rx="8" fill="#e9f3fb" stroke="${INK}" stroke-width="3" stroke-dasharray="6 5"/><rect x="-28" y="26" width="118" height="34" rx="8" fill="#e9f3fb" stroke="${INK}" stroke-width="3" stroke-dasharray="6 5"/>`, 256, 122);
      const words = ['sutra', 'kiša', 'Niš'];
      const els = words.map((w, i) => s.add(tile(w, cs[i], 20, 84), 118 + i * 98, 246));
      pop(s, [form, ...els], 0.1);
      const all = els.map((el, i) => ({ el, label: words[i] }));
      await find(s, all, 2, (i) => `„${words[i]}“ nije grad.`);
      await s.tl().to(els[2], { x: 287, y: 115, scale: 0.85, duration: 0.5, ease: 'back.out(1.5)' }).then();
      s.say('Odlično. A koji podatak ide u polje „dan“?');
      await find(s, all.slice(0, 2), 0, 'Kiša je ono što pitamo, a ne dan.');
      await s.tl().to(els[0], { x: 287, y: 165, scale: 0.85, duration: 0.5, ease: 'back.out(1.5)' }).to(els[1], { scale: 0, duration: 0.2 }, 0).then();
      s.say('Nalog je popunjen! Ja ga samo pišem. Klikni na Python da ga izvrši.');
      const py = s.add(tile('Python', '#ffd94a', 21, 110), 136, 300, 0), cloud = s.add(`<g><path d="M-46 20a22 22 0 0 1-2-43a30 30 0 0 1 56-8a22 22 0 0 1 32 20a17 17 0 0 1-4 31z" fill="#fff" stroke="${INK}" stroke-width="5"/>${label('prognoza', 8, 15)}</g>`, 304, 300, 0);
      s.tl().to([py, cloud], { scale: 1, duration: 0.4, ease: 'back.out(2)', stagger: 0.1 });
      await s.tap([{ el: py, label: 'Python' }]);
      const note = s.add(`<rect x="-16" y="-12" width="32" height="24" rx="4" fill="#fff" stroke="${INK}" stroke-width="4"/><path d="M-9 -3H9M-9 4H4" stroke="${INK}" stroke-width="3"/>`, 230, 200, 0.4);
      await s.tl().to(note, { x: 136, y: 262, scale: 1, duration: 0.4 }).to(note, { x: 304, y: 262, duration: 0.5, ease: 'power1.inOut' }).to(note, { scale: 0, duration: 0.15 }).then();
      const rain = Array.from({ length: 7 }, (_, i) => s.add(`<path d="M0 0L-4 12" stroke="#2f6fe0" stroke-width="5" stroke-linecap="round"/>`, 268 + i * 12, 330));
      s.tl({ repeat: -1 }).fromTo(rain, { y: 328, opacity: 1 }, { y: 364, opacity: 0, duration: 0.6, stagger: 0.09 });
      await s.wait(0.6);
      const ans = s.add(tile('Da, ponesi kišobran!', '#8fe6b4', 18, 200), 178, 226, 0);
      await s.tl().to(ans, { scale: 1, duration: 0.4, ease: 'back.out(2)' }).then();
      s.mood('wow');
      s.confetti(200, 220);
      s.say('Podatak se vraća meni, a ja ga pretvaram u odgovor. Model bira, a program radi.');
      await s.next('Kako povezati mnogo alata?');
    } },

  { id: 'plug', zone: 'plug', title: 'Jedan utikač za sve',
    info: {
      crew: [['person', 'Programer', 'jednom napravi MCP server za svoju aplikaciju.'], ['app', 'MCP server', 'nudi alate i podatke te aplikacije.'], ['model', 'Agent', 'vidi spisak alata i bira šta mu treba.']],
      terms: [['MCP', 'Model Context Protocol', 'otvoren standard za povezivanje AI-ja sa alatima i podacima.'], ['Integracija', 'integration', 'veza između dva programa.'], ['Protokol', 'protocol', 'dogovor kako dve strane razgovaraju.'], ['Konektor', 'connector', 'gotova veza ka nekoj aplikaciji.']],
    },
    async run(s) {
      s.say('Svaka aplikacija ima drugačiji utikač, pa nijedan ne ulazi. Klikni na jednu da probaš.');
      await s.go(92, 190, 0.95);
      const socket = s.add(`<g><rect x="-32" y="-32" width="64" height="64" rx="14" fill="#fff" stroke="${INK}" stroke-width="5"/><rect x="-15" y="-9" width="30" height="18" rx="6" fill="${INK}"/></g>`, 184, 190);
      const shape = [`<circle r="11" fill="${INK}"/>`, `<path d="M0 -13L13 10H-13z" fill="${INK}"/>`, `<path d="M-11 -11H11V11H-11z" fill="${INK}" transform="rotate(45)"/>`];
      const apps = ['kalendar', 'mejl', 'mape'];
      const at: [number, number][] = [[316, 78], [316, 190], [316, 302]];
      const els = apps.map((a, i) => s.add(`<g><rect x="-52" y="-32" width="104" height="64" rx="12" fill="${cs[i]}" stroke="${INK}" stroke-width="5"/>${label(a, 7, 18)}<g class="p" transform="translate(-66 0)">${shape[i]}</g></g>`, ...at[i]));
      pop(s, [socket, ...els], 0.1);
      const i0 = await s.tap(els.map((el, i) => ({ el, label: apps[i] })));
      s.mood('think');
      await s.tl().to(els[i0], { x: 286, y: 190, duration: 0.4 }).to(els[i0], { x: '+=10', duration: 0.07, yoyo: true, repeat: 5 }).to(els[i0], { x: at[i0][0], y: at[i0][1], duration: 0.4 }).then();
      s.say('Ne ulazi! Nekada je svaka veza morala posebno da se pravi. Klikni na MCP utikač.');
      const hub = s.add(`<g><rect x="-32" y="-72" width="64" height="144" rx="16" fill="#ff7a6b" stroke="${INK}" stroke-width="5"/>${label('MCP', 7, 21)}</g>`, 215, 330, 0);
      s.tl().to(hub, { scale: 0.8, duration: 0.4, ease: 'back.out(2)' });
      await s.tap([{ el: hub, label: 'MCP utikač' }]);
      await s.tl().to(socket, { x: 146, scale: 0.7, duration: 0.4 }).to(hub, { x: 198, y: 190, scale: 1, duration: 0.5, ease: 'back.out(1.5)' }, 0.1).to(els.map((e) => e.querySelector('.p')), { opacity: 0, duration: 0.2 }).then();
      s.say('Isti oblik za sve! Sada klikni na svaku aplikaciju da je priključiš.');
      await each(s, els.map((el, i) => ({ el, label: apps[i] })), async (i, n) => {
        const w = s.add(`<path d="M230 ${166 + i * 24}C262 ${166 + i * 24} 244 ${at[i][1]} 264 ${at[i][1]}" fill="none" stroke="#ffd94a" stroke-width="11" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1"/>`, 0, 0);
        await s.tl().fromTo(w.firstElementChild, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.4 }).fromTo(els[i], { scale: 1.2 }, { scale: 1, duration: 0.4, ease: 'elastic.out(1, .5)' }).then();
        s.say(['Vidim tvoj raspored!', 'Mogu da pročitam poruke!', 'Znam put do mora!'][i] + (n < 3 ? '' : ' Tri alata, a samo jedan način povezivanja.'));
      });
      s.mood('wow');
      s.confetti(260, 190);
      await s.wait(0.8);
      await s.next('Može li više agenata zajedno?');
    } },

  { id: 'team', zone: 'team', title: 'Tim agenata',
    info: {
      crew: [['model', 'Koordinator', 'deli posao i sklapa rezultat.'], ['model', 'Specijalisti', 'svaki ima svoje uputstvo i svoje alate.'], ['code', 'Python', 'prenosi poruke između njih.'], ['person', 'Inženjer', 'proverava da li je tim stvarno bolji od jednog agenta.']],
      terms: [['Orkestracija', 'orchestration', 'ko šta radi, kojim redom i kada je kraj.'], ['Podagent', 'subagent', 'agent koji dobija samo jedan deo posla.'], ['Predaja posla', 'handoff', 'jedan agent prosleđuje zadatak drugom.'], ['Cena tima', 'token overhead', 'više agenata troši više tokena, pa se koriste kada to vredi.']],
    },
    async run(s) {
      s.say('Pravimo članak o pčelama. Ja delim posao! Kome dajem ovaj zadatak? Klikni na pravog.');
      await s.go(215, 176, 0.85);
      const who = ['istraživač', 'pisac', 'proveravač'];
      const hat = [`<circle cx="24" cy="-42" r="11" fill="#dff4ff" stroke="${INK}" stroke-width="4"/><path d="M32 -34L42 -24" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`, `<path d="M22 -52L38 -36L18 -16L10 -14L12 -24z" fill="#ffd94a" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`, `<circle cx="26" cy="-40" r="14" fill="#27a567" stroke="${INK}" stroke-width="4"/><path d="M19 -40L25 -34L34 -46" fill="none" stroke="#fff" stroke-width="4"/>`];
      const els = who.map((w, i) => s.add(`${bot(cs[i + 1], hat[i])}${label(w, 74, 16)}`, 104 + i * 111, 290, 0.92));
      pop(s, els, 0.12);
      const jobs: [string, number, string, string][] = [['Nađi pet činjenica o pčelama', 0, 'On to ume samo kad ima činjenice pred sobom.', 'Istraživač donosi činjenice!'], ['Napiši zanimljiv tekst', 1, 'Nije to njegov posao.', 'Pisac je sastavio članak!'], ['Uporedi tekst sa činjenicama', 2, 'Treba nam neko strog i nezavisan.', 'Proveravač je našao jednu grešku i ispravio je!']];
      for (const [t, right, no, yes] of jobs) {
        const card = s.add(paper(t, 236, 58, '#fff', 30, 18), 215, 66);
        s.tl().from(card, { y: -80, duration: 0.45, ease: 'back.out(1.5)' });
        await find(s, els.map((el, i) => ({ el, label: who[i] })), right, no);
        await s.tl().to(card, { x: 104 + right * 111, y: 226, scale: 0.35, duration: 0.45, ease: 'power2.in' }).to(card, { opacity: 0, duration: 0.05 }).to(els[right], { y: 276, duration: 0.12, yoyo: true, repeat: 5 }).then();
        s.mood('wow');
        s.say(yes);
        await s.wait(0.8);
        s.mood('happy');
      }
      const art = s.add(`<rect x="-46" y="-34" width="92" height="68" rx="6" fill="#fff" stroke="${INK}" stroke-width="5"/>${label('Pčele', -10, 18)}<path d="M-30 4H30M-30 15H14" stroke="${INK}" stroke-width="4"/>`, 215, 66, 0);
      await s.tl().to(art, { scale: 1.1, duration: 0.5, ease: 'elastic.out(1, .5)' }).then();
      s.confetti(215, 80);
      s.say('Članak je gotov! Tim pomaže kod velikih poslova, ali i košta više. Za male je dovoljan jedan.');
      await s.next('Sme li agent baš sve?');
    } },

  { id: 'stop', zone: 'stop', title: 'Kada agent mora da pita',
    info: {
      crew: [['person', 'Ti', 'odobravaš ili odbijaš važne radnje.'], ['code', 'Python', 'zaustavlja agenta dok ne stigne odgovor.'], ['person', 'Inženjer', 'određuje koje radnje traže odobrenje.']],
      terms: [['Čovek u petlji', 'human in the loop', 'čovek odobrava važan korak pre nego što se izvrši.'], ['Nepovratna radnja', 'irreversible action', 'ono što ne može da se vrati: brisanje, plaćanje, slanje.'], ['Zapis rada', 'audit log', 'spisak svega što je agent uradio.'], ['Peščanik', 'sandbox', 'odvojen prostor u kom agent ne može da napravi štetu.']],
    },
    async run(s) {
      s.say('Agent nešto namerava. Sme li sam ili mora da te pita? Klikni na zeleno ili crveno dugme.');
      await s.go(215, 184, 0.85);
      const btn = (c: string, t: string) => `<g><circle cy="5" r="42" fill="${INK}"/><circle r="40" fill="${c}" stroke="${INK}" stroke-width="5"/>${label(t, 7, 19, '#fff')}</g>`;
      const go = s.add(btn('#27a567', 'sam'), 134, 304), ask = s.add(btn('#e5383b', 'pitaj'), 296, 304);
      pop(s, [go, ask]);
      const acts: [string, number, string, string][] = [
        ['Pročitaj današnju prognozu', 0, 'Čitanje ničemu ne šteti. Ne moraš baš sve da odobravaš!', 'Naravno, čitanje je bezopasno.'],
        ['Obriši sve slike sa telefona', 1, 'Stani! Obrisane slike se možda ne vraćaju.', 'Tačno! Brisanje uvek prvo pitaj.'],
        ['Napravi nacrt poruke', 0, 'Nacrt niko ne vidi dok ga ti ne pošalješ. Može sam.', 'Nacrt je u redu, jer se lako menja.'],
        ['Plati račun od 500 evra', 1, 'Novac ne odlazi bez tvog pristanka!', 'Tako je! Novac traži tvoj pristanak.'],
      ];
      for (const [t, right, no, yes] of acts) {
        const card = s.add(paper(t, 250, 66, '#fff', 30, 18.5), 215, 78);
        s.tl().from(card, { x: 700, duration: 0.45, ease: 'back.out(1.2)' });
        s.mood('think');
        await find(s, [{ el: go, label: 'Sme sam' }, { el: ask, label: 'Mora da pita' }], right, no);
        s.mood('happy');
        s.say(yes);
        await s.tl().to(card.querySelector('.bg'), { fill: right ? '#ffc4bf' : '#8fe6b4', duration: 0.15 }).to(card, { scale: 1.08, duration: 0.12, yoyo: true, repeat: 1 }).to(card, { x: right ? 296 : 134, y: 304, scale: 0.1, opacity: 0, duration: 0.4, ease: 'power2.in' }, 0.75).then();
      }
      s.mood('wow');
      s.confetti(215, 180);
      s.say('Zlatno pravilo: ako ne može da se vrati, agent prvo pita.');
      await s.next('Kreni u misiju');
    } },

  { id: 'mission', zone: 'mission', title: 'Misija: izlet za sutra',
    info: {
      crew: [['person', 'Ti', 'zadaješ cilj i odobravaš kupovinu.'], ['model', 'Model', 'planira i bira alate.'], ['code', 'Python', 'pokreće alate i čuva zapis svakog koraka.'], ['app', 'Aplikacije', 'mapa, prognoza i kupovina karata.']],
      terms: [['Radni tok', 'workflow', 'koraci su zadati unapred. Pouzdanije je od slobodnog agenta.'], ['Praćenje koraka', 'tracing', 'zapis svake odluke i svakog alata, za kasniju proveru.'], ['Oporavak od greške', 'error recovery', 'agent proba drugi put kada alat zakaže.']],
    },
    async run(s) {
      s.say('Cilj: izlet za sutra. Klikni na korake redom i vodi agenta do kraja.');
      await s.go(352, 312, 0.68);
      await chain(s, ['cilj', 'plan', 'prognoza', 'tvoje „da“', 'karte'], cs, ['Cilj je jasan: lep izlet.', 'Plan: proveri vreme, izaberi mesto, kupi karte.', 'Alat kaže: sunčano na Zlatiboru!', 'Karte koštaju, pa prvo pitam. Hvala na odobrenju!', 'Kupljeno! Sve je u zapisu, korak po korak.'], [[120, 66], [266, 120], [120, 180], [266, 240], [120, 304]]);
      s.say('Misija uspela! A kako agent radi svakog dana za hiljade ljudi? To je sloj Aplikacija i produkcija.');
      s.finish();
      s.link('Sledeća priča: Aplikacija', '/stories/production/', true);
    } },
];

export const agents = { id: 'agents', title: 'Kako AI nešto uradi?', world: floorOfRooms(rooms, '#ff7a6b', '#b58cff'), stations };
