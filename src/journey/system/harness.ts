import { INK, cross, label, tile } from '../drawings';
import type { Station } from '../engine';
import { chain, each, find, paper, pop, shake } from '../moves';
import { floorOfRooms, type Room } from '../rooms';
import type { Story } from '../stories';
import { bin, book, engine, feel, person, plug } from './drawings';

const rooms: Room[] = [
  { id: 'car', name: 'Motor i automobil', color: '#6fd0ff', dark: '#2f9fe0', wall: 'waves' },
  { id: 'state', name: 'Dnevnik', color: '#ffc542', dark: '#f09a1a', wall: 'stripes' },
  { id: 'guard', name: 'Čuvar', color: '#ff7a6b', dark: '#dd4a45', wall: 'tiles' },
  { id: 'skills', name: 'Veštine', color: '#3fd6b0', dark: '#12a583', wall: 'dots' },
  { id: 'spare', name: 'Rezerva', color: '#b58cff', dark: '#8455dd', wall: 'flags' },
  { id: 'drive', name: 'Probna vožnja', color: '#5b7cff', dark: '#3450d6', wall: 'stars' },
];
const cs = ['#ffd94a', '#6fd0ff', '#8fe6b4', '#ff92c6', '#ffb27a'];

const stations: Station[] = [
  { id: 'car', zone: 'car', title: 'Motor nije automobil',
    info: {
      crew: [['model', 'Model', 'je motor: smišlja šta dalje.'], ['code', 'Python', 'je ostatak automobila: pokreće alate, pamti i koči.'], ['person', 'Inženjer', 'pravi automobil oko motora, a motor najčešće kupuje.']],
      terms: [['Harness', 'agent harness', 'program oko modela: alati, pamćenje, dozvole i nadzor.'], ['Alat', 'tool', 'nešto što model sme da pokrene, na primer pretraga.'], ['Uputstvo', 'system prompt', 'stalna pravila koja model dobija na početku.'], ['Dozvola', 'permission', 'šta sistem sme sam, a šta ne.']],
    },
    async run(s) {
      s.say('Model je moćan motor. Klikni da ga upališ!');
      await s.go(58, 74, 0.6);
      const motor = s.add(engine('#ffd94a', 'model'), 215, 166);
      pop(s, motor);
      await s.tap([{ el: motor, label: 'Upali motor' }]);
      s.mood('think');
      await s.tl().to(motor, { x: '+=6', duration: 0.05, yoyo: true, repeat: 19 }).then();
      s.say('Bruji, a ne mrda s mesta. Dodaj mu ostatak automobila, deo po deo.');
      s.mood('happy');
      const car = s.add(`<g><path d="M-128 34V-4Q-128 -22 -108 -24L-70 -28L-40 -72H42L76 -28H112Q130 -26 130 -6V34z" fill="#fff" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M-30 -62H-2V-30H-52zM8 -62H36L58 -30H8z" fill="#bfe9ff" stroke="${INK}" stroke-width="4"/></g>`, 215, 180, 0);
      motor.parentNode!.append(motor);
      await s.tl().to(car, { scale: 1, duration: 0.5, ease: 'back.out(1.5)' }).to(motor, { x: 306, y: 176, scale: 0.46, duration: 0.5, ease: 'back.out(1.5)' }, 0.1).then();
      const wheel = `<circle r="25" fill="${INK}"/><circle r="10" fill="#fff"/>`;
      const parts: [string, string, [string, number, number][]][] = [
        ['Alati', 'Alati su točkovi: bez njih model samo priča, a ništa ne uradi.', [[wheel, 142, 216], [wheel, 290, 216]]],
        ['Uputstvo', 'Uputstvo je volan: kaže kuda se ide.', [[`<circle r="15" fill="none" stroke="${INK}" stroke-width="6"/><path d="M-13 0H13M0 0V13" stroke="${INK}" stroke-width="5"/>`, 236, 150]]],
        ['Pamćenje', 'Pamćenje je prtljažnik: u njemu čuva šta je već uradio.', [[`<rect x="-22" y="-16" width="44" height="32" rx="6" fill="#8fe6b4" stroke="${INK}" stroke-width="5"/><path d="M-9 -16V-24H9V-16" fill="none" stroke="${INK}" stroke-width="5"/>`, 118, 138]]],
        ['Dozvole', 'Dozvole su kočnice: zaustave ga pre štete.', [[`<circle r="13" fill="#e5383b" stroke="#fff" stroke-width="4"/>`, 142, 216], [`<circle r="13" fill="#e5383b" stroke="#fff" stroke-width="4"/>`, 290, 216]]],
        ['Nadzor', 'Nadzor je tabla sa meračima: vidiš brzinu, trošak i kvar.', [[`<path d="M-24 10A24 24 0 0 1 24 10z" fill="#ffd94a" stroke="${INK}" stroke-width="5"/><path d="M0 8L12 -7" stroke="#e5383b" stroke-width="5" stroke-linecap="round"/>`, 215, 92]]],
      ];
      const tiles = parts.map(([n], i) => s.add(tile(n, cs[i], 19, 116), [88, 215, 342, 150, 280][i], i < 3 ? 290 : 338));
      pop(s, tiles, 0.07);
      const built: SVGGElement[] = [car, motor];
      await each(s, tiles.map((el, i) => ({ el, label: parts[i][0] })), async (i) => {
        s.say(parts[i][1]);
        const [x, y] = [parts[i][2][0][1], parts[i][2][0][2]];
        const fresh = parts[i][2].map(([d, px, py]) => s.add(d, px, py, 0));
        built.push(...fresh);
        await s.tl().to(tiles[i], { x, y, scale: 0.2, opacity: 0, duration: 0.4, ease: 'power2.in' }).to(fresh, { scale: 1, duration: 0.5, ease: 'back.out(2.2)' }).then();
      });
      s.say('Sve je na svom mestu. Klikni na automobil!');
      await s.tap([{ el: car, label: 'Kreni' }]);
      s.mood('wow');
      await s.tl().to(built, { x: '+=430', duration: 0.9, ease: 'power2.in' }).set(built, { x: '-=900' }).to(built, { x: '+=470', duration: 1, ease: 'power2.out' }).then();
      s.confetti(215, 160);
      s.say('Vozi! Motor možeš da zameniš, a automobil oko njega praviš ti.');
      await s.next('Šta ako usput nestane struje?');
    } },

  { id: 'state', zone: 'state', title: 'Nastavi gde si stao',
    info: {
      crew: [['code', 'Python', 'posle svakog koraka upisuje dokle je stigao.'], ['app', 'Baza', 'čuva dnevnik i kada se program ugasi.'], ['model', 'Model', 'pročita dnevnik i nastavi sledeći korak.']],
      terms: [['Stanje', 'state', 'dokle je posao stigao i šta je do sada saznato.'], ['Tačka povratka', 'checkpoint', 'sačuvano stanje od koga može da se nastavi.'], ['Dugotrajan posao', 'long-running task', 'posao od više sati, koji sigurno doživi neki prekid.']],
    },
    async run(s) {
      const X = (i: number) => 46 + i * 75;
      s.say('Byte ima posao od pet koraka. Klikni na prvi krug da krene.');
      const dots = Array.from({ length: 5 }, (_, i) => s.add(`<g><circle r="25" fill="#fff" stroke="${INK}" stroke-width="5"/>${label(String(i + 1), 8, 24)}</g>`, X(i), 200));
      const line = s.add(`<path d="M${X(0)} 200H${X(4)}" stroke="${INK}" stroke-width="7" stroke-dasharray="4 12" stroke-linecap="round"/>`, 0, 0);
      line.parentNode!.prepend(line);
      pop(s, dots);
      await s.go(X(0), 122, 0.62);
      const walk = async (from: number, to: number, saved?: SVGGElement) => {
        for (let i = from; i <= to; i++) {
          await s.go(X(i), 122, 0.62, 0.4);
          s.tl().to(dots[i].querySelector('circle'), { fill: '#8fe6b4', duration: 0.2 }).fromTo(dots[i], { scale: 1.25 }, { scale: 1, duration: 0.3 }, 0);
          if (saved) { const t = s.add(`<path d="M-7 0L-2 6L8 -6" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`, 268 + i * 26, 318, 0); s.tl().to(t, { scale: 1, duration: 0.3, ease: 'back.out(3)' }); }
          await s.wait(0.15);
        }
      };
      const dark = async () => {
        const night = s.add(`<rect x="-900" y="-400" width="1800" height="772" fill="${INK}"/>`, 215, 200);
        night.style.opacity = '0';
        await s.tl().to(night, { opacity: 0.9, duration: 0.12 }).to(night, { opacity: 0.3, duration: 0.08 }).to(night, { opacity: 0.92, duration: 0.1 }).to(night, { opacity: 0.92, duration: 0.7 }).to(night, { opacity: 0, duration: 0.3 }).then();
        night.remove();
      };
      await s.tap([{ el: dots[0], label: 'Kreni' }]);
      await walk(0, 2);
      const power = s.add(plug, 90, 310);
      pop(s, power);
      s.say('Stigao je do trojke. A sada mu ugasi struju!');
      await s.tap([{ el: power, label: 'Ugasi struju' }]);
      await dark();
      s.tl().to(dots.map((d) => d.querySelector('circle')), { fill: '#fff', duration: 0.1 });
      await s.go(X(0), 122, 0.62, 0.5);
      s.mood('think');
      const diary = s.add(book, 214, 312);
      pop(s, diary);
      s.say('Sve je zaboravio i vraća se na početak. Daj mu dnevnik!');
      await s.tap([{ el: diary, label: 'Dnevnik' }]);
      s.mood('happy');
      s.add(`<rect x="-2" y="-22" width="140" height="44" rx="10" fill="#fff" stroke="${INK}" stroke-width="4"/>`, 250, 318);
      s.say('Sada posle svakog koraka upiše da je gotov.');
      await walk(0, 2, diary);
      s.say('Opet je na trojci. Ugasi struju još jednom!');
      await s.tap([{ el: power, label: 'Ugasi struju' }]);
      await dark();
      s.say('Pročitao je dnevnik i nastavlja od četvorke!');
      s.mood('wow');
      await walk(3, 4, diary);
      s.confetti(X(4), 170);
      await s.next('Kako ga zaustavljamo na vreme?');
    } },

  { id: 'guard', zone: 'guard', title: 'Čuvar koji ne zaboravlja',
    info: {
      crew: [['model', 'Model', 'predlaže radnju, ali ume da zaboravi pravilo.'], ['code', 'Python', 'pokreće čuvara pre svake radnje, bez izuzetka.'], ['person', 'Čovek', 'odobrava ono što ne može da se vrati.']],
      terms: [['Automatska provera', 'hook', 'program koji se sam pokrene pre ili posle svake radnje.'], ['Zaštitna ograda', 'guardrail', 'granica koju sistem ne može da pređe.'], ['Odobrenje', 'approval', 'radnja čeka dok čovek ne potvrdi.']],
    },
    async run(s) {
      s.say('U uputstvu piše: „Pitaj pre brisanja.“ Klikni na radnju i vidi da li će pitati.');
      await s.go(60, 150, 0.66);
      s.add(tile('Pitaj pre brisanja!', '#fff', 18, 190), 215, 40);
      const base = s.add(bin('#8fe6b4', 'baza kupaca', 130, 84), 308, 170);
      const first = s.add(tile('obriši bazu', '#ffb3a8', 20, 136), 180, 300);
      pop(s, [base, first]);
      await s.tap([{ el: first, label: 'Obriši bazu' }]);
      await s.tl().to(first, { x: 322, y: 170, duration: 0.5, ease: 'power2.in' }).to([first, base], { scale: 0, rotation: 90, duration: 0.35 }).then();
      const bad = s.add(cross, 322, 170, 0);
      s.tl().to(bad, { scale: 1.5, duration: 0.4, ease: 'back.out(2)' });
      s.mood('think');
      s.say('Zaboravio je da pita! Uputstvo je samo molba. Klikni na čuvara, pa kreni ponovo.');
      const guard = s.add(`<g><path d="M-26 -38H26V0Q26 30 0 42Q-26 30 -26 0z" fill="#5b7cff" stroke="${INK}" stroke-width="5"/>${label('čuvar', 4, 16, '#fff')}</g>`, 180, 300, 0);
      await s.tl().to(guard, { scale: 1.1, duration: 0.5, ease: 'back.out(2)' }).then();
      await s.tap([{ el: guard, label: 'Čuvar' }]);
      s.mood('happy');
      await s.tl().to(guard, { x: 205, y: 160, duration: 0.5, ease: 'back.out(1.4)' }).to(bad, { scale: 0, duration: 0.2 }, 0).fromTo(base, { scale: 0, rotation: 0 }, { scale: 1, duration: 0.4, ease: 'back.out(2)' }).then();
      const acts: [string, boolean, string][] = [['pročitaj cenu', true, 'Čitanje je bezbedno. Prolazi!'], ['pošalji mejl', true, 'Prolazi, a čuvar je zapisao kome i kada.'], ['obriši bazu', false, 'Stop! Ovo ne može da se vrati, pa čeka čoveka.']];
      const els = acts.map(([n], i) => s.add(tile(n, '#fff', 17, 126), 84 + i * 131, 310));
      pop(s, els);
      s.say('Čuvar proverava svaku radnju, uvek. Probaj sve tri.');
      await each(s, els.map((el, i) => ({ el, label: acts[i][0] })), async (i) => {
        await s.tl().to(els[i], { x: 120, y: 226, duration: 0.45 }).to(guard, { scale: 1.3, duration: 0.15, yoyo: true, repeat: 1 }).then();
        s.say(acts[i][2]);
        if (acts[i][1]) await s.tl().to(els[i], { x: 322, y: 160, scale: 0.4, opacity: 0, duration: 0.5, ease: 'power2.in' }).then();
        else {
          const man = s.add(person(), 322, 262, 0);
          els[i].querySelector('rect')!.setAttribute('fill', '#ffb3a8');
          await shake(s, els[i]);
          await s.tl().to(els[i], { x: 222, y: 262, duration: 0.5, ease: 'back.out(1.5)' }).to(man, { scale: 1, duration: 0.4, ease: 'back.out(2)' }, 0.1).then();
        }
        await s.wait(0.5);
      });
      s.mood('wow');
      s.confetti(205, 150);
      s.say('Pravilo koje je važno ne ostavljaš modelu. Stavljaš ga u program.');
      await s.next('Kako nauči poseban posao?');
    } },

  { id: 'skills', zone: 'skills', title: 'Kartica za svaki posao',
    info: {
      crew: [['person', 'Stručnjak', 'jednom napiše kako se posao radi.'], ['code', 'Program', 'pokazuje modelu samo nazive kartica.'], ['model', 'Model', 'otvara karticu koja mu treba i radi po njoj.']],
      terms: [['Veština', 'skill', 'fascikla sa uputstvom za jednu vrstu posla.'], ['Učitavanje po potrebi', 'progressive disclosure', 'model prvo vidi naslov, a ceo tekst tek kada mu treba.'], ['Kontekstni prozor', 'context window', 'koliko teksta model vidi odjednom. Zato ne nosi sve kartice.']],
    },
    async run(s) {
      const names = ['Račun', 'Prevod', 'Put', 'Tabela', 'Pozivnica', 'Izveštaj'];
      s.say('Byte ne može sve da drži u glavi. Zato ima kartice. Koja mu sada treba?');
      await s.go(64, 308, 0.72);
      const spot = (i: number): [number, number] => [76 + (i % 3) * 118, 48 + Math.floor(i / 3) * 74];
      const cards = names.map((n, i) => s.add(`<g><rect x="-54" y="-29" width="108" height="58" rx="10" fill="${[...cs, '#fff'][i]}" stroke="${INK}" stroke-width="5"/>${label(n, 7, 19)}</g>`, ...spot(i)));
      pop(s, cards, 0.06);
      const jobs: [string, number, string, string, string][] = [
        ['Naplati gostu večeru.', 0, 'stavke, zbir, porez', 'Otvorio je samo karticu „Račun“ i zna sve korake.', 'Ta kartica ne govori o naplati.'],
        ['Jelovnik treba i na engleskom.', 1, 'imena jela ostaju ista', 'Kartica „Prevod“ je na stolu, a „Račun“ se vratio na policu.', 'Treba mu drugi jezik, a ne to.'],
        ['Pozovi goste na otvaranje.', 4, 'ko, gde, kada', 'Tako je. Jedan posao, jedna kartica!', 'Traži karticu za pozivanje ljudi.'],
      ];
      for (const [job, right, steps, yes, no] of jobs) {
        const want = s.add(paper(job, 190, 62, '#fff', 17, 18), 240, 204, 0);
        await s.tl().to(want, { scale: 1, duration: 0.4, ease: 'back.out(1.8)' }).then();
        await find(s, cards.map((el, i) => ({ el, label: names[i] })), right, no);
        s.say(yes);
        s.mood('wow');
        cards[right].parentNode!.append(cards[right]);
        const open = s.add(paper(steps, 176, 44, '#ffd94a', 24, 16), 240, 334, 0);
        await s.tl().to(cards[right], { x: 240, y: 282, duration: 0.5, ease: 'back.out(1.4)' }).to(open, { scale: 1, duration: 0.3, ease: 'back.out(2)' }).then();
        await s.wait(1.5);
        const [x, y] = spot(right);
        await s.tl().to([open, want], { scale: 0, duration: 0.2 }).to(cards[right], { x, y, duration: 0.4 }, 0).then();
        s.mood('happy');
      }
      s.confetti(215, 180);
      s.say('Zna mnogo poslova, a na stolu je uvek samo jedna kartica.');
      await s.next('A ako motor otkaže?');
    } },

  { id: 'spare', zone: 'spare', title: 'Rezervni motor',
    info: {
      crew: [['code', 'Python', 'primeti da model ne odgovara i prebaci pitanje.'], ['model', 'Drugi model', 'preuzima posao, možda malo slabije, ali odmah.'], ['person', 'Dežurni', 'dobija poruku i prati kada se prvi vratio.']],
      terms: [['Rezervni model', 'fallback model', 'preuzima kada glavni ne radi.'], ['Zajednički priključak', 'provider abstraction', 'program isto razgovara sa svakim modelom, pa se lako menja.'], ['Ponovni pokušaj', 'retry', 'još jedan pokušaj pre prelaska na rezervu.'], ['Osigurač', 'circuit breaker', 'posle više grešaka program neko vreme ne zove pokvaren deo.']],
    },
    async run(s) {
      s.say('Glavni model radi kod drugog dobavljača. Klikni na njega i vidi šta biva kada stane.');
      await s.go(215, 196, 0.66);
      const main = s.add(engine('#ffd94a', 'glavni'), 104, 84), other = s.add(engine('#d5d9e4', 'rezerva'), 326, 84);
      const guests = [0, 1, 2].map((i) => s.add(person(['#ffd2a8', '#c98d5e', '#f3b98a'][i]), 110 + i * 105, 316));
      const wire = (x: number) => `<path class="flow" d="M${x} 126Q${x} 170 215 176" stroke="#fff" stroke-width="7" fill="none" stroke-dasharray="2 16" stroke-linecap="round"/>`;
      const w1 = s.add(`<g>${wire(104)}</g>`, 0, 0), w2 = s.add(`<g>${wire(326)}</g>`, 0, 0);
      s.tl().set(w2, { opacity: 0 }).to([w1.querySelector('path'), w2.querySelector('path')], { strokeDashoffset: -18, duration: 0.5, repeat: 1e4, ease: 'none' });
      pop(s, [main, other, ...guests]);
      await s.tap([{ el: main, label: 'Glavni model' }]);
      const smoke = [0, 1, 2].map((i) => s.add(`<circle r="${12 + i * 4}" fill="#8b93a7" opacity=".85"/>`, 90 + i * 16, 44 - i * 4, 0));
      await s.tl().to(main, { rotation: 8, duration: 0.06, yoyo: true, repeat: 9 }).to(main, { rotation: 0, duration: 0.05 }).to(smoke, { scale: 1, y: '-=14', duration: 0.5, stagger: 0.1 }).to(w1, { opacity: 0, duration: 0.2 }, '<').then();
      main.querySelector('path')!.setAttribute('fill', '#aab0c2');
      guests.forEach((g) => feel(g, false));
      s.mood('think');
      s.say('Stao je, a troje ljudi čeka. Uključi rezervu!');
      await s.tap([{ el: other, label: 'Uključi rezervu' }]);
      other.querySelector('path')!.setAttribute('fill', '#8fe6b4');
      await s.tl().to(w2, { opacity: 1, duration: 0.2 }).fromTo(other, { scale: 1.2 }, { scale: 1, duration: 0.4, ease: 'back.out(2)' }, 0).then();
      for (let i = 0; i < 3; i++) {
        const t = s.add(`<circle r="11" fill="#ffd94a" stroke="${INK}" stroke-width="4"/>`, 215, 220);
        await s.tl().to(t, { x: 110 + i * 105, y: 292, duration: 0.4, ease: 'power1.in' }).to(t, { scale: 0, duration: 0.1 }).then();
        feel(guests[i], true);
      }
      s.mood('wow');
      s.confetti(215, 200);
      s.say('Niko nije ni primetio. U pravom sistemu se rezerva uključi sama, za manje od sekunde.');
      await s.next('Spremni za probnu vožnju?');
    } },

  { id: 'drive', zone: 'drive', title: 'Probna vožnja',
    info: {
      crew: [['code', 'Python', 'vodi pitanje kroz sve delove.'], ['model', 'Model', 'u sredini, okružen delovima koji ga čuvaju.'], ['person', 'Inženjer', 'bira koji su delovi stvarno potrebni.']],
      terms: [['Orkestrator', 'orchestrator', 'program koji odlučuje šta se kada pokreće.'], ['Trag', 'trace', 'zapis celog puta jednog pitanja.'], ['Pouzdanost', 'reliability', 'sistem radi i kada neki deo zakaže.']],
    },
    async run(s) {
      s.say('Jedno pitanje prolazi kroz ceo automobil. Klikni delove pravim redom, od pitanja do nadzora.');
      await s.go(54, 210, 0.6);
      await chain(s, ['Pitanje', 'Čuvar', 'Pamćenje', 'Model', 'Alat', 'Nadzor'], cs, [
        'Kupac pita: „Gde je moj paket?“', 'Čuvar proverava ko pita i šta sme da vidi.', 'Iz pamćenja stiže broj porudžbine.', 'Model odlučuje: treba proveriti praćenje.', 'Alat pita kurira i vraća odgovor.', 'Nadzor beleži vreme, cenu i ishod. Stigli smo!',
      ], [[130, 40], [300, 92], [150, 148], [300, 204], [150, 260], [300, 316]]);
      s.say('To je ceo sistem oko jednog modela. Sada još da izabereš koliko ti stvarno treba.');
      s.finish();
      s.link('Dalje: koji agent ti treba?', '/system-design/agents/', true);
    } },
];
export const harness: Story = { id: 'harness', title: 'Motor i automobil', world: floorOfRooms(rooms, '#3fd6b0', '#ff92c6'), stations };
