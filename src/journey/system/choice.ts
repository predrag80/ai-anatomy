import { INK, check, label, tile } from '../drawings';
import type { Station } from '../engine';
import { each, find, lines, paper, pop, shake } from '../moves';
import { floorOfRooms, type Room } from '../rooms';
import type { Story } from '../stories';
import { icons } from './drawings';

const rooms: Room[] = [
  { id: 'ladder', name: 'Stepenice', color: '#3fd6b0', dark: '#12a583', wall: 'dots' },
  { id: 'lowest', name: 'Najniža koja radi', color: '#ffc542', dark: '#f09a1a', wall: 'stripes' },
  { id: 'asks', name: 'Četiri pitanja', color: '#ff92c6', dark: '#e25a9d', wall: 'tiles' },
  { id: 'gallery', name: 'Galerija', color: '#6fd0ff', dark: '#2f9fe0', wall: 'waves' },
  { id: 'yours', name: 'Tvoj sistem', color: '#b58cff', dark: '#8455dd', wall: 'flags' },
];
const steps = ['Ručno', 'Pravila', 'Alati', 'Plan', 'Učenje'];
const cs = ['#fff', '#ffd94a', '#6fd0ff', '#ff92c6', '#ffb27a'];
const coin = `<g><circle r="13" fill="#ffd94a" stroke="${INK}" stroke-width="4"/><path d="M0 -6V6" stroke="${INK}" stroke-width="4" stroke-linecap="round"/></g>`;

const stations: Station[] = [
  { id: 'ladder', zone: 'ladder', title: 'Pet stepenica',
    info: {
      crew: [['code', 'Običan program', 'dovoljan je za prve dve stepenice.'], ['model', 'Model', 'ulazi od treće, kada treba razumeti tekst.'], ['person', 'Ti', 'biraš do koje stepenice ideš.']],
      terms: [['Automatizacija', 'automation', 'program radi po unapred napisanim pravilima.'], ['Agent', 'agent', 'AI koji sam bira alate i korake do cilja.'], ['Nivo samostalnosti', 'autonomy level', 'koliko odluka prepuštaš sistemu.']],
    },
    async run(s) {
      const W = 72, X = (i: number) => 50 + i * W, H = (i: number) => 44 + i * 44;
      const says = ['Ručno: čitaš svaki mejl i sam odgovaraš.', 'Pravila: ako u mejlu piše „račun“, ide u fasciklu „Računi“.', 'Alati: AI pročita mejl, nađe porudžbinu i napiše odgovor.', 'Plan: AI sam deli veliki zadatak na korake i obavlja ih.', 'Učenje: AI pamti šta je ispravljeno i sledeći put radi bolje.'];
      s.say('Isti posao, odgovaranje na mejlove, može da se reši na pet načina. Popni se redom!');
      const stairs = steps.map((n, i) => s.add(`<g><rect x="${-W / 2}" y="${-H(i) / 2}" width="${W}" height="${H(i)}" fill="${cs[i]}" stroke="${INK}" stroke-width="5"/>${label(n, 6, 16)}</g>`, X(i), 372 - H(i) / 2));
      s.tl().from(stairs, { y: '+=300', duration: 0.6, stagger: 0.09, ease: 'back.out(1.2)' });
      await s.go(60, 130, 0.62);
      for (let i = 0; i < 5; i++) {
        await find(s, stairs.slice(i).map((el, k) => ({ el, label: steps[i + k] })), 0, 'Ne preskači. Prvo niža stepenica.');
        s.say(says[i]);
        await s.go(X(i), 372 - H(i) - 34, 0.6, 0.55);
        for (let k = 0; k <= i; k++) { const c = s.add(coin, X(i) - i * 7 + k * 14, 396, 0); s.tl().to(c, { scale: 0.62, duration: 0.3, delay: k * 0.06, ease: 'back.out(3)' }); }
        await s.wait(0.6);
      }
      s.mood('wow');
      s.confetti(X(4), 130);
      s.say('Što više stepenica, to više može, ali i više košta i lakše pogreši.');
      await s.next('Do koje treba da se popnem?');
    } },

  { id: 'lowest', zone: 'lowest', title: 'Najniža stepenica koja radi',
    info: {
      crew: [['person', 'Arhitekta', 'kreće od najjednostavnijeg rešenja.'], ['code', 'Python', 'često sam završi posao, bez modela.'], ['model', 'Model', 'dodaje se tek kada pravila nisu dovoljna.']],
      terms: [['Jednostavnost', 'simplicity', 'manje delova znači manje mesta gde nešto može da pukne.'], ['Preterano rešenje', 'overengineering', 'sistem složeniji nego što posao traži.'], ['Kompromis', 'trade-off', 'nešto dobijaš, a nešto time gubiš.']],
    },
    async run(s) {
      const names = steps.slice(1);
      s.say('Za svaki posao izaberi najnižu stepenicu koja ga rešava.');
      await s.go(60, 196, 0.66);
      const els = names.map((n, i) => s.add(tile(n, cs[i + 1], 19, 86), 54 + i * 91, 316));
      s.add(`<g>${names.map((_, i) => Array.from({ length: i + 1 }, (_, k) => `<g transform="translate(${54 + i * 91 - i * 8 + k * 16} 352) scale(.62)">${coin}</g>`).join('')).join('')}</g>`, 0, 0);
      pop(s, els);
      const jobs: [string, number, string, string][] = [
        ['Svakog prvog u mesecu pošalji račun.', 0, 'Tako je! Datum je uvek isti, pa AI nije ni potreban.', 'Radilo bi, ali skuplje. Ima li nešto jednostavnije?'],
        ['Kupac pita gde mu je paket.', 1, 'Da! AI razume pitanje, a alat proveri kurira.', 'Treba razumeti pitanje i proveriti jedan podatak.'],
        ['Organizuj put za deset ljudi.', 2, 'Tačno! Mnogo koraka zavisi jedan od drugog, pa treba plan.', 'Ovde ima mnogo koraka koji zavise jedan od drugog.'],
      ];
      for (const [text, right, yes, hint] of jobs) {
        const job = s.add(paper(text, 236, 92, '#fff', 19, 21), 236, 110, 0);
        await s.tl().to(job, { scale: 1, duration: 0.45, ease: 'back.out(1.8)' }).then();
        await find(s, els.map((el, i) => ({ el, label: names[i] })), right, hint);
        s.say(yes);
        s.mood('wow');
        const ok = s.add(check, 236, 196, 0);
        await s.tl().to(ok, { scale: 1, duration: 0.35, ease: 'back.out(3)' }).to(els[right], { y: 300, duration: 0.15, yoyo: true, repeat: 3 }, 0).then();
        await s.wait(1.3);
        await s.tl().to([job, ok], { scale: 0, duration: 0.25 }).then();
        s.mood('happy');
      }
      s.confetti(215, 170);
      s.say('Zlatno pravilo: kreni nisko, a penji se samo kada moraš.');
      await s.next('Šta još pitam pre izgradnje?');
    } },

  { id: 'asks', zone: 'asks', title: 'Četiri pitanja za svaki sistem',
    info: {
      crew: [['person', 'Arhitekta', 'postavlja pitanja pre nego što išta napravi.'], ['app', 'Nadzor', 'kasnije meri da li su odgovori ispunjeni.'], ['person', 'Naručilac', 'kaže šta mu je najvažnije.']],
      terms: [['Zahtev', 'requirement', 'šta sistem mora da ispuni, zapisano brojem.'], ['Dostupnost', 'availability', 'koliko vremena sistem stvarno radi.'], ['Budžet kašnjenja', 'latency budget', 'najduže dozvoljeno čekanje, podeljeno na delove.'], ['Pristup', 'access control', 'ko sme da vidi koji podatak.']],
    },
    async run(s) {
      s.say('Zadatak: AI koji zakazuje pregled kod zubara. Otvori sva četiri pitanja.');
      await s.go(215, 190, 0.7);
      const data: [string, string, string, string][] = [
        ['Koliko brzo?', 'do 3 sekunde', '#ffd94a', 'Neko čeka na telefonu, pa odgovor mora da stigne odmah.'],
        ['Koliko košta?', 'do 5 dinara po pozivu', '#8fe6b4', 'Ako je poziv skuplji od recepcionera, sistem nema smisla.'],
        ['Šta ako stane?', 'javlja se čovek', '#6fd0ff', 'Pacijent nikada ne sme da ostane bez odgovora.'],
        ['Ko sme da vidi?', 'samo ordinacija', '#ffb27a', 'Podaci o zdravlju su poverljivi. Ne izlaze iz ordinacije.'],
      ];
      const els = data.map(([q], i) => s.add(`<g><rect x="-85" y="-50" width="170" height="100" rx="16" fill="#fff" stroke="${INK}" stroke-width="5"/><g class="t">${lines(q, 12, 24)}</g></g>`, i % 2 ? 288 : 106, i < 2 ? 76 : 304));
      pop(s, els);
      await each(s, els.map((el, i) => ({ el, label: data[i][0] })), async (i) => {
        await s.tl().to(els[i], { scaleX: 0, duration: 0.18 }).then();
        els[i].querySelector('rect')!.setAttribute('fill', data[i][2]);
        els[i].querySelector('.t')!.innerHTML = `<g transform="translate(0 -24)">${lines(data[i][0], 20, 17)}</g><g transform="translate(0 14)">${lines(data[i][1], 15, 20)}</g>`;
        s.say(data[i][3]);
        await s.tl().to(els[i], { scaleX: 1, duration: 0.3, ease: 'back.out(2)' }).then();
        await s.wait(0.5);
      });
      s.mood('wow');
      s.confetti(215, 190);
      s.say('Alati se menjaju svake godine. Ova četiri pitanja ostaju ista.');
      await s.next('Kakvih agenata ima?');
    } },

  { id: 'gallery', zone: 'gallery', title: 'Galerija agenata',
    info: {
      crew: [['model', 'Model', 'često je isti u svim agentima.'], ['code', 'Alati', 'prave razliku: pretraga, kamera, pokretanje testova.'], ['person', 'Inženjer', 'bira jednu vrstu i radi je dobro.']],
      terms: [['Agent za znanje', 'retrieval agent', 'traži odgovor u dokumentima i navodi izvor.'], ['Agent za proveru', 'verification agent', 'pregleda tuđi rad i traži greške.'], ['Multimodalni agent', 'multimodal agent', 'osim teksta razume i sliku ili zvuk.'], ['Orkestrator', 'orchestrator', 'deli posao drugim agentima.']],
    },
    async run(s) {
      s.say('Šest vrsta koje se najčešće sreću. Kucni na vrata da vidiš ko šta radi.');
      await s.go(215, 196, 0.56);
      const kinds: [string, string, string, string][] = [
        ['Bibliotekar', icons.library, '#ffd94a', 'Nalazi odgovor u dokumentima. Na primer: „Koliko traje garancija?“'],
        ['Čitač', icons.paper, '#8fe6b4', 'Vadi podatke iz računa i ugovora, pa ih upisuje u tabelu.'],
        ['Programer', icons.code, '#ff92c6', 'Piše kod, pokreće testove i popravlja greške.'],
        ['Proveravač', icons.check, '#ffb27a', 'Gleda tuđi rad i traži greške pre nego što ih vidi kupac.'],
        ['Posmatrač', icons.eye, '#b58cff', 'Gleda sliku ili sluša zvuk. Kao kamera u fabrici keksa!'],
        ['Koordinator', icons.lead, '#fff', 'Deli veliki posao drugima i spaja rezultate.'],
      ];
      const els = kinds.map(([n], i) => s.add(`<g><rect x="-54" y="-62" width="108" height="124" rx="12" fill="#a8683c" stroke="${INK}" stroke-width="5"/><g class="t"><circle cx="38" cy="4" r="6" fill="#ffd94a" stroke="${INK}" stroke-width="3"/><path d="M-36 -42H36V-12H-36z" fill="none" stroke="${INK}" stroke-width="4" opacity=".5"/></g>${label(n, 42, 17, '#fff')}</g>`, 74 + (i % 3) * 118, i < 3 ? 84 : 302));
      pop(s, els, 0.07);
      await each(s, els.map((el, i) => ({ el, label: kinds[i][0] })), async (i) => {
        await s.tl().to(els[i], { scaleX: 0, duration: 0.18 }).then();
        els[i].querySelector('rect')!.setAttribute('fill', kinds[i][2]);
        els[i].querySelector('.t')!.innerHTML = `<g transform="translate(0 -14) scale(1.25)">${kinds[i][1]}</g>`;
        els[i].querySelector('text')!.setAttribute('fill', INK);
        s.say(kinds[i][3]);
        await s.tl().to(els[i], { scaleX: 1, duration: 0.35, ease: 'back.out(2)' }).then();
        await s.wait(0.6);
      });
      s.mood('wow');
      s.confetti(215, 190);
      s.say('Motor je često isti. Razliku prave alati i uputstva oko njega.');
      await s.next('Hoću da napravim svoj!');
    } },

  { id: 'yours', zone: 'yours', title: 'Tvoj prvi sistem',
    info: {
      crew: [['person', 'Ti', 'biraš delove i znaš zašto je svaki tu.'], ['model', 'Model', 'piše odgovor.'], ['code', 'Python', 'povezuje delove i čuva pravila.']],
      terms: [['Arhitektura', 'architecture', 'koji delovi postoje i kako razgovaraju.'], ['Prva verzija', 'MVP', 'najmanji sistem koji stvarno pomaže.'], ['Zapis odluke', 'decision record', 'kratka beleška šta je izabrano i zašto.']],
    },
    async run(s) {
      s.say('Mala prodavnica: kupci pitaju za dostavu i povraćaj. Novca ima malo. Izaberi tri dela.');
      await s.go(215, 62, 0.72);
      const parts: [string, boolean, string][] = [
        ['gotov model', true, 'Da. Razume pitanje i lepo piše, a plaćaš samo koliko koristiš.'], ['tim od 5 agenata', false, 'Pet puta skuplje za jedno prosto pitanje. Ne treba.'],
        ['pretraga pravila', true, 'Da. Bez nje bi model pogađao cenu dostave.'], ['svoj GPU server', false, 'Skup je, a pitanja je malo. Možda jednog dana.'],
        ['poziv čoveku', true, 'Da. Kada AI ne zna, neko mora da odgovori.'], ['učenje modela', false, 'Pravila se često menjaju. Lakše je promeniti dokument nego model.'],
      ];
      const box = s.add(`<g><path d="M-182 -36V36H182V-36" fill="#fff" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/></g>`, 212, 326);
      const els = parts.map(([n], i) => s.add(tile(n, '#ffd94a', 18, 164), i % 2 ? 286 : 108, 134 + Math.floor(i / 2) * 54));
      pop(s, [box, ...els], 0.06);
      const left = parts.map((_, i) => i);
      let got = 0;
      while (got < 3) {
        const k = await s.tap(left.map((i) => ({ el: els[i], label: parts[i][0] })));
        const i = left[k];
        s.say(parts[i][2]);
        if (parts[i][1]) {
          left.splice(k, 1);
          els[i].querySelector('rect')!.setAttribute('fill', '#8fe6b4');
          els[i].parentNode!.append(els[i]);
          await s.tl().to(els[i], { x: 92 + got * 120, y: 326, scale: 0.7, duration: 0.5, ease: 'back.out(1.5)' }).then();
          got++;
        } else {
          s.mood('think');
          els[i].querySelector('rect')!.setAttribute('fill', '#d5d9e4');
          const bill = s.add(tile('− novac', '#ff7a6b', 17, 90), i % 2 ? 286 : 108, 134 + Math.floor(i / 2) * 54, 0);
          await Promise.all([shake(s, els[i]), s.tl().to(bill, { scale: 1, y: '-=34', duration: 0.4, ease: 'back.out(2)' }).to(bill, { opacity: 0, duration: 0.3, delay: 0.5 }).then()]);
          s.mood('happy');
        }
      }
      s.mood('wow');
      s.confetti(215, 260);
      await s.wait(1.2);
      s.say('Tri dela, i radi! Baš ovakav sistem praviš u projektu „Napravi SaaS sa AI pomoćnikom“.');
      s.finish();
      s.link('Napravi ga', '/projects/saas-support/', true);
    } },
];
export const choice: Story = { id: 'agents', title: 'Koji agent ti treba?', world: floorOfRooms(rooms, '#ff92c6', '#ffd94a'), stations };
