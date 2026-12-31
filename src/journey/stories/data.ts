import { apple, cat, check, dog, INK, label, tile } from '../drawings';
import type { Station } from '../engine';
import { each, find, pop } from '../moves';
import { floorOfRooms, type Room } from '../rooms';

const rooms: Room[] = [
  { id: 'collect', name: 'Skupljanje', color: '#3fd6b0', dark: '#12a583', wall: 'dots' },
  { id: 'clean', name: 'Čišćenje', color: '#6fd0ff', dark: '#2f9fe0', wall: 'tiles' },
  { id: 'balance', name: 'Ravnoteža', color: '#ff92c6', dark: '#e25a9d', wall: 'stripes' },
  { id: 'bricks', name: 'Tokeni', color: '#ffc542', dark: '#f09a1a', wall: 'waves' },
  { id: 'map', name: 'Značenje', color: '#17405a', dark: '#0f2c40', wall: 'stars' },
  { id: 'safe', name: 'Tajni test', color: '#b58cff', dark: '#8455dd', wall: 'dots' },
  { id: 'pipeline', name: 'Tok podataka', color: '#ff7a6b', dark: '#dd4a45', wall: 'flags' },
];
const frame = (art: string, name = '', c = '#fff') => `<g><rect x="-41" y="-46" width="82" height="${name ? 96 : 82}" rx="8" fill="${c}" stroke="${INK}" stroke-width="4"/><rect x="-33" y="-38" width="66" height="60" rx="4" fill="#dff4ff"/><g transform="translate(0 -8) scale(.8)">${art}</g>${name ? label(name, 41, 17) : ''}</g>`;

const stations: Station[] = [
  { id: 'collect', zone: 'collect', title: 'Sve može da bude podatak',
    info: {
      crew: [['person', 'Data inženjer', 'nalazi izvore i proverava da li smemo da ih koristimo.'], ['code', 'Python', 'preuzima podatke sa sajtova, iz aplikacija i fajlova.'], ['app', 'Skladište', 'čuva sirove podatke na jednom mestu.']],
      terms: [['Skup podataka', 'dataset', 'svi primeri iz kojih model uči.'], ['Piksel', 'pixel', 'jedna tačka slike, zapisana brojevima za boju.'], ['Digitalizacija', 'digitization', 'pretvaranje slike, zvuka ili teksta u brojeve.'], ['Sirovi podaci', 'raw data', 'podaci onakvi kakvi su stigli, još nesređeni.']],
    },
    async run(s) {
      s.say('Da bih učio, moram nešto da jedem. Klikni na sve četiri stvari i ubaci ih u mašinu!');
      await s.go(338, 250, 0.8);
      const box = s.add(`<path d="M-70 -46H70L48 -8H-48z" fill="#fff" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><rect x="-60" y="-8" width="120" height="70" rx="12" fill="#5b7cff" stroke="${INK}" stroke-width="5"/><rect x="-44" y="8" width="88" height="34" rx="8" fill="${INK}"/><text class="out" y="32" text-anchor="middle" font-size="20" font-weight="800" fill="#7df3ff">...</text>`, 190, 300);
      const things: [string, string, string][] = [
        [`<g><rect x="-32" y="-26" width="64" height="52" rx="5" fill="#fff" stroke="${INK}" stroke-width="4"/><path d="M-26 20L-8 -4L4 10L12 2L26 20z" fill="#59c665"/><circle cx="15" cy="-11" r="6" fill="#ffd94a"/></g>`, 'slika', '255 128 64'],
        [`<g><rect x="-26" y="-30" width="52" height="60" rx="4" fill="#fff" stroke="${INK}" stroke-width="4"/><path d="M-16 -16H16M-16 -4H16M-16 8H16M-16 20H4" stroke="#2f9fe0" stroke-width="5"/></g>`, 'tekst', '4821 316'],
        [`<g><path d="M-8 18V-22L20 -28V10" fill="none" stroke="${INK}" stroke-width="6"/><ellipse cx="-17" cy="19" rx="11" ry="8" fill="${INK}"/><ellipse cx="11" cy="11" rx="11" ry="8" fill="${INK}"/></g>`, 'zvuk', '0,2 −0,7 0,4'],
        [`<g><path d="M0 28C-24 0 -22 -28 0 -28C22 -28 24 0 0 28z" fill="#e5383b" stroke="${INK}" stroke-width="4"/><circle cy="-8" r="8" fill="#fff"/></g>`, 'mesto', '44,8 20,5'],
      ];
      const els = things.map(([a, n], i) => s.add(`${a}${label(n, 50, 17)}`, 98 + i * 78, i % 2 ? 130 : 86));
      s.tl().from([box, ...els], { scale: 0, duration: 0.5, ease: 'back.out(1.8)', stagger: 0.1 });
      const out = box.querySelector('.out')!;
      await each(s, els.map((el, i) => ({ el, label: things[i][1] })), async (i, n) => {
        await s.tl().to(els[i], { x: 190, y: 190, duration: 0.45, ease: 'power2.in' }).to(els[i], { y: 262, scale: 0.2, opacity: 0, duration: 0.25 }).then();
        out.textContent = things[i][2];
        s.tl().fromTo(box, { scaleX: 1.12, scaleY: 0.9 }, { scaleX: 1, scaleY: 1, duration: 0.5, ease: 'elastic.out(1, .4)' });
        for (let k = 0; k < 6; k++) { const d = s.add(label(String((i * 37 + k * 53) % 97), 0, 22, '#fff'), 190 + (k - 2.5) * 12, 330); s.tl().to(d, { x: 330 + (k % 3) * 16, y: 380, opacity: 0, rotation: 90, duration: 0.8, delay: k * 0.07 }); }
        s.say([`Slika je postala niz brojeva, po jedan za svaku boju svake tačke.`, 'Tekst je postao brojevi tokena.', 'Zvuk je talas, a talas su brojevi.', 'I mesto na mapi su dva broja.'][i]);
        if (n < 4) await s.wait(0.6);
      });
      await s.wait(1);
      s.mood('wow');
      s.confetti(190, 250);
      s.say('Njam! Slika, tekst, zvuk, mesto: za računar je sve to niz brojeva.');
      await s.next('Da li je sve ispravno?');
    } },

  { id: 'clean', zone: 'clean', title: 'Čišćenje podataka',
    info: {
      crew: [['code', 'Python', 'traži duplikate i prazna polja u hiljadama redova.'], ['code', 'SQL', 'izdvaja samo potrebne redove iz baze.'], ['person', 'Data inženjer', 'odlučuje šta se popravlja, a šta briše.']],
      terms: [['Duplikat', 'duplicate', 'isti primer upisan više puta. Model mu daje previše važnosti.'], ['Pogrešna oznaka', 'label noise', 'uz primer stoji netačan odgovor.'], ['pandas', '', 'Python biblioteka za rad sa tabelama.'], ['Kvalitet podataka', 'data quality', 'koliko su podaci tačni, potpuni i sveži.']],
    },
    async run(s) {
      s.say('Loša hrana, loše učenje! Pronađi i klikni tri kartice koje treba izbaciti.');
      await s.go(352, 336, 0.66);
      const blur = `<g opacity=".45"><circle r="26" fill="#9aa7b5"/><circle cx="-14" cy="8" r="18" fill="#b9c3cd"/><circle cx="15" cy="-7" r="17" fill="#8795a3"/></g>`;
      const cards: [string, string, string?][] = [[cat, 'mačka'], [dog, 'mačka', 'Ovo je pas, a piše „mačka“. Naučio bih pogrešno!'], [dog, 'pas'], [blur, 'pas', 'Mutna slika ne pomaže. Napolje!'], [cat, 'mačka', 'Ista slika već postoji. Duplikat!'], [`<g transform="scale(-1 1)">${dog}</g>`, 'pas']];
      const els = cards.map(([a, n], i) => s.add(frame(a, n), 116 + (i % 3) * 96, 92 + Math.floor(i / 3) * 124));
      pop(s, els, 0.08);
      const bin = s.add(`<path d="M-30 -20H30L23 30H-23z" fill="#7d8a99" stroke="${INK}" stroke-width="5"/><path d="M-36 -24H36" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M-10 -8V18M10 -8V18" stroke="${INK}" stroke-width="4"/>`, 212, 336);
      const left = cards.map((_, i) => i);
      let bad = 3;
      while (bad) {
        const k = await s.tap(left.map((i) => ({ el: els[i], label: `Kartica ${i + 1}: ${cards[i][1]}` })));
        const i = left[k];
        const copy = i === 0 || i === 4; // either copy counts as the duplicate, while both are there
        const why = copy ? (left.includes(0) && left.includes(4) ? cards[4][2] : undefined) : cards[i][2];
        if (!why) { s.say('Ova je dobra, nju ostavljamo.'); s.tl().to(els[i], { x: '+=8', duration: 0.06, yoyo: true, repeat: 5 }); continue; }
        left.splice(left.indexOf(i), 1);
        bad--;
        s.say(why);
        s.mood('wow');
        await s.tl().to(els[i], { rotation: 200, x: 212, y: 300, scale: 0.2, duration: 0.6, ease: 'power2.in' }).to(els[i], { opacity: 0, duration: 0.05 }).to(bin, { scale: 1.2, duration: 0.1, yoyo: true, repeat: 1 }).then();
        s.mood('happy');
      }
      await s.wait(0.6);
      const ok = left.map((i) => s.add(check, i % 3 * 96 + 146, 54 + Math.floor(i / 3) * 124, 0));
      s.tl().to(ok, { scale: 0.62, duration: 0.4, ease: 'back.out(2.5)', stagger: 0.12 });
      s.confetti(212, 160);
      s.say('Čisto! Manje podataka, ali dobrih, često je bolje od gomile loših.');
      await s.next('Ima li dovoljno svega?');
    } },

  { id: 'balance', zone: 'balance', title: 'Ravnoteža',
    info: {
      crew: [['person', 'Ljudi', 'primete ko ili šta nedostaje u podacima.'], ['code', 'Python', 'broji primere po grupama i crta grafikon.'], ['model', 'Model', 'ponavlja svaku pristrasnost koju nađe u podacima.']],
      terms: [['Pristrasnost', 'bias', 'model lošije radi za neke jer su ih podaci preskočili.'], ['Neuravnoteženost', 'class imbalance', 'jedne grupe ima mnogo, a druge malo.'], ['Reprezentativan uzorak', 'representative sample', 'podaci koji liče na stvarni svet.'], ['Proširivanje podataka', 'data augmentation', 'pravljenje novih primera od starih, na primer okretanjem slike.']],
    },
    async run(s) {
      s.say('Učio sam samo iz crvenih jabuka. Klikni na zelenu i vidi šta ću reći.');
      await s.go(100, 262, 0.95);
      const reds = Array.from({ length: 5 }, (_, i) => s.add(apple(), 184 + i * 40, 80, 0.55));
      const g = s.add(apple('#8bd450'), 272, 208, 1.3);
      pop(s, [...reds, g], 0.06);
      const ask = async (t: string, ok: boolean) => { const b = s.add(tile(t, ok ? '#8fe6b4' : '#ffc4bf', 19), 236, 298, 0); await s.tl().to(b, { scale: 1, duration: 0.35, ease: 'back.out(2.4)' }).then(); return b; };
      await s.tap([{ el: g, label: 'Zelena jabuka' }]);
      s.mood('think');
      const no = await ask('To nije jabuka!', false);
      s.say('Pogrešio sam, jer zelenu nikada nisam video. Dodaj mi zelene jabuke: klikni na korpu tri puta.');
      const crate = s.add(`<g><path d="M-44 -14H44L36 26H-36z" fill="#e9b877" stroke="${INK}" stroke-width="5"/><g transform="translate(-20 -20) scale(.55)">${apple('#8bd450')}</g><g transform="translate(20 -20) scale(.55)">${apple('#8bd450')}</g><g transform="translate(0 -26) scale(.55)">${apple('#b7e36a')}</g></g>`, 322, 344, 0.95);
      s.tl().from(crate, { scale: 0, duration: 0.4, ease: 'back.out(2)' }).to(no, { opacity: 0, duration: 0.3 }, 0);
      for (let i = 0; i < 3; i++) {
        await s.tap([{ el: crate, label: 'Dodaj zelenu jabuku' }]);
        const n = s.add(apple(i % 2 ? '#b7e36a' : '#8bd450'), 322, 330, 0.3);
        await s.tl().to(n, { x: 204 + i * 40, y: 128, scale: 0.55, duration: 0.55, ease: 'back.out(1.1)' }).then();
        s.say(['Prva zelena...', 'Druga...', 'Sada imam obe boje. Klikni ponovo na veliku jabuku!'][i]);
      }
      await s.tap([{ el: g, label: 'Zelena jabuka' }]);
      s.mood('wow');
      await ask('Jabuka!', true);
      s.confetti(272, 208);
      s.say('Isto važi za ljude, jezike i lica. Ko nije u podacima, za njega AI radi lošije.');
      await s.next('Kako od teksta nastaju kockice?');
    } },

  { id: 'bricks', zone: 'bricks', title: 'Tokeni su kockice',
    info: {
      crew: [['code', 'Tokenizator', 'pronalazi komade koji se često ponavljaju.'], ['code', 'Python', 'poziva tokenizator i broji tokene.'], ['person', 'Inženjer', 'prati broj tokena, jer od njega zavise cena i brzina.']],
      terms: [['Token', 'token', 'komad teksta koji model čita odjednom.'], ['Deo reči', 'subword', 'komad kraći od reči, od kog se sklapaju nove reči.'], ['BPE', 'byte pair encoding', 'postupak koji spaja parove znakova koji se često javljaju zajedno.'], ['Rečnik modela', 'vocabulary', 'spisak svih kockica koje model ima.']],
    },
    async run(s) {
      s.say('Model ne pamti svaku reč. Ima kockice! Sklopi reč „prepoznat“ klikom na prave kockice.');
      await s.go(340, 338, 0.72);
      const bits = ['ne', 'pre', 'poznat', 'ljiv', 'o'];
      const cols = ['#ff7a6b', '#6fd0ff', '#fff', '#8fe6b4', '#ff92c6'];
      const home: [number, number][] = [[98, 232], [172, 232], [278, 232], [120, 294], [204, 294]];
      const brick = (t: string, c: string) => { const w = t.length * 13 + 30; return `<g><rect x="${-w / 2 + 9}" y="-31" width="14" height="12" rx="3" fill="${c}" stroke="${INK}" stroke-width="3.5"/><rect x="${w / 2 - 23}" y="-31" width="14" height="12" rx="3" fill="${c}" stroke="${INK}" stroke-width="3.5"/><rect x="${-w / 2}" y="-21" width="${w}" height="42" rx="7" fill="${c}" stroke="${INK}" stroke-width="4"/>${label(t, 8, 23)}</g>`; };
      const els = bits.map((b, i) => s.add(brick(b, cols[i]), ...home[i]));
      s.add(`<path d="M-148 0H148" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`, 215, 142);
      pop(s, els, 0.1);
      const goals: [string, number[], string][] = [['prepoznat', [1, 2], 'Radi! Iste kockice sada sklopi u reč „nepoznat“.'], ['nepoznat', [0, 2], 'Odlično! A sada nešto duže: „neprepoznatljivo“.'], ['neprepoznatljivo', [0, 1, 2, 3, 4], 'Pet kockica, a reč možda nikada nisam video u celini. Tako model čita i nove reči.']];
      for (const [word, parts, done] of goals) {
        const width = parts.reduce((a, i) => a + bits[i].length * 13 + 30, 0);
        const k = Math.min(1, 296 / width);
        let x = 215 - (width * k) / 2;
        for (const p of parts) {
          await find(s, els.map((el, i) => ({ el, label: `Kockica ${bits[i]}` })), p, `Za „${word}“ sada treba kockica „${bits[p]}“.`);
          const w = (bits[p].length * 13 + 30) * k;
          await s.tl().to(els[p], { x: x + w / 2, y: 142 - 21 * k, scale: k, duration: 0.4, ease: 'back.out(1.6)' }).then();
          x += w;
        }
        s.mood('wow');
        s.confetti(215, 110);
        s.say(done);
        await s.wait(1.2);
        s.mood('happy');
        if (word !== 'neprepoznatljivo') { const t = s.tl(); els.forEach((e, i) => t.to(e, { x: home[i][0], y: home[i][1], scale: 1, duration: 0.45, ease: 'power2.inOut' }, 0)); await t.then(); }
      }
      await s.next('A šta te reči znače?');
    } },

  { id: 'map', zone: 'map', title: 'Računanje sa značenjem',
    info: {
      crew: [['model', 'Embedding model', 'svaku reč postavlja na mapu značenja.'], ['code', 'NumPy', 'Python biblioteka koja sabira i oduzima nizove brojeva.'], ['app', 'Vektorska baza', 'čuva milione tačaka i brzo nalazi najbliže.']],
      terms: [['Embedding', 'embedding', 'mesto reči na mapi značenja, zapisano brojevima.'], ['Dimenzija', 'dimension', 'jedan broj u embeddingu. Prave mape ih imaju stotine ili hiljade.'], ['Sličnost', 'similarity', 'koliko su dve tačke blizu.'], ['Semantička pretraga', 'semantic search', 'traženje po značenju, a ne po istim slovima.']],
    },
    async run(s) {
      s.say('Strelica od „muškarac“ do „žena“ menja samo pol. Šta dobiješ kada istu strelicu staviš na „kralj“?');
      await s.go(92, 340, 0.68);
      const star = (t: string, c: string) => `<g><circle r="42" fill="#fff" opacity="0"/><circle cy="-2" r="9" fill="${c}"/><text y="27" text-anchor="middle" font-size="18.5" font-weight="800" fill="#fff" stroke="#17405a" stroke-width="7" paint-order="stroke">${t}</text></g>`;
      const man = s.add(star('muškarac', '#6fd0ff'), 122, 262), woman = s.add(star('žena', '#ff92c6'), 236, 216), king = s.add(star('kralj', '#ffd94a'), 148, 122);
      const opts: [string, number, number][] = [['kraljica', 262, 76], ['jabuka', 322, 150], ['voz', 340, 262]];
      const stars = opts.map(([t, x, y]) => s.add(star(t, '#fff'), x, y));
      pop(s, [man, woman, king, ...stars], 0.1);
      const arrow = () => s.add(`<path d="M0 0L98 -40" stroke="#ff8a1f" stroke-width="7" stroke-linecap="round"/><path d="M98 -40l-19 -3M98 -40l-11 16" stroke="#ff8a1f" stroke-width="7" stroke-linecap="round"/>`, 130, 256);
      const a = arrow();
      s.tl({ delay: 0.8 }).from(a, { opacity: 0, duration: 0.5 });
      const b = arrow();
      s.tl().set(b, { opacity: 0 });
      await s.wait(1);
      await s.tap([{ el: king, label: 'Stavi strelicu na kralj' }]);
      await s.tl().to(b, { opacity: 1, duration: 0.2 }).to(b, { x: 156, y: 116, duration: 0.9, ease: 'power2.inOut' }).then();
      s.say('Kuda sada pokazuje? Klikni na reč na vrhu strelice.');
      await find(s, stars.map((el, i) => ({ el, label: opts[i][0] })), 0, 'Prati vrh gornje strelice.');
      s.mood('wow');
      s.tl().to(stars[0].querySelectorAll('circle')[1], { attr: { r: 15 }, fill: '#ff92c6', duration: 0.3 });
      void s.go(84, 188, 0.55);
      const sum = s.add(tile('kralj − muškarac + žena = kraljica', '#ffd94a', 16.5, 298), 222, 330, 0);
      s.tl().to(sum, { scale: 1, duration: 0.5, ease: 'back.out(1.8)' });
      s.confetti(262, 76);
      s.say('Kraljica! Značenje može da se sabira i oduzima. Kod pravih modela rezultat je približan, ali ideja je ista.');
      await s.next('Ostalo je jedno tajno pravilo');
    } },

  { id: 'safe', zone: 'safe', title: 'Test u sefu',
    info: {
      crew: [['code', 'Python', 'nasumično deli podatke na trening i test.'], ['person', 'ML inženjer', 'pazi da test ostane tajna do samog kraja.'], ['model', 'Model', 'test vidi tek kada je učenje završeno.']],
      terms: [['Trening skup', 'training set', 'primeri iz kojih model uči, obično najveći deo.'], ['Test skup', 'test set', 'primeri sačuvani za poštenu proveru.'], ['Curenje podataka', 'data leakage', 'model je tokom učenja video odgovore sa testa, pa rezultat laže.'], ['Nasumična podela', 'random split', 'mešanje pre podele, da obe grupe budu slične.']],
    },
    async run(s) {
      s.say('Ako vidim pitanja pre ispita, varam! Klikni na bilo koje dve kartice i zaključaj ih u sef.');
      await s.go(92, 330, 0.8);
      const arts = [cat, dog, cat, dog, dog, cat, dog, cat];
      const els = arts.map((a, i) => s.add(frame(a), 100 + (i % 4) * 78, 82 + Math.floor(i / 4) * 92, 0.86));
      pop(s, els, 0.06);
      const safe = s.add(`<rect x="-58" y="-50" width="116" height="100" rx="12" fill="#7d8a99" stroke="${INK}" stroke-width="6"/><rect x="-44" y="-37" width="88" height="74" rx="6" fill="#a9b5c1" stroke="${INK}" stroke-width="4"/><g class="dial"><circle r="21" fill="#fff" stroke="${INK}" stroke-width="5"/><path d="M0 -15V15M-15 0H15" stroke="${INK}" stroke-width="5"/></g>`, 296, 312);
      s.tl().from(safe, { x: 620, duration: 0.7, ease: 'back.out(1.1)' });
      const left = els.map((_, i) => i);
      for (let n = 0; n < 2; n++) {
        const k = await s.tap(left.map((i) => ({ el: els[i], label: `Kartica ${i + 1}` })));
        const [i] = left.splice(k, 1);
        await s.tl().to(els[i], { x: 296, y: 300, scale: 0.15, duration: 0.6, ease: 'power2.in' }).to(els[i], { opacity: 0, duration: 0.05 }).then();
        s.tl().to(safe.querySelector('.dial'), { rotation: '+=180', transformOrigin: '50% 50%', duration: 0.5 });
        s.say(n ? 'Klik! Zaključano. Iz ostalih šest učim.' : 'Jedna je u sefu. Još jedna!');
      }
      for (const i of left) { s.tl().to(els[i], { y: '-=12', duration: 0.18, yoyo: true, repeat: 1 }); await s.wait(0.22); }
      s.say('Naučio sam! Sada klikni na sef za pošten ispit.');
      await s.tap([{ el: safe, label: 'Otvori sef' }]);
      s.tl().to(left.map((i) => els[i]), { opacity: 0.25, duration: 0.3 });
      const out = [cat, dog].map((a) => s.add(frame(a), 296, 300, 0.15));
      await s.tl().to(safe.querySelector('.dial'), { rotation: '-=360', transformOrigin: '50% 50%', duration: 0.6 }).to(out[0], { x: 164, y: 190, scale: 1.05, duration: 0.5, ease: 'back.out(1.4)' }).to(out[1], { x: 268, y: 190, scale: 1.05, duration: 0.5, ease: 'back.out(1.4)' }, '<.15').then();
      const marks = [s.add(check, 198, 150, 0), s.add(check, 302, 150, 0)];
      await s.tl().to(marks, { scale: 0.85, duration: 0.4, ease: 'back.out(2.5)', stagger: 0.3 }).then();
      s.mood('wow');
      s.confetti(215, 190);
      s.say('Dva od dva, i to pošteno! Tek ovakav rezultat nešto znači.');
      await s.next('Pusti celu traku');
    } },

  { id: 'pipeline', zone: 'pipeline', title: 'Tok podataka',
    info: {
      crew: [['person', 'Data inženjer', 'gradi i održava celu traku.'], ['code', 'Python i SQL', 'izvršavaju svaki korak.'], ['app', 'Raspoređivač', 'pokreće traku svake noći i javlja kada nešto stane.'], ['chip', 'CPU', 'obavlja većinu ovog posla. GPU treba tek za trening.']],
      terms: [['Tok podataka', 'data pipeline', 'niz automatskih koraka od izvora do modela.'], ['ETL', 'extract, transform, load', 'preuzmi, sredi i upiši podatke.'], ['Verzija podataka', 'data versioning', 'zapis iz kojih tačno podataka je model učio.'], ['Zastarevanje', 'data drift', 'svet se promeni, pa stari podaci više ne opisuju stvarnost.']],
    },
    async run(s) {
      s.say('Sve te korake sada radi jedna traka. Klikni na svaku mašinu da je uključiš.');
      await s.go(350, 100, 0.72);
      const names = ['skupi', 'očisti', 'izjednači', 'u brojeve', 'sakrij test'];
      const cs = ['#3fd6b0', '#6fd0ff', '#ff92c6', '#ffc542', '#b58cff'];
      const at: [number, number][] = [[118, 96], [228, 96], [290, 200], [172, 200], [172, 306]];
      const pipe = s.add(`<path d="M60 96H262Q300 96 300 148Q300 200 262 200H140Q100 200 100 253Q100 306 140 306H330" fill="none" stroke="${INK}" stroke-width="22" stroke-linecap="round"/><path class="fill" d="M60 96H262Q300 96 300 148Q300 200 262 200H140Q100 200 100 253Q100 306 140 306H330" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" pathLength="1" stroke-dasharray="0 1"/>`, 0, 0);
      const ms = names.map((n, i) => s.add(tile(n, '#cfd6de', 17, 98), ...at[i]));
      const cube = s.add(`<g><rect x="-26" y="-26" width="52" height="52" rx="9" fill="#cfd6de" stroke="${INK}" stroke-width="5"/>${label('model', 6, 15)}</g>`, 338, 306);
      pop(s, [...ms, cube], 0.09);
      const fill = pipe.querySelector('.fill')!;
      const how = [0.17, 0.33, 0.5, 0.66, 0.9];
      for (let i = 0; i < 5; i++) {
        await s.tap([{ el: ms[i], label: `Uključi: ${names[i]}` }]);
        await s.tl().to(ms[i].querySelector('rect'), { fill: cs[i], duration: 0.2 }).to(fill, { attr: { 'stroke-dasharray': `${how[i]} 1` }, duration: 0.6, ease: 'power1.inOut' }, 0).fromTo(ms[i], { scale: 1.25 }, { scale: 1, duration: 0.5, ease: 'elastic.out(1, .5)' }, 0).then();
        s.say(['Podaci kreću!', 'Loši primeri ispadaju.', 'Sve grupe su zastupljene.', 'Slike i reči postaju brojevi.', 'Test je u sefu, a ostalo ide modelu.'][i]);
      }
      s.tl().to(fill, { attr: { 'stroke-dasharray': '1 0' }, duration: 0.4 }).to(cube.querySelector('rect'), { fill: '#ffd94a', duration: 0.3 }).fromTo(cube, { scale: 1.6 }, { scale: 1.15, duration: 0.7, ease: 'elastic.out(1, .4)' });
      for (let k = 0; k < 7; k++) { const d = s.add(`<circle r="6" fill="${cs[k % 5]}" stroke="${INK}" stroke-width="2.5"/>`, 60, 96); s.tl({ repeat: -1, delay: k * 0.55 }).to(d, { x: 262, duration: 0.9, ease: 'none' }).to(d, { x: 300, y: 148, duration: 0.25, ease: 'none' }).to(d, { x: 262, y: 200, duration: 0.25, ease: 'none' }).to(d, { x: 140, duration: 0.6, ease: 'none' }).to(d, { x: 100, y: 253, duration: 0.25, ease: 'none' }).to(d, { x: 140, y: 306, duration: 0.25, ease: 'none' }).to(d, { x: 330, duration: 0.9, ease: 'none' }); }
      await s.wait(1);
      s.mood('wow');
      s.confetti(338, 290);
      s.say('Traka radi sama, i danju i noću. Sledeće pitanje: ko sve to računa? To je sloj Infrastruktura.');
      s.finish();
      s.link('Sledeća priča: Infrastruktura', '/stories/infrastructure/', true);
    } },
];

export const data = { id: 'data', title: 'Od čega AI uči?', world: floorOfRooms(rooms, '#b58cff', '#5b7cff'), stations };
