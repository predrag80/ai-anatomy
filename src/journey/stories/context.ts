import { INK, label, tile } from '../drawings';
import type { Station } from '../engine';
import { chain, find, lines, paper, pop } from '../moves';
import { floorOfRooms, type Room } from '../rooms';

const rooms: Room[] = [
  { id: 'desk', name: 'Radni sto', color: '#b58cff', dark: '#8455dd', wall: 'tiles' },
  { id: 'ask', name: 'Dobar zahtev', color: '#ffc542', dark: '#f09a1a', wall: 'dots' },
  { id: 'search', name: 'Pretraga', color: '#17405a', dark: '#0f2c40', wall: 'stars' },
  { id: 'podium', name: 'Postolje', color: '#6fd0ff', dark: '#2f9fe0', wall: 'flags' },
  { id: 'source', name: 'Izvor', color: '#ff92c6', dark: '#e25a9d', wall: 'stripes' },
  { id: 'fresh', name: 'Sveže', color: '#8bdc7a', dark: '#4faf45', wall: 'waves' },
  { id: 'recap', name: 'Ceo put', color: '#ff7a6b', dark: '#dd4a45', wall: 'dots' },
];
const cs = ['#ffd94a', '#6fd0ff', '#8fe6b4', '#ff92c6', '#ffb27a'];

const stations: Station[] = [
  { id: 'desk', zone: 'desk', title: 'Kontekst je radni sto',
    info: {
      crew: [['model', 'Model', 'vidi samo ono što je trenutno na stolu.'], ['code', 'Python', 'bira šta ostaje na stolu, a šta se skraćuje.'], ['person', 'Inženjer', 'pazi da važne stvari ne ispadnu.']],
      terms: [['Kontekstni prozor', 'context window', 'koliko tokena model može da vidi odjednom.'], ['Sažimanje', 'summarization', 'stari deo razgovora se zameni kratkim zapisom.'], ['Pamćenje', 'memory', 'beleške sačuvane van razgovora, koje se po potrebi vrate na sto.'], ['Bez stanja', 'stateless', 'model sam ne pamti ništa između dva poziva.']],
    },
    async run(s) {
      s.say('Ovo je moj sto. Na njega staju samo četiri poruke! Klikni na koverat da stigne nova.');
      await s.go(92, 318, 0.8);
      s.add(`<rect x="-86" y="-8" width="172" height="16" rx="6" fill="#a8672c" stroke="${INK}" stroke-width="5"/><path d="M-66 8V52M66 8V52" stroke="${INK}" stroke-width="10"/>`, 266, 306);
      const mail = s.add(`<g><rect x="-34" y="-23" width="68" height="46" rx="6" fill="#fff" stroke="${INK}" stroke-width="5"/><path d="M-32 -19L0 7L32 -19" fill="none" stroke="${INK}" stroke-width="5"/></g>`, 104, 92);
      const msgs = ['Zovem se Mila', 'Volim plavo', 'Imam psa', 'Idem na more', 'Šta da ponesem?', 'A za psa?'];
      const Y = (i: number) => 276 - i * 44;
      const on: SVGGElement[] = [];
      pop(s, mail);
      for (let i = 0; i < 6; i++) {
        await s.tap([{ el: mail, label: 'Nova poruka' }]);
        const c = s.add(tile(msgs[i], i ? cs[i % 4 + 1] : '#ffd94a', 18, 160), 104, 92, 0.2);
        if (on.length === 4) {
          const old = on.shift()!;
          s.tl().to(old, { x: 470, y: 420, rotation: 60, duration: 0.7, ease: 'power2.in' }).to(old, { opacity: 0, duration: 0.1 });
          on.forEach((e, k) => s.tl().to(e, { y: Y(k), duration: 0.35, ease: 'bounce.out', delay: 0.15 }));
          s.mood('wow');
        }
        on.push(c);
        await s.tl().to(c, { x: 266, y: Y(on.length - 1), scale: 1, duration: 0.5, ease: 'back.out(1.3)' }).then();
        s.say(['Prva je na stolu.', 'Druga...', 'Treća...', 'Sto je pun! Pošalji još jednu.', 'Ups! Najstarija je pala sa stola.', 'Još jedna je pala. Klikni na mene i pitaj kako se zoveš.'][i]);
      }
      const me = s.add(`<g><circle r="46" fill="#fff" opacity=".35"/></g>`, 92, 318);
      await s.tap([{ el: me, label: 'Pitaj robota Byte: kako se zovem?' }]);
      s.mood('think');
      const b = s.add(tile('Ne znam...', '#ffc4bf', 19), 104, 232, 0);
      await s.tl().to(b, { scale: 1, duration: 0.35, ease: 'back.out(2.2)' }).then();
      s.say('Tvoje ime je palo sa stola! Klikni na blokče da ubuduće beležim važne stvari.');
      const pad = s.add(`<g><rect x="-38" y="-30" width="76" height="64" rx="6" fill="#ffd94a" stroke="${INK}" stroke-width="5"/><path d="M-24 -30v-9M-8 -30v-9M8 -30v-9M24 -30v-9" stroke="${INK}" stroke-width="4"/><text class="t" y="9" text-anchor="middle" font-size="16" font-weight="800" fill="${INK}"></text></g>`, 330, 62, 0);
      s.tl().to(pad, { scale: 1, duration: 0.4, ease: 'back.out(2)' });
      await s.tap([{ el: pad, label: 'Zabeleži ime' }]);
      pad.querySelector('.t')!.textContent = 'Mila, pas';
      b.innerHTML = tile('Ti si Mila!', '#8fe6b4', 19);
      s.tl().fromTo(b, { scale: 1.4 }, { scale: 1, duration: 0.5, ease: 'elastic.out(1, .5)' });
      s.mood('wow');
      s.confetti(330, 70);
      s.say('Beleška uvek ostaje pri ruci. Tako AI „pamti“ i posle dugog razgovora.');
      await s.next('Kako se pravi dobar zahtev?');
    } },

  { id: 'ask', zone: 'ask', title: 'Dobar zahtev, dobar odgovor',
    info: {
      crew: [['person', 'Ti', 'objašnjavaš cilj, za koga je i kako treba da izgleda.'], ['person', 'Programer', 'piše stalna uputstva koja korisnik ne vidi.'], ['model', 'Model', 'nastavlja tekst u skladu sa svim što je dobio.']],
      terms: [['Prompt', 'prompt', 'sve što napišeš modelu.'], ['Sistemsko uputstvo', 'system prompt', 'stalna pravila aplikacije, na primer „odgovaraj učtivo“.'], ['Primer u promptu', 'few-shot prompting', 'pokažeš jedan ili dva dobra primera, pa model prati obrazac.'], ['Inženjering konteksta', 'context engineering', 'pažljiv izbor svega što model vidi.']],
    },
    async run(s) {
      s.say('„Napiši poruku“, kaže neko. Kakvu? Klikni na pločice i dodaj ono što mi nedostaje.');
      await s.go(336, 346, 0.55);
      const ask = s.add(paper('Napiši poruku', 288, 62, '#fff', 40, 19), 215, 62);
      const out = s.add(paper('Zdravo. Ovo je poruka.', 288, 92, '#e9edf2', 30, 19), 215, 260);
      const bits: [string, string, string, string][] = [
        ['za baku', 'Napiši poruku za baku', 'Draga bako, ovo je poruka za tebe.', 'Sad znam za koga je!'],
        ['rođendan', 'Napiši baki poruku za rođendan', 'Draga bako, srećan ti rođendan!', 'Znam i povod.'],
        ['toplo i kratko', 'Napiši baki toplu i kratku poruku za rođendan', 'Draga bako, srećan rođendan! Jedva čekam tvoj zagrljaj i kolače.', 'E, ovo je već prava poruka!'],
      ];
      const els = bits.map(([t], i) => s.add(tile(`+ ${t}`, cs[i], 17, [88, 98, 130][i]), [98, 196, 316][i], 156));
      pop(s, [ask, out, ...els], 0.1);
      const set = (g: SVGGElement, t: string, max: number, size: number) => { g.querySelector('text')!.outerHTML = lines(t, max, size); s.tl().fromTo(g, { scale: 1.08 }, { scale: 1, duration: 0.4, ease: 'elastic.out(1, .5)' }); };
      for (let i = 0; i < 3; i++) {
        await find(s, els.slice(i).map((el, k) => ({ el, label: bits[i + k][0] })), 0, 'Dobra ideja, ali prvo mi reci ovo levo od toga.');
        await s.tl().to(els[i], { y: 74, x: 215, scale: 0.3, opacity: 0, duration: 0.35, ease: 'power2.in' }).then();
        set(ask, bits[i][1], 28, i === 2 ? 17 : 19);
        await s.wait(0.35);
        set(out, bits[i][2], 28, 19);
        (out.querySelector('.bg') as SVGElement).setAttribute('fill', ['#f1f5dc', '#dff5dc', '#8fe6b4'][i]);
        s.mood(i === 2 ? 'wow' : 'happy');
        s.say(bits[i][3]);
      }
      s.confetti(215, 250);
      await s.wait(1);
      s.say('Isti model, a mnogo bolji odgovor. Ko, zašto i kako: to troje menja sve.');
      await s.next('A kad mi treba tuđe znanje?');
    } },

  { id: 'search', zone: 'search', title: 'Pretraga po značenju',
    info: {
      crew: [['model', 'Embedding model', 'pitanje i dokumente pretvara u tačke na mapi.'], ['app', 'Vektorska baza', 'vraća tačke najbliže pitanju.'], ['code', 'Python', 'spaja pretragu po značenju i po rečima.']],
      terms: [['RAG', 'retrieval-augmented generation', 'pronađi tekst, pa odgovori na osnovu njega.'], ['Pretraga po rečima', 'keyword search', 'traži iste reči. Odlična za šifre i imena.'], ['Hibridna pretraga', 'hybrid search', 'spoj pretrage po rečima i po značenju.'], ['Deo dokumenta', 'chunk', 'manji komad teksta koji se traži i šalje modelu.']],
    },
    async run(s) {
      s.say('Kupac pita: „Mogu li da vratim patike?“ Klikni prvo na lupu koja traži iste reči.');
      await s.go(215, 344, 0.66);
      const q = s.add(tile('Mogu li da vratim patike?', '#ffd94a', 19, 268), 215, 44);
      const docs = ['Patike za trčanje na akciji', 'Rok za povraćaj robe je 14 dana', 'Radimo do 20 časova'].map((t, i) => s.add(paper(t, 104, 104, '#fff', 11, 15.5), 100 + i * 112, 238));
      const glass = (c: string, t: string) => `<g><circle r="24" fill="#dff4ff" stroke="${c}" stroke-width="9"/><path d="M17 17L36 36" stroke="${c}" stroke-width="12" stroke-linecap="round"/>${label(t, 5, 13)}</g>`;
      const words = s.add(glass('#ff7a6b', 'reči'), 140, 122), sense = s.add(glass('#3fd6b0', 'smisao'), 286, 122);
      pop(s, [q, ...docs, words], 0.1);
      s.tl().set(sense, { opacity: 0.25 });
      await s.tap([{ el: words, label: 'Traži iste reči' }]);
      await s.tl().to(words, { x: 104, y: 214, duration: 0.6, ease: 'power2.inOut' }).to(docs[0].querySelector('.bg'), { fill: '#ffc4bf', duration: 0.2 }).then();
      s.mood('think');
      s.say('Našla je reč „patike“, ali ovo je reklama! Klikni na lupu koja traži smisao.');
      s.tl().to(sense, { opacity: 1, duration: 0.2 }).to(words, { x: 140, y: 122, duration: 0.5 }, 0.8);
      await s.tap([{ el: sense, label: 'Traži smisao' }]);
      await s.tl().to(sense, { x: 217, y: 210, duration: 0.7, ease: 'power2.inOut' }).to(docs[1].querySelector('.bg'), { fill: '#8fe6b4', duration: 0.2 }).to(docs[1], { scale: 1.15, duration: 0.4, ease: 'back.out(2.4)' }).then();
      s.mood('wow');
      s.confetti(217, 220);
      s.say('„Vratiti“ i „povraćaj“ znače isto, i to je pravi odgovor. Najbolje je koristiti obe lupe zajedno.');
      await s.next('Šta ako ima previše rezultata?');
    } },

  { id: 'podium', zone: 'podium', title: 'Najbolji idu na postolje',
    info: {
      crew: [['model', 'Reranker', 'mali model koji svaki rezultat poredi sa pitanjem.'], ['code', 'Python', 'zadržava samo nekoliko najboljih.'], ['person', 'Inženjer', 'meri da li je pravi tekst stigao među prve.']],
      terms: [['Ponovno rangiranje', 'reranking', 'pažljivije ređanje rezultata posle brze pretrage.'], ['Top-k', 'top-k', 'koliko najboljih rezultata uzimaš, na primer 5.'], ['Šum', 'noise', 'nevažan tekst koji zbunjuje model i košta.'], ['Odziv pretrage', 'recall', 'koliko pravih tekstova je pretraga uspela da nađe.']],
    },
    async run(s) {
      s.say('Pitanje je: „Koliko košta dostava u Niš?“ Klikni na dva teksta koja zaista pomažu, prvo na najbolji.');
      await s.go(344, 62, 0.62);
      const stand = s.add(`<rect x="-52" y="-62" width="104" height="62" fill="#ffd94a" stroke="${INK}" stroke-width="5"/>${label('1', -22, 30)}<rect x="52" y="-40" width="104" height="40" fill="#dfe6ee" stroke="${INK}" stroke-width="5"/>${`<text x="104" y="-11" text-anchor="middle" font-size="26" font-weight="800" fill="${INK}">2</text>`}`, 160, 366);
      const texts = ['Niš leži na reci Nišavi', 'Dostava u Niš: 350 dinara', 'Dostava traje dva dana', 'Preko 5.000 dinara dostava je besplatna'];
      const at: [number, number][] = [[112, 72], [232, 72], [112, 176], [232, 176]];
      const els = texts.map((t, i) => s.add(paper(t, 112, 92, '#fff', 12, 15.5), ...at[i]));
      pop(s, [stand, ...els], 0.1);
      const all = els.map((el, i) => ({ el, label: texts[i] }));
      await find(s, all, 1, (i) => (i === 3 ? 'Koristan je, ali postoji tekst sa tačnom cenom.' : 'Ima iste reči, ali ne govori o ceni.'));
      await s.tl().to(els[1], { x: 160, y: 262, scale: 0.92, duration: 0.6, ease: 'back.out(1.3)' }).then();
      s.say('Tačna cena, prvo mesto! Ko ide na drugo?');
      const rest = [0, 2, 3];
      await find(s, rest.map((i) => all[i]), 2, 'To ne pomaže oko cene.');
      await s.tl().to(els[3], { x: 264, y: 284, scale: 0.92, duration: 0.6, ease: 'back.out(1.3)' }).to([els[0], els[2]], { y: -120, rotation: 30, duration: 0.5, ease: 'power2.in' }, 0.3).then();
      s.mood('wow');
      s.confetti(200, 230);
      s.say('Ostalo bacamo. Manje teksta znači jasniji i jeftiniji odgovor.');
      await s.next('Da li je odgovor istinit?');
    } },

  { id: 'source', zone: 'source', title: 'Pokaži mi izvor',
    info: {
      crew: [['model', 'Model', 'uz svaku tvrdnju navodi odakle je.'], ['code', 'Python', 'proverava da navedeni izvor stvarno postoji.'], ['person', 'Čitalac', 'klikne na izvor i uveri se sam.']],
      terms: [['Citat', 'citation', 'veza od tvrdnje do teksta iz kog potiče.'], ['Vernost izvoru', 'faithfulness', 'da li odgovor kaže samo ono što piše u izvoru.'], ['Halucinacija', 'hallucination', 'uverljiva tvrdnja koje nema u izvoru.'], ['Uzemljenje', 'grounding', 'odgovor se oslanja na dati tekst.']],
    },
    async run(s) {
      s.say('Levo je pravi dokument, desno moj odgovor. Jednu stvar sam izmislio! Klikni na nju.');
      await s.go(215, 340, 0.7);
      const doc = s.add(`<g><rect x="-66" y="-104" width="132" height="208" rx="6" fill="#fff" stroke="${INK}" stroke-width="5"/>${label('PRAVILA', -78, 18)}<g transform="translate(0 -36)">${lines('Povraćaj u roku od 14 dana.', 13, 16.5)}</g><g transform="translate(0 46)">${lines('Račun je obavezan.', 13, 16.5)}</g></g>`, 124, 158);
      const claims = ['Rok je 14 dana.', 'Dobijaš i poklon.', 'Treba ti račun.'];
      const els = claims.map((c, i) => s.add(paper(c, 140, 54, '#fff', 20, 16.5), 292, 84 + i * 74));
      pop(s, [doc, ...els], 0.12);
      await find(s, els.map((el, i) => ({ el, label: claims[i] })), 1, (i) => (i ? 'Račun piše u dokumentu, dole.' : 'Rok piše u dokumentu, gore.'));
      s.mood('wow');
      await s.tl().to(els[1].querySelector('.bg'), { fill: '#ff9a92', duration: 0.2 }).to(els[1], { rotation: 14, duration: 0.15 }).to(els[1], { y: 480, duration: 0.6, ease: 'power2.in' }).then();
      const link = (y1: number, y2: number, c: string) => s.add(`<path d="M190 ${y1}C206 ${y1} 206 ${y2} 222 ${y2}" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1"/>`, 0, 0);
      const l1 = link(122, 84, '#27a567'), l2 = link(204, 232, '#27a567');
      await s.tl().fromTo([l1.firstElementChild, l2.firstElementChild], { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.5, stagger: 0.25 }).to([els[0].querySelector('.bg'), els[2].querySelector('.bg')], { fill: '#8fe6b4', duration: 0.3 }).then();
      s.confetti(292, 160);
      s.say('Poklon nigde ne piše! Zato dobar AI pokazuje izvor, pa možeš sve da proveriš.');
      await s.next('A ako je izvor star?');
    } },

  { id: 'fresh', zone: 'fresh', title: 'Bajat ili svež podatak',
    info: {
      crew: [['app', 'Izvor podataka', 'javlja kada se dokument promeni.'], ['code', 'Python', 'svake noći osvežava bazu i briše stare verzije.'], ['person', 'Data inženjer', 'prati da li je osvežavanje uspelo.']],
      terms: [['Granica znanja', 'knowledge cutoff', 'datum do kog je model učio. Kasnije događaje ne zna.'], ['Indeksiranje', 'indexing', 'priprema dokumenata da bi se brzo pronašli.'], ['Svežina', 'freshness', 'koliko su podaci novi.'], ['Metapodaci', 'metadata', 'podaci o dokumentu: datum, autor, prava pristupa.']],
    },
    async run(s) {
      s.say('Kupac pita za cenu karte. Imam tri cenovnika. Klikni na onaj koji treba da koristim.');
      await s.go(215, 336, 0.8);
      const sheet = (y: string, p: string, k: number) => `<g><rect x="-48" y="-62" width="96" height="124" rx="6" fill="${['#e2cfa4', '#f3e8cf', '#fff'][k]}" stroke="${INK}" stroke-width="5"/>${label(y, -34, 18)}<path d="M-34 -22H34" stroke="${INK}" stroke-width="3"/>${label(p, 14, 23)}${label('dinara', 36, 14)}${k === 0 ? `<path d="M-48 -40q20 6 10 24M20 62q4 -18 28 -20" stroke="${INK}" stroke-width="2.5" fill="none"/>` : ''}</g>`;
      const defs: [string, string, number][] = [['2026', '120', 2], ['2021', '65', 0], ['2024', '89', 1]];
      const els = defs.map(([y, p, k], i) => s.add(sheet(y, p, k), 102 + i * 113, 150));
      pop(s, els, 0.12);
      await find(s, els.map((el, i) => ({ el, label: `Cenovnik ${defs[i][0]}` })), 0, (i) => `Ovaj je iz ${defs[i][0]}. Kupac bi na šalteru ostao bez karte!`);
      s.mood('wow');
      await s.tl().to(els[0], { scale: 1.2, duration: 0.4, ease: 'back.out(2.2)' }).to([els[1], els[2]], { opacity: 0.3, duration: 0.3 }, 0).then();
      s.say('Najnoviji! Ali stari i dalje smetaju. Klikni na metlu da očistiš bazu.');
      const broom = s.add(`<g><path d="M26 -44L0 4" stroke="#a8672c" stroke-width="9" stroke-linecap="round"/><path d="M-14 -2L12 12L2 42L-34 24z" fill="#ffd94a" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></g>`, 328, 304, 0);
      s.tl().to(broom, { scale: 1, duration: 0.4, ease: 'back.out(2)' });
      await s.tap([{ el: broom, label: 'Očisti bazu' }]);
      await s.tl().to(broom, { x: 210, y: 210, duration: 0.3 }).to(broom, { x: 360, duration: 0.5, ease: 'power2.inOut' }).to([els[1], els[2]], { x: 620, rotation: 120, duration: 0.6, ease: 'power2.in' }, 0.35).to(els[0], { x: 215, duration: 0.5, ease: 'back.out(1.4)' }).then();
      s.confetti(215, 150);
      s.say('Čisto! AI zna onoliko koliko su mu dokumenti sveži.');
      await s.next('Poveži sve');
    } },

  { id: 'recap', zone: 'recap', title: 'Od pitanja do proverenog odgovora',
    info: {
      crew: [['code', 'Python', 'vodi pitanje kroz sve korake.'], ['app', 'Baza', 'pronalazi tekst.'], ['model', 'Model', 'piše odgovor na osnovu pronađenog.'], ['person', 'Ti', 'proveravaš izvor.']],
      terms: [['RAG sistem', 'RAG pipeline', 'svi ovi koraci povezani u celinu.'], ['Evaluacija', 'evaluation', 'posebno meriš pretragu, a posebno odgovor.'], ['Prava pristupa', 'access control', 'pretraga vraća samo ono što korisnik sme da vidi.']],
    },
    async run(s) {
      s.say('Ovako AI odgovara o stvarima koje nije učio. Klikni na delove redom.');
      await s.go(352, 312, 0.68);
      await chain(s, ['pitanje', 'pretraga', 'najbolji', 'odgovor', 'izvor'], cs, ['Stiže pitanje.', 'Dve lupe traže po rečima i po smislu.', 'Samo najbolji tekstovi idu na sto.', 'Model piše na osnovu njih.', 'I pokazuje odakle je. Sve se može proveriti!'], [[120, 66], [266, 120], [120, 180], [266, 240], [120, 304]]);
      s.say('Sada umem da nađem i proverim. A šta ako treba nešto da uradim? To rade agenti!');
      s.finish();
      s.link('Sledeća priča: Agenti', '/stories/agents/', true);
    } },
];

export const context = { id: 'context', title: 'Odakle zna ono što nije učio?', world: floorOfRooms(rooms, '#ffc542', '#3fd6b0'), stations };
