import { apple, banana, check, cross, INK, label, lamp, tile } from '../drawings';
import type { Station } from '../engine';
import { find, pop } from '../moves';
import { floorOfRooms, type Room } from '../rooms';

const rooms: Room[] = [
  { id: 'examples', name: 'Primeri', color: '#ff92c6', dark: '#e25a9d', wall: 'flags' },
  { id: 'pattern', name: 'Obrazac', color: '#ffc542', dark: '#f09a1a', wall: 'dots' },
  { id: 'valley', name: 'Greška', color: '#6fd0ff', dark: '#2f9fe0', wall: 'waves' },
  { id: 'exam', name: 'Ispit', color: '#3fd6b0', dark: '#12a583', wall: 'tiles' },
  { id: 'parrot', name: 'Bubanje', color: '#ff7a6b', dark: '#dd4a45', wall: 'stripes' },
  { id: 'neurons', name: 'Neuroni', color: '#2c3270', dark: '#1a1e4d', wall: 'stars' },
  { id: 'recap', name: 'Ceo krug', color: '#b58cff', dark: '#8455dd', wall: 'dots' },
];

const basket = (name: string, c: string) => `<g><path d="M-52 -22H52L40 34H-40z" fill="${c}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M-46 -4H46M-42 14H42" stroke="${INK}" stroke-width="3" opacity=".35"/><rect x="-46" y="-2" width="92" height="26" rx="8" fill="#fff" stroke="${INK}" stroke-width="3"/>${label(name, 17, 18)}</g>`;

const stations: Station[] = [
  { id: 'examples', zone: 'examples', title: 'Učenje iz primera',
    info: {
      crew: [['person', 'Čovek', 'pokazuje primere i kaže šta je na njima.'], ['code', 'Python', 'skuplja primere i oznake u tabelu.'], ['model', 'Model', 'iz njih sam traži šta je zajedničko.']],
      terms: [['Mašinsko učenje', 'machine learning', 'program uči pravilo iz primera, umesto da ga čovek napiše.'], ['Oznaka', 'label', 'tačan odgovor uz primer, na primer „banana“.'], ['Nadgledano učenje', 'supervised learning', 'učenje iz primera koji imaju oznake.'], ['Model', 'model', 'ono što ostane posle učenja: naučeno pravilo zapisano brojevima.']],
    },
    async run(s) {
      s.say('Zdravo, ovde AI robot Byte! Ne znam šta je jabuka, a šta banana. Nauči me: stavi voće u pravu korpu.');
      await s.go(215, 88, 0.9);
      const boxes = [s.add(basket('jabuka', '#e9b877'), 136, 326), s.add(basket('banana', '#e9b877'), 300, 326)];
      pop(s, boxes);
      const items = [{ el: boxes[0], label: 'Korpa za jabuke' }, { el: boxes[1], label: 'Korpa za banane' }];
      const lines = ['Aha, to je jabuka!', 'A ovo žuto i dugačko je banana!', 'Jabuka može da bude i zelena. Zanimljivo!', 'Hvala! Niko mi nije rekao pravilo, a već mi je jasnije.'];
      for (const [i, [art, right]] of ([[apple(), 0], [banana(), 1], [apple('#8bd450'), 0], [banana('#ffe88a'), 1]] as [string, number][]).entries()) {
        const f = s.add(art, 215, 196, 1.25);
        s.tl().from(f, { scale: 0, rotation: -90, duration: 0.5, ease: 'back.out(1.8)' });
        await find(s, items, right, 'Hm, pogledaj još jednom. Zbunićeš me!');
        s.mood('wow');
        await s.tl().to(f, { x: right ? 300 : 136, duration: 0.5, ease: 'power1.inOut' }).to(f, { y: 120, duration: 0.25, ease: 'power2.out' }, 0).to(f, { y: 300, scale: 0.55, duration: 0.25, ease: 'power2.in' }, 0.25).to(f, { opacity: 0, duration: 0.1 }).to(boxes[right], { scaleY: 0.86, duration: 0.09, yoyo: true, repeat: 1 }, '<').then();
        s.mood('happy');
        s.say(lines[i]);
      }
      s.confetti(215, 200);
      await s.next('Šta je Byte zapamtio?');
    } },

  { id: 'pattern', zone: 'pattern', title: 'Traženje obrasca',
    info: {
      crew: [['code', 'Python', 'svako voće pretvara u dva broja: dužinu i okruglost.'], ['code', 'scikit-learn', 'gotova Python biblioteka koja sama traži granicu.'], ['person', 'ML inženjer', 'bira koje osobine ima smisla meriti.']],
      terms: [['Osobina', 'feature', 'podatak koji opisuje primer, na primer dužina.'], ['Granica odluke', 'decision boundary', 'linija koja razdvaja jednu grupu od druge.'], ['Klasifikacija', 'classification', 'svrstavanje u grupe: jabuka ili banana.'], ['Predviđanje', 'prediction', 'odgovor modela za primer koji mu pokažeš.']],
    },
    async run(s) {
      s.say('Svako voće postaje tačka na mapi. Klikni na liniju dok ne razdvoji jabuke od banana.');
      await s.go(338, 330, 0.7);
      const map = s.add(`<rect x="-130" y="-124" width="260" height="248" rx="14" fill="#fff" stroke="${INK}" stroke-width="5"/><path d="M-108 98H112M-108 98V-104" stroke="${INK}" stroke-width="4" marker-end=""/>${label('dužina', 117, 15)}<text transform="translate(-114 0) rotate(-90)" text-anchor="middle" font-size="15" font-weight="800" fill="${INK}">okruglost</text>`, 206, 172);
      s.tl().from(map, { scale: 0, duration: 0.5, ease: 'back.out(1.5)' });
      const pts: [number, number, number][] = [[132, 84, 0], [158, 118, 0], [186, 78, 0], [140, 142, 0], [206, 224, 1], [246, 188, 1], [284, 226, 1], [298, 168, 1]];
      const fruit = pts.map(([x, y, k]) => s.add(k ? banana() : apple(), x, y, 0.52));
      s.tl().from(fruit, { y: -60, opacity: 0, duration: 0.6, ease: 'bounce.out', stagger: 0.09, delay: 0.4 });
      await s.wait(1.2);
      const line = s.add(`<g><path d="M-150 0H150" stroke="#e5383b" stroke-width="9" stroke-linecap="round"/><path d="M-150 0H150" stroke="#e5383b" stroke-width="44" opacity="0"/></g>`, 212, 160, 1);
      s.tl().set(line, { rotation: 78 }).from(line, { opacity: 0, duration: 0.3 });
      for (const [i, a] of [[0, 48], [1, 8], [2, -38]] as const) {
        void i;
        await s.tap([{ el: line, label: 'Okreni liniju' }]);
        await s.tl().to(line, { rotation: a, duration: 0.6, ease: 'back.out(1.6)' }).then();
        if (a === 48) s.say('Linija seče obe grupe. Klikni još jednom.');
        if (a === 8) s.say('Skoro! Još malo okretanja.');
      }
      s.mood('wow');
      s.tl().to(line.querySelector('path'), { stroke: '#27a567', duration: 0.3 });
      s.tl().to(fruit, { scale: 0.68, duration: 0.2, yoyo: true, repeat: 1, stagger: 0.04 });
      s.confetti(206, 160);
      s.say('To je naučeno pravilo! Levo gore su jabuke, a desno dole banane.');
      await s.next('Kako Byte sam nađe liniju?');
    } },

  { id: 'valley', zone: 'valley', title: 'Silazak ka manjoj grešci',
    info: {
      crew: [['code', 'PyTorch', 'računa nagib, odnosno na kojoj strani je dole.'], ['code', 'Python', 'ponavlja korake dok se greška ne smiri.'], ['chip', 'GPU', 'isto radi za milijarde parametara odjednom.'], ['person', 'ML inženjer', 'bira veličinu koraka.']],
      terms: [['Greška', 'loss', 'broj koji kaže koliko je model daleko od tačnog.'], ['Gradijent', 'gradient', 'nagib: pokazuje na koju stranu greška raste, pa ideš suprotno.'], ['Stopa učenja', 'learning rate', 'koliko je velik svaki korak.'], ['Epoha', 'epoch', 'jedan prolazak kroz sve primere.']],
    },
    async run(s) {
      s.say('Visina brda je greška. Želimo u dolinu! Izaberi cipele: velike ili male.');
      const hill = (x: number) => 150 + 0.0085 * (x - 215) ** 2 * -1 + 170; // y on the slope, lowest point at 215
      const Y = (x: number) => 330 - (hill(215) - hill(x)) * 1.05;
      const path = Array.from({ length: 61 }, (_, i) => { const x = 65 + i * 5; return `${i ? 'L' : 'M'}${x} ${Y(x).toFixed(1)}`; }).join('');
      const ground = s.add(`<path d="${path}V372H65z" fill="#59c665" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M215 330V300" stroke="${INK}" stroke-width="4"/><path d="M215 300h34l-9 9l9 9h-34z" fill="#e5383b" stroke="${INK}" stroke-width="3"/>`, 0, 0);
      s.tl().from(ground, { y: 300, duration: 0.6, ease: 'back.out(1.1)' });
      const top = Y(88) - 28;
      await s.go(88, top, 0.72, 0.6);
      const shoe = (big: boolean) => { const k = big ? 1.35 : 0.72; return `<g><rect x="-46" y="-33" width="92" height="66" rx="16" fill="#fff" stroke="${INK}" stroke-width="5"/><g transform="translate(0 -6) scale(${k})"><path d="M-22 -14H-4L2 -2Q22 0 22 12H-22z" fill="${big ? '#e5383b' : '#5b7cff'}" stroke="${INK}" stroke-width="3"/></g>${label(big ? 'veliki korak' : 'mali korak', 27, 13)}</g>`; };
      const shoes = [s.add(shoe(true), 168, 74), s.add(shoe(false), 280, 74)];
      pop(s, shoes);
      const pair = [{ el: shoes[0], label: 'Veliki korak' }, { el: shoes[1], label: 'Mali korak' }];
      let x = 88, small = 0, big = 0;
      while (small < 4) {
        const i = await s.tap(pair);
        if (i === 0) {
          big++;
          const from = x;
          x = x < 215 ? 336 : 96;
          s.mood('wow');
          await hop(from, x, 60);
          s.mood('think');
          s.say(big === 1 ? 'Ups, preskočio sam dolinu! Preveliki korak skače levo-desno.' : 'Opet preko! Sa velikim koracima nikad neću stići.');
          small = 0;
        } else {
          small++;
          const from = x;
          x += (215 - x) * [0.45, 0.5, 0.6, 1][small - 1];
          await hop(from, x, 18);
          s.mood('happy');
          s.say(['Mali korak nadole. Greška je manja.', 'Ide dobro, nastavi.', 'Skoro sam u dolini.', 'Stigao sam! Ovde je greška najmanja, pa je učenje gotovo.'][small - 1]);
        }
      }
      async function hop(from: number, to: number, up: number) { await s.go((from + to) / 2, Math.min(Y(from), Y(to)) - 28 - up, 0.72, 0.22); await s.go(to, Y(to) - 28, 0.72, 0.22); }
      s.mood('wow');
      s.confetti(215, 270);
      await s.next('Da vidimo šta zna');
    } },

  { id: 'exam', zone: 'exam', title: 'Ispit sa novim voćem',
    info: {
      crew: [['code', 'Python', 'modelu daje primere koje nikada nije video.'], ['model', 'Model', 'pogađa samo na osnovu naučenog obrasca.'], ['person', 'ML inženjer', 'broji tačne odgovore i odlučuje da li je dovoljno dobro.']],
      terms: [['Test skup', 'test set', 'primeri ostavljeni sa strane samo za proveru.'], ['Tačnost', 'accuracy', 'koliki deo odgovora je tačan.'], ['Generalizacija', 'generalization', 'sposobnost da se naučeno primeni na nove primere.']],
    },
    async run(s) {
      s.say('Sada ja pogađam, a ti ocenjuješ. Klikni na kvačicu ako je tačno, a na iks ako nije.');
      await s.go(98, 224, 0.95);
      const marks = [s.add(check, 176, 334, 1.2), s.add(cross, 268, 334, 1.2)];
      pop(s, marks);
      const board = s.add(`<rect x="-74" y="-19" width="148" height="38" rx="12" fill="${INK}"/><text class="score" y="7" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">tačno: 0</text>`, 272, 50);
      let good = 0;
      const tests: [string, string, boolean][] = [[apple('#ffb347'), 'jabuka', true], [banana('#b7e36a'), 'banana', true], [`<g><path d="M-34 4Q-30 -20 0 -20Q30 -20 34 4Q30 24 0 24Q-30 24 -34 4z" fill="#ffe34a" stroke="${INK}" stroke-width="4"/><path d="M-34 4l-9 1M34 4l9 1" stroke="${INK}" stroke-width="6" stroke-linecap="round"/></g>`, 'banana', false]];
      for (const [i, [art, guess, right]] of tests.entries()) {
        const f = s.add(art, 272, 142, 1.35);
        s.tl().from(f, { x: 560, rotation: 180, duration: 0.6, ease: 'back.out(1.2)' });
        await s.wait(0.6);
        s.mood('think');
        const b = s.add(`<path d="M-52 -8L-74 8L-50 12z" fill="#fff" stroke="${INK}" stroke-width="4"/>${tile(`${guess}?`, '#fff', 21, 122)}`, 236, 236);
        s.tl().from(b, { scale: 0, duration: 0.35, ease: 'back.out(2.4)' });
        await find(s, [{ el: marks[0], label: 'Tačno' }, { el: marks[1], label: 'Netačno' }], right ? 0 : 1, right ? 'Pogledaj bolje, ovog puta sam u pravu!' : 'Ma ne, ovo je limun! Pogrešio sam.');
        if (right) { good++; s.mood('wow'); s.confetti(272, 142); s.say(i ? 'Tačno! Zelenu bananu nikada nisam video, a pogodio sam.' : 'Tačno, iako narandžastu jabuku nisam video ranije.'); } else { s.mood('think'); s.say('Limun mi niko nije pokazao, pa sam pogodio najsličnije. AI ne zna da kaže „ovo nisam učio“, ako ga na to ne naučimo.'); }
        board.querySelector('.score')!.textContent = `tačno: ${good} od ${i + 1}`;
        await s.wait(i === 2 ? 0.8 : 1.5);
        if (i < 2) await s.tl().to([f, b], { scale: 0, duration: 0.25 }).then();
      }
      await s.next('Može li da se uči napamet?');
    } },

  { id: 'parrot', zone: 'parrot', title: 'Učenje napamet',
    info: {
      crew: [['model', 'Model', 'ponekad zapamti primere umesto da nauči obrazac.'], ['code', 'Python', 'crta grešku na poznatim i na novim primerima.'], ['person', 'ML inženjer', 'prekida trening kada se te dve greške raziđu.']],
      terms: [['Preprilagođavanje', 'overfitting', 'model zna stare primere napamet, a na novima greši.'], ['Nedovoljno učenje', 'underfitting', 'model nije naučio ni osnovni obrazac.'], ['Validacioni skup', 'validation set', 'primeri za proveru tokom treninga.'], ['Regularizacija', 'regularization', 'postupci koji model teraju na jednostavnije pravilo.']],
    },
    async run(s) {
      s.say('Dva učenika! Levi pamti slike, a desni traži obrazac. Stiže nova jabuka. Klikni na onog ko će pogoditi.');
      await s.go(215, 344, 0.62);
      const pupil = (c: string, thought: string) => `<g><path d="M-52 -122h104a14 14 0 0 1 14 14v50a14 14 0 0 1-14 14H8L0 -30L-8 -44H-52a14 14 0 0 1-14-14v-50a14 14 0 0 1 14-14z" fill="#fff" stroke="${INK}" stroke-width="4"/>${thought}<rect x="-34" y="-20" width="68" height="60" rx="18" fill="${c}" stroke="${INK}" stroke-width="5"/><rect x="-24" y="-9" width="48" height="30" rx="10" fill="${INK}"/><circle cx="-9" cy="4" r="5" fill="#fff"/><circle cx="9" cy="4" r="5" fill="#fff"/></g>`;
      const small = (art: string, x: number, k = 0.42) => `<g transform="translate(${x} -83) scale(${k})">${art}</g>`;
      const memo = s.add(pupil('#6fd0ff', small(apple(), -42) + small(banana(), 0) + small(apple('#8bd450'), 42)), 128, 236);
      const smart = s.add(pupil('#ffd94a', label('okruglo', -90, 15) + label('= jabuka', -70, 15)), 304, 236);
      pop(s, [memo, smart], 0.2);
      const f = s.add(apple('#c9a2ff'), 215, 52, 0.95);
      s.tl({ delay: 0.5 }).from(f, { y: -120, duration: 0.7, ease: 'bounce.out' });
      const i = await s.tap([{ el: memo, label: 'Učenik koji pamti slike' }, { el: smart, label: 'Učenik koji traži obrazac' }]);
      const reply = async (x: number, t: string, ok: boolean) => { const b = s.add(tile(t, ok ? '#8fe6b4' : '#ffc4bf', 18), x, 298, 0); await s.tl().to(b, { scale: 1, duration: 0.35, ease: 'back.out(2.4)' }).then(); };
      s.say(i === 1 ? 'Dobar izbor! Da vidimo...' : 'Hm, da vidimo...');
      await reply(128, 'nemam tu sliku!', false);
      s.tl().to(memo, { rotation: -8, duration: 0.09, yoyo: true, repeat: 7 });
      await s.wait(0.5);
      await reply(304, 'jabuka!', true);
      s.confetti(304, 200);
      s.mood('wow');
      s.say('Ljubičasta jabuka nije u albumu, pa je levi učenik zapeo. Desni je znao pravilo: okruglo je jabuka.');
      await s.next('Šta je u glavi robota Byte?');
    } },

  { id: 'neurons', zone: 'neurons', title: 'Neuronska mreža',
    info: {
      crew: [['code', 'PyTorch', 'u nekoliko linija opisuje slojeve mreže.'], ['chip', 'GPU', 'računa ceo sloj neurona odjednom.'], ['model', 'Mreža', 'svaki sloj koristi ono što je našao prethodni.']],
      terms: [['Neuron', 'neuron', 'mali račun: pomnoži ulaze, saberi i odluči koliko da „svetli“.'], ['Težina', 'weight', 'jačina veze između dva neurona. To su oni dugmići.'], ['Sloj', 'layer', 'grupa neurona koja radi zajedno.'], ['Duboko učenje', 'deep learning', 'učenje sa mrežama koje imaju mnogo slojeva.']],
    },
    async run(s) {
      s.say('U glavi imam mrežu lampica. Klikni na bananu da je pošalješ kroz mrežu.');
      await s.go(82, 330, 0.68);
      const cols = [3, 4, 4, 2].map((n, c) => Array.from({ length: n }, (_, i): [number, number] => [146 + c * 64, 190 + (i - (n - 1) / 2) * 52]));
      const wires = s.add(cols.slice(1).map((col, c) => `<g class="w${c}">${col.map(([x, y]) => cols[c].map(([a, b]) => `<path d="M${a} ${b}L${x} ${y}" stroke="#59e0ff" stroke-width="2.5" opacity=".28"/>`).join('')).join('')}</g>`).join(''), 0, 0);
      const lamps = cols.map((col) => col.map(([x, y]) => s.add(lamp(false), x, y)));
      s.tl().from(lamps.flat(), { scale: 0, duration: 0.35, ease: 'back.out(2)', stagger: 0.03 });
      const names = ['ivice', 'oblici', 'delovi', 'odgovor'];
      const tags = names.map((n, c) => s.add(label(n, 0, 17, '#fff'), 146 + c * 64, 320));
      s.tl().set(tags, { opacity: 0.25 });
      const f = s.add(banana(), 78, 190, 0.85);
      await s.tap([{ el: f, label: 'Banana' }]);
      s.tl().to(f, { x: 112, scale: 0.3, opacity: 0, duration: 0.5 });
      const says = ['Prvi sloj vidi samo ivice i crtice. Klikni na sledeći sloj da upališ lampice.', 'Drugi od ivica sklapa oblike: krivina, vrh. Dalje!', 'Treći prepoznaje delove voća. Još odgovor!', 'Poslednji sloj kaže: banana!'];
      const lit = [[0, 2], [1, 3], [0, 1, 3], [1]];
      for (let c = 0; c < 4; c++) {
        if (c) {
          const hit = s.add(`<rect x="-28" y="-122" width="56" height="244" rx="24" fill="#fff" opacity=".16"/>`, 146 + c * 64, 190);
          await s.tap([{ el: hit, label: `Upali sloj: ${names[c]}` }]);
          hit.remove();
          await s.tl().to(wires.querySelectorAll(`.w${c - 1} path`), { opacity: 0.95, stroke: '#ffd94a', duration: 0.25, stagger: 0.02 }).to(wires.querySelectorAll(`.w${c - 1} path`), { opacity: 0.35, duration: 0.3 }).then();
        }
        const on = lit[c].map((i) => lamps[c][i]);
        s.tl().to(on.map((l) => l.querySelector('circle')), { fill: ['#ffd94a', '#3fd6b0', '#ff92c6', '#ffd94a'][c], duration: 0.2, stagger: 0.08 }).fromTo(on, { scale: 1.6 }, { scale: 1.12, duration: 0.5, ease: 'elastic.out(1, .5)', stagger: 0.08 }, 0).to(tags[c], { opacity: 1, duration: 0.3 }, 0);
        s.say(says[c]);
        await s.wait(0.5);
      }
      const b = s.add(banana(), 360, 216, 0);
      s.tl().to(b, { scale: 0.7, duration: 0.6, ease: 'elastic.out(1, .5)' });
      s.mood('wow');
      s.confetti(340, 200);
      await s.next('Spoji sve');
    } },

  { id: 'recap', zone: 'recap', title: 'Ceo krug učenja',
    info: {
      crew: [['person', 'Ljudi', 'daju primere i proveravaju rezultat.'], ['code', 'Python', 'povezuje sve korake u jednu petlju.'], ['chip', 'GPU', 'vrti tu petlju milione puta.'], ['model', 'Model', 'posle svakog kruga malo manje greši.']],
      terms: [['Petlja treninga', 'training loop', 'primer, pokušaj, greška, popravka, pa iz početka.'], ['Parametri', 'parameters', 'svi dugmići zajedno. U njima je zapisano sve što je model naučio.'], ['Inferencija', 'inference', 'korišćenje modela kada je učenje završeno.']],
    },
    async run(s) {
      s.say('Ovo je cela tajna učenja. Klikni redom na sve četiri stanice.');
      const at: [number, number][] = [[207, 74], [318, 188], [207, 302], [96, 188]];
      const names = ['primer', 'pokušaj', 'greška', 'popravka'];
      const ring = s.add(`<circle r="113" fill="none" stroke="#fff" stroke-width="12" stroke-dasharray="4 22" stroke-linecap="round"/>`, 207, 188);
      s.tl({ repeat: -1 }).to(ring, { rotation: 360, duration: 16, ease: 'none' });
      const nodes = names.map((n, i) => s.add(tile(n, '#fff', 18.5, 104), ...at[i]));
      pop(s, nodes, 0.15);
      await s.go(215, 190, 0.9);
      const says = ['Primer: pogledam sliku i njenu oznaku.', 'Pokušaj: kažem šta mislim da je.', 'Greška: izmerim koliko sam pogrešio.', 'Popravka: malo okrenem dugmiće. I opet iz početka!'];
      for (let i = 0; i < 4; i++) {
        await s.tap([{ el: nodes[i], label: names[i] }]);
        s.say(says[i]);
        s.tl().to(nodes[i].querySelector('rect'), { fill: ['#ffd94a', '#6fd0ff', '#ff7a6b', '#3fd6b0'][i], duration: 0.2 }).fromTo(nodes[i], { scale: 1.3 }, { scale: 1, duration: 0.5, ease: 'elastic.out(1, .5)' }, 0);
        await s.go(215 + (at[i][0] - 215) * 0.35, 190 + (at[i][1] - 188) * 0.35, 0.9, 0.35);
      }
      s.mood('wow');
      const cap = s.add(`<path d="M-36 0L0 -16L36 0L0 16z" fill="${INK}"/><path d="M30 2V22" stroke="#ffd94a" stroke-width="4"/><circle cx="30" cy="24" r="5" fill="#ffd94a"/>`, 215, 60, 0.9);
      await s.go(215, 190, 1, 0.4);
      s.tl({ repeat: -1, repeatDelay: 0.4 }).to(nodes, { scale: 1.14, duration: 0.18, yoyo: true, repeat: 1, stagger: 0.22 });
      await s.tl().to(cap, { y: 150, duration: 0.6, ease: 'bounce.out' }).then();
      s.confetti(215, 170);
      s.say('Čestitam! Posle miliona ovakvih krugova model zna posao. A odakle mu primeri? To je sledeći sloj.');
      s.finish();
      s.link('Sledeća priča: Podaci', '/stories/data/', true);
    } },
];

export const foundations = { id: 'foundations', title: 'Kako mašina uči?', world: floorOfRooms(rooms, '#5b7cff', '#2c3270'), stations };
