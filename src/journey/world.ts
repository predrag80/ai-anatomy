/** The building: one floor per layer, drawn as a cross-section. Floor-local coordinates are 400 x 440 around the centre. */
export const H = 440;
export const TUBE = 40;
export const INK = '#17203f';

export interface Floor { id: string; name: string; color: string; dark: string; line: string }
/** Top to bottom. `id` is the layer the floor stands for. */
export const floors: Floor[] = [
  { id: 'production', name: 'Aplikacija', color: '#6fd0ff', dark: '#2f9fe0', line: 'Ovde korisnik pita i dobija odgovor.' },
  { id: 'security', name: 'Bezbednost', color: '#ff7a6b', dark: '#dd4a45', line: 'Čuvar proverava šta ulazi i šta izlazi.' },
  { id: 'agents', name: 'Agenti', color: '#ffc542', dark: '#f09a1a', line: 'AI koristi alate, pa može nešto i da uradi.' },
  { id: 'context', name: 'Kontekst', color: '#b58cff', dark: '#8455dd', line: 'Pronalazi tekst koji mu treba za odgovor.' },
  { id: 'data', name: 'Podaci', color: '#3fd6b0', dark: '#12a583', line: 'Tekst postaje niz delova i brojeva.' },
  { id: 'models', name: 'Model', color: '#5b7cff', dark: '#3450d6', line: 'Povezuje reči i bira sledeću.' },
  { id: 'foundations', name: 'Osnove', color: '#ff92c6', dark: '#e25a9d', line: 'Sve što zna, naučio je vežbanjem.' },
  { id: 'infrastructure', name: 'Infrastruktura', color: '#2c3270', dark: '#1a1e4d', line: 'Hiljade malih radnika računa zajedno.' },
];
export const floorIndex = (id: string) => floors.findIndex((f) => f.id === id);
export const TOP = floors.length * H;

/** Outer walls of the building. */
const LEFT = -1690;
const WIDTH = 3810;
const rep = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join('');
const wide = (step: number, f: (x: number, i: number) => string) => rep(Math.floor(3700 / step), (i) => f(LEFT + 60 + i * step, i));

/** Scenery of each floor. It repeats sideways so wide screens have no empty edges. */
const art: Record<string, (f: Floor) => string> = {
  production: (f) => `
    <circle cx="330" cy="78" r="38" fill="#ffd94a" class="sun"/>
    ${wide(420, (x, i) => `<g class="cloud" opacity=".95"><path d="M${x} ${90 + (i % 3) * 46}a26 26 0 0 1 48-14a34 34 0 0 1 62 8a22 22 0 0 1 6 44h-108a20 20 0 0 1-8-38z" fill="#fff"/></g>`)}
    ${wide(330, (x, i) => `<ellipse cx="${x}" cy="440" rx="230" ry="${70 + (i % 2) * 34}" fill="${i % 2 ? '#7bdc7a' : '#59c665'}"/>`)}
    <rect x="118" y="96" width="164" height="306" rx="26" fill="${INK}"/><rect x="128" y="112" width="144" height="268" rx="12" fill="#fff"/><circle cx="200" cy="391" r="6" fill="#fff"/>
    <rect x="${LEFT}" y="418" width="${WIDTH}" height="30" fill="${f.dark}"/>`,
  security: (f) => `
    ${wide(120, (x, i) => `<rect x="${x}" y="${i % 2 ? 40 : 0}" width="60" height="440" fill="${f.dark}" opacity=".28"/>`)}
    <path d="M92 440V190a108 108 0 0 1 216 0V440h-34V196a74 74 0 0 0-148 0V440z" fill="${INK}"/>
    ${rep(5, (i) => `<circle cx="${200 + Math.cos(Math.PI * (0.15 + i * 0.175)) * -92}" cy="${190 - Math.sin(Math.PI * (0.15 + i * 0.175)) * 92}" r="7" fill="#ffd94a" class="lamp"/>`)}`,
  agents: (f) => `
    ${wide(260, (x, i) => `<g class="gear" data-r="${i % 2 ? 1 : -1}"><g transform="translate(${x} ${i % 2 ? 90 : 150})"><g class="wheel"><circle r="46" fill="none" stroke="${f.dark}" stroke-width="22" opacity=".55"/>${rep(8, (k) => `<rect x="-9" y="-70" width="18" height="22" fill="${f.dark}" opacity=".55" transform="rotate(${k * 45})"/>`)}</g></g></g>`)}
    <rect x="${LEFT}" y="352" width="${WIDTH}" height="18" fill="#7a4a1c"/><rect x="${LEFT}" y="370" width="${WIDTH}" height="70" fill="#a8672c"/>`,
  context: (f) => `
    ${[96, 206, 316].map((y, r) => `${wide(34, (x, i) => { const h = 52 + ((i * 7 + r * 5) % 5) * 7; return x > 84 && x < 330 && r > 0 ? '' : `<rect x="${x}" y="${y - h}" width="${22 + (i % 3) * 4}" height="${h}" fill="${['#ffd94a', '#ff7a6b', '#3fd6b0', '#6fd0ff', '#ff92c6'][(i + r) % 5]}" stroke="${INK}" stroke-width="2"/>`; })}<rect x="${LEFT}" y="${y}" width="${WIDTH}" height="12" fill="#5b2fb0"/>`).join('')}
    <rect x="${LEFT}" y="392" width="${WIDTH}" height="48" fill="${f.dark}"/>`,
  data: (f) => `
    ${wide(150, (x, i) => `<g stroke="${f.dark}" stroke-width="16" fill="none" opacity=".5"><path d="M${x} 0V${60 + (i % 3) * 30}H${x + 74}V0"/></g>`)}
    <rect x="${LEFT}" y="352" width="${WIDTH}" height="26" fill="${INK}"/>${wide(56, (x) => `<circle cx="${x}" cy="390" r="15" fill="${f.dark}" stroke="${INK}" stroke-width="5"/>`)}`,
  models: (f) => {
    const pts = rep(1, () => '');
    const dots = Array.from({ length: 67 }, (_, i) => [LEFT + 40 + i * 54 + ((i * 37) % 30), 40 + ((i * 97) % 360)]);
    return `${pts}<g stroke="${f.dark}" stroke-width="3">${dots.slice(1).map(([x, y], i) => `<path d="M${dots[i][0]} ${dots[i][1]}L${x} ${y}"/>`).join('')}</g>${dots.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${7 + (i % 3) * 3}" fill="${f.dark}" class="twinkle"/>`).join('')}`;
  },
  foundations: (f) => `
    ${wide(200, (x, i) => `<path d="M${x} 30l100 0-50 44z" fill="${['#ffd94a', '#5b7cff', '#3fd6b0'][i % 3]}"/>`)}<path d="M${LEFT} 30H${LEFT + WIDTH}" stroke="${INK}" stroke-width="4"/>
    <rect x="${LEFT}" y="372" width="${WIDTH}" height="68" fill="${f.dark}"/>${wide(80, (x) => `<rect x="${x}" y="372" width="40" height="10" fill="#fff" opacity=".5"/>`)}`,
  infrastructure: (f) => `
    ${wide(110, (x, i) => `<rect x="${x}" y="40" width="86" height="352" rx="8" fill="${f.dark}" opacity="${x > 40 && x < 390 ? 0 : 1}"/>${x > 40 && x < 390 ? '' : rep(6, (k) => `<rect x="${x + 12}" y="${60 + k * 54}" width="62" height="34" rx="4" fill="#3b4396"/><circle cx="${x + 24}" cy="${77 + k * 54}" r="5" fill="${['#3fd6b0', '#ffd94a', '#ff92c6'][(i + k) % 3]}" class="twinkle"/>`)}`)}
    <rect x="${LEFT}" y="402" width="${WIDTH}" height="38" fill="#10133a"/>`,
};

/** Spark, the character that carries the question. Drawn around 0,0. */
export const spark = `
  <g class="spark-body">
    <path class="flame" d="M-4 -26C-14 -46 2 -52 -2 -68C18 -56 20 -42 12 -26z" fill="#ff8a1f"/>
    <circle r="29" fill="#ffd94a" stroke="${INK}" stroke-width="4"/>
    <ellipse cx="-17" cy="8" rx="6" ry="4" fill="#ff9d7a"/><ellipse cx="17" cy="8" rx="6" ry="4" fill="#ff9d7a"/>
    <g class="eyes" fill="${INK}"><circle cx="-10" cy="-3" r="5"/><circle cx="10" cy="-3" r="5"/><circle cx="-8" cy="-5" r="1.7" fill="#fff"/><circle cx="12" cy="-5" r="1.7" fill="#fff"/></g>
    <path class="mouth" d="M-8 9Q0 18 8 9" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
  </g>`;

export function buildWorld(): string {
  return `
    <rect x="-9000" y="-4000" width="18400" height="9000" fill="#6fd0ff"/>
    <rect x="-9000" y="${TOP - H}" width="18400" height="5000" fill="#8a5a34"/><rect x="-9000" y="${TOP - H - 26}" width="18400" height="60" fill="#59c665"/>
    <rect x="${LEFT}" y="${TOP - 4}" width="${WIDTH}" height="500" fill="#10133a"/>
    ${floors.map((f, i) => `
      <g class="floor" data-floor="${i}" transform="translate(0 ${i * H})">
        <rect x="${LEFT}" y="0" width="${WIDTH}" height="${H + 1}" fill="${f.color}"/>
        <g class="art">${art[f.id](f)}</g>
        ${i ? `<rect x="${LEFT}" y="-9" width="${WIDTH}" height="18" fill="${INK}"/>` : ''}
        <g class="stage" data-stage="${i}"></g>
      </g>`).join('')}
    <path d="M${LEFT} ${H}V${TOP + 500}M${LEFT + WIDTH} ${H}V${TOP + 500}" stroke="${INK}" stroke-width="40"/>
    <g class="tube"><rect x="${TUBE - 21}" y="60" width="42" height="${TOP - 130}" rx="21" fill="#fff" opacity=".34"/><rect x="${TUBE - 21}" y="60" width="42" height="${TOP - 130}" rx="21" fill="none" stroke="${INK}" stroke-width="5"/><path class="flow" d="M${TUBE} 80V${TOP - 90}" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-dasharray="2 34"/></g>
    <g class="labels">${floors.map((f, i) => `<text x="200" y="${i * H + 262}" text-anchor="middle" font-size="150" font-weight="800" fill="#fff" stroke="${INK}" stroke-width="26" paint-order="stroke" stroke-linejoin="round">${f.name}</text>`).join('')}</g>
    <g class="front"></g>
    <g class="spark">${spark}</g>`;
}
