import { INK, check, label, tile } from '../drawings';
import type { Station } from '../engine';
import { each, find, paper, pop, shake } from '../moves';
import { floorOfRooms, type Room } from '../rooms';
import type { Story } from '../stories';
import { bin, feel, person, pot } from './drawings';

const rooms: Room[] = [
  { id: 'split', name: 'Jedan lonac', color: '#ffc542', dark: '#f09a1a', wall: 'dots' },
  { id: 'prepare', name: 'Priprema', color: '#3fd6b0', dark: '#12a583', wall: 'tiles' },
  { id: 'learn', name: 'Učenje', color: '#6fd0ff', dark: '#2f9fe0', wall: 'waves' },
  { id: 'answer', name: 'Odgovor', color: '#ff92c6', dark: '#e25a9d', wall: 'flags' },
  { id: 'repair', name: 'Gde popraviti', color: '#b58cff', dark: '#8455dd', wall: 'stars' },
];
const flows = ['Priprema', 'Učenje', 'Odgovor'];
const colors = ['#8fe6b4', '#6fd0ff', '#ff92c6'];

const stations: Station[] = [
  { id: 'split', zone: 'split', title: 'Jedan lonac za sve',
    info: {
      crew: [['person', 'Arhitekta', 'deli sistem na delove koji ne smetaju jedan drugom.'], ['code', 'Python', 'pokreće svaki tok kao poseban program.'], ['app', 'Aplikacija', 'radi bez prekida, i dok model uči.']],
      terms: [['Sistem dizajn', 'system design', 'odluka iz kojih se delova sistem sastoji i kako su povezani.'], ['Tok', 'pipeline', 'niz koraka koji se izvršava redom i daje jedan rezultat.'], ['Razdvajanje', 'decoupling', 'jedan deo menjaš ili zaustaviš, a ostali rade.']],
    },
    async run(s) {
      s.say('Ovde jedan program radi sve: sprema podatke, uči i odgovara. Klikni na nove podatke i gledaj kupca.');
      await s.go(60, 90, 0.6);
      const big = s.add(pot('#ff9c5b', 'sve u jednom', 190), 205, 150);
      const guest = s.add(person(), 335, 300), data = s.add(tile('novi podaci', '#8fe6b4', 20, 140), 110, 300);
      const talk = s.add(tile('Pitam nešto!', '#fff', 17, 126), 318, 244);
      pop(s, [big, data, guest, talk]);
      await s.tap([{ el: data, label: 'Novi podaci' }]);
      await s.tl().to(data, { x: 205, y: 110, scale: 0.3, duration: 0.6, ease: 'power2.in' }).to(data, { opacity: 0, duration: 0.1 }).then();
      feel(guest, false);
      talk.querySelector('text')!.textContent = 'Čekam...';
      s.mood('think');
      s.say('Dok uči iz novih podataka, kupac ne dobija odgovor. Klikni na lonac i podeli ga!');
      await shake(s, big);
      await s.tap([{ el: big, label: 'Podeli lonac na tri' }]);
      await s.tl().to(big, { scale: 0, duration: 0.3, ease: 'back.in(2)' }).then();
      const small = flows.map((n, i) => s.add(pot(colors[i], n, 98), 70 + i * 116, 180));
      await s.tl().from(small, { x: 205, scale: 0, duration: 0.6, stagger: 0.12, ease: 'back.out(1.7)' }).then();
      feel(guest, true);
      talk.querySelector('text')!.textContent = 'Hvala!';
      s.mood('wow');
      s.confetti(215, 170);
      s.say('Tri odvojena toka. Jedan može da uči dok drugi odgovara.');
      await s.next('Šta radi prvi tok?');
    } },

  { id: 'prepare', zone: 'prepare', title: 'Tok 1: priprema podataka',
    info: {
      crew: [['code', 'Python', 'čita izvore, briše duplikate i sređuje podatke.'], ['app', 'Ostava', 'čuva sređene podatke, spremne za korišćenje.'], ['person', 'Inženjer podataka', 'određuje šta ulazi, a šta ne sme.']],
      terms: [['Ostava podataka', 'feature store', 'mesto odakle i učenje i odgovori uzimaju iste sređene podatke.'], ['Vektorska baza', 'vector database', 'ostava u kojoj se traži po značenju.'], ['Lični podaci', 'personal data', 'podaci o osobi koji se uklanjaju pre korišćenja.']],
    },
    async run(s) {
      s.say('Ne ide sve u ostavu. Klikni na svaki podatak i vidi gde će završiti.');
      await s.go(215, 236, 0.62);
      const store = s.add(bin('#ffd94a', 'Ostava', 150, 74), 112, 318), trash = s.add(bin('#aab3c8', 'Otpad', 120, 74), 312, 318);
      const items: [string, boolean, string][] = [
        ['cenovnik', true, 'Cenovnik je tačan i koristan. U ostavu!'], ['prazan fajl', false, 'Ovde nema ničega.'],
        ['broj kartice', false, 'Tuđ broj kartice ne sme u sistem.'], ['pravila povraćaja', true, 'O ovome kupci stalno pitaju.'],
        ['cenovnik (kopija)', false, 'To već imamo. Kopija samo pravi zabunu.'], ['česta pitanja', true, 'Odlično, pravi primeri.'],
      ];
      const els = items.map(([n], i) => s.add(tile(n, '#fff', 18, 166), i % 2 ? 288 : 112, 40 + Math.floor(i / 2) * 54));
      pop(s, [store, trash, ...els], 0.06);
      const count = [0, 0];
      await each(s, els.map((el, i) => ({ el, label: items[i][0] })), async (i) => {
        const [, good, why] = items[i], k = good ? 0 : 1;
        s.mood(good ? 'happy' : 'think');
        s.say(why);
        els[i].querySelector('rect')!.setAttribute('fill', good ? '#8fe6b4' : '#ffb3a8');
        await s.tl().to(els[i], { x: 215, y: 200, scale: 0.8, duration: 0.35, ease: 'power2.in' }).to(els[i], { x: good ? 112 : 312, y: 282 - count[k] * 9, scale: 0.6, duration: 0.4, ease: 'back.out(1.3)' }).then();
        count[k]++;
      });
      s.mood('wow');
      s.confetti(112, 290);
      s.say('Ostava je puna. Iz nje uzimaju i učenje i odgovori, pa oba vide isto.');
      await s.next('Šta radi drugi tok?');
    } },

  { id: 'learn', zone: 'learn', title: 'Tok 2: učenje modela',
    info: {
      crew: [['chip', 'GPU', 'uči novu verziju, satima ili danima.'], ['code', 'Python', 'meri svaku verziju na istim pitanjima.'], ['person', 'Inženjer', 'bira verziju koja ide kupcima.']],
      terms: [['Registar modela', 'model registry', 'polica na kojoj stoje sve verzije modela i njihovi rezultati.'], ['Dodatno učenje', 'fine-tuning', 'gotov model uči na tvojim primerima.'], ['Verzija', 'version', 'broj po kome uvek možeš da se vratiš na raniji model.']],
    },
    async run(s) {
      s.say('Ovaj tok uzima podatke iz ostave i pravi nove verzije modela. Klikni na ostavu.');
      await s.go(215, 130, 0.72);
      const store = s.add(bin('#ffd94a', 'Ostava', 130, 70), 88, 66), shelf = s.add(`<g><path d="M-180 52H180" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>${label('registar modela', 82, 18)}</g>`, 212, 250);
      pop(s, [store, shelf]);
      await s.tap([{ el: store, label: 'Ostava' }]);
      const score = [72, 91, 84];
      const cards: SVGGElement[] = [];
      s.mood('think');
      for (let i = 0; i < 3; i++) {
        const grain = s.add(`<circle r="11" fill="#8fe6b4" stroke="${INK}" stroke-width="4"/>`, 88, 60);
        await s.tl().to(grain, { x: 215, y: 120, duration: 0.45, ease: 'power1.in' }).to(grain, { scale: 0, duration: 0.1 }).to(s.robot, { rotation: 360, duration: 0.45, ease: 'power1.inOut' }).set(s.robot, { rotation: 0 }).then();
        const c = s.add(`<g><rect x="-48" y="-40" width="96" height="80" rx="12" fill="#fff" stroke="${INK}" stroke-width="5"/>${label(`v${i + 1}`, -10, 24)}${label(`${score[i]}% tačno`, 20, 16)}</g>`, 92 + i * 120, 254);
        cards.push(c);
        pop(s, c);
        await s.wait(0.25);
      }
      s.mood('happy');
      s.say('Tri verzije, svaka proverena na istim pitanjima. Koju šalješ kupcima?');
      await find(s, cards.map((el, i) => ({ el, label: `Verzija ${i + 1}, ${score[i]}% tačno` })), 1, (i) => (i === 2 ? 'Najnovija nije uvek najbolja. Pogledaj rezultat.' : 'Ova greši najviše. Ima i boljih.'));
      s.tl().to(cards[1].querySelector('rect'), { fill: '#8fe6b4', duration: 0.2 }).to(cards[1], { y: 236, scale: 1.12, duration: 0.5, ease: 'back.out(2)' }, 0);
      s.mood('wow');
      s.confetti(212, 230);
      s.say('Druga verzija ide kupcima. Ostale čekaju na polici, za svaki slučaj.');
      await s.next('Šta radi treći tok?');
    } },

  { id: 'answer', zone: 'answer', title: 'Tok 3: odgovor kupcu',
    info: {
      crew: [['app', 'Aplikacija', 'prima pitanje i vraća odgovor.'], ['code', 'Python', 'uzima podatke iz ostave i šalje ih modelu.'], ['model', 'Model v2', 'piše odgovor na osnovu podataka.']],
      terms: [['Zaključivanje', 'inference', 'naučeni model daje odgovor na novo pitanje.'], ['Kašnjenje', 'latency', 'koliko kupac čeka. Ovde je brzina najvažnija.'], ['API', 'application programming interface', 'vrata kroz koja aplikacija šalje pitanje i dobija odgovor.']],
    },
    async run(s) {
      s.say('Kupac pita. Šta Byte mora da uzme pre odgovora? Klikni na oba dela.');
      await s.go(215, 190, 0.8);
      const guest = s.add(person(), 60, 318), ask = s.add(paper('Koliko košta dostava?', 148, 62, '#fff', 14, 18), 158, 314);
      const store = s.add(`<g>${bin('#ffd94a', 'Ostava', 136, 66)}</g>`, 90, 66), shelf = s.add(`<g><path d="M-64 30H64" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><rect x="-38" y="-36" width="76" height="62" rx="10" fill="#8fe6b4" stroke="${INK}" stroke-width="5"/>${label('model v2', 2, 17)}</g>`, 326, 66);
      pop(s, [guest, ask, store, shelf]);
      await each(s, [{ el: store, label: 'Ostava' }, { el: shelf, label: 'Model v2' }], async (i, n) => {
        const piece = s.add(i ? tile('v2', '#8fe6b4', 19, 54) : tile('dostava: 350 din', '#fff', 16, 140), i ? 326 : 90, 66);
        await s.tl().to(piece, { x: i ? 276 : 132, y: 236, duration: 0.7, ease: 'back.out(1.1)' }).then();
        s.say(i ? `Model zna da piše${n < 2 ? ', ali ne zna našu cenu.' : '. Sada ima i cenu i jezik!'}` : `Podatak o ceni je tu${n < 2 ? ', ali neko mora da napiše odgovor.' : '. Sada ima i cenu i jezik!'}`);
        await s.wait(0.6);
      });
      await s.wait(0.5);
      const reply = s.add(paper('Dostava je 350 din.', 150, 62, '#ffd94a', 13, 18), 215, 236, 0);
      await s.tl().to(reply, { scale: 1, duration: 0.3, ease: 'back.out(2)' }).to(reply, { x: 318, y: 314, duration: 0.6, ease: 'power2.inOut' }).then();
      s.mood('wow');
      s.confetti(215, 290);
      s.say('Gotovo za tren. Ovaj tok ne uči ništa, samo koristi ono što su druga dva spremila.');
      await s.next('A kada nešto treba promeniti?');
    } },

  { id: 'repair', zone: 'repair', title: 'Menjaj deo, a ne sve',
    info: {
      crew: [['person', 'Arhitekta', 'nalazi koji tok treba menjati.'], ['code', 'Python', 'pokreće samo taj tok ponovo.'], ['app', 'Nadzor', 'javlja u kom toku je problem.']],
      terms: [['Skaliranje', 'scaling', 'dodaješ još računara samo toku kome su potrebni.'], ['Zakazano pokretanje', 'scheduling', 'tok kreće sam, na primer svake noći.'], ['Ugovor između delova', 'interface', 'dogovor šta jedan tok predaje drugom.']],
    },
    async run(s) {
      s.say('Tri problema, tri toka. Koji tok popravljaš?');
      await s.go(60, 200, 0.62);
      const els = flows.map((n, i) => s.add(pot(colors[i], n, 98), 70 + i * 116, 300));
      pop(s, els);
      const jobs: [string, number, string, string][] = [
        ['Stigao je nov cenovnik.', 0, 'Tako je! Nova cena ide u ostavu, a model ostaje isti.', 'Promenio se podatak, a ne način pisanja.'],
        ['Došlo je deset puta više kupaca.', 2, 'Da! Dodaš još računara samo ovde. Ostala dva toka miruju.', 'Gužva je na mestu gde kupci čekaju odgovor.'],
        ['Odgovori treba da zvuče kao naša firma.', 1, 'Tačno! Model uči naš stil iz primera i dobija novu verziju.', 'Menja se način pisanja. Ko uči model?'],
      ];
      for (const [text, right, yes, hint] of jobs) {
        const job = s.add(paper(text, 236, 92, '#fff', 19, 21), 238, 116, 0);
        await s.tl().to(job, { scale: 1, duration: 0.45, ease: 'back.out(1.8)' }).then();
        await find(s, els.map((el, i) => ({ el, label: flows[i] })), right, hint);
        s.say(yes);
        s.mood('wow');
        const ok = s.add(check, 70 + right * 116, 232, 0);
        await s.tl().to(job, { x: 70 + right * 116, y: 290, scale: 0.2, opacity: 0, duration: 0.5, ease: 'power2.in' }).to(ok, { scale: 1, duration: 0.3, ease: 'back.out(3)' }).then();
        s.tl().to(els[right], { scale: 1.12, duration: 0.15, yoyo: true, repeat: 3 });
        await s.wait(1.4);
        s.tl().to(ok, { scale: 0, duration: 0.2 });
        s.mood('happy');
      }
      s.confetti(215, 170);
      s.say('Eto zašto delimo sistem: menjaš samo ono što treba, a ostalo radi.');
      await s.wait(0.6);
      s.finish();
      s.link('Dalje: motor i automobil', '/system-design/harness/', true);
    } },
];
export const pipelines: Story = { id: 'pipelines', title: 'Tri toka jednog sistema', world: floorOfRooms(rooms, '#ffd94a', '#3fd6b0'), stations };
