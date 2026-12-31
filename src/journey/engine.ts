import { gsap } from 'gsap';


/** Where a tour takes place. The journey stacks zones as floors; a story puts them side by side as rooms. */
export interface World {
  html: string;
  zones: { id: string; name: string; color: string; dark: string }[];
  /** Top left corner of a zone. Each zone is drawn in 430 x 440 units. */
  origin: (i: number) => [number, number];
  /** The first and last step of the journey show the whole building. */
  overview?: { x: number; y: number; size: number };
  /** Vertical tube at this x, or a horizontal rail at this height. */
  tube?: number;
  rail?: number;
}
export type Station = { id: string; zone: string; title: string; run: (s: Scene) => Promise<void>; info?: Info };
/** Shown when the animation of a step is over: who does the work here, and the words to remember. */
export interface Info { crew: [kind: Kind, who: string, does: string][]; terms: [name: string, en: string, meaning: string][] }
export type Kind = 'code' | 'model' | 'chip' | 'person' | 'app';
/** Invisible square that keeps the centre of every drawing at 0,0, so it scales and turns in place. */
const PIVOT = '<rect x="-400" y="-400" width="800" height="800" fill="none" pointer-events="none"/>';
const NS = 'http://www.w3.org/2000/svg';

/** Everything a station can do. A station that is left never resumes: its promises stay pending and its tweens are killed. */
export interface Scene {
  q: Question;
  say: (text: string) => void;
  /** Adds a drawing centred on 0,0 to the floor and places it. */
  add: (markup: string, x?: number, y?: number, scale?: number) => SVGGElement;
  tl: (vars?: gsap.TimelineVars) => gsap.core.Timeline;
  /** Main button. Resolves when it is pressed. */
  next: (label: string) => Promise<void>;
  /** Makes drawings clickable and resolves with the index of the chosen one. */
  tap: (items: { el: SVGGElement; label: string }[]) => Promise<number>;
  wait: (seconds: number) => Promise<void>;
  /** Moves the robot within the zone, or through the tube to another one. */
  go: (x: number, y: number, scale?: number, seconds?: number) => Promise<void>;
  robot: SVGGElement;
  mood: (m: 'happy' | 'wow' | 'think') => void;
  zoom: (x: number, y: number, size: number, seconds?: number) => Promise<void>;
  overview: (seconds?: number) => Promise<void>;
  confetti: (x: number, y: number) => void;
  /** Vertical position of a zone in the world. */
  zoneY: (id: string) => number;
  $: (selector: string) => SVGElement[];
  pick: (q: number) => void;
  link: (label: string, href: string, main?: boolean) => void;
  /** Shows the crew and the terms without a button, on the last step. */
  finish: () => void;
}
export interface Question {
  text: string; pieces: string[]; focus: number; near: string[]; book: string;
  /** How strongly each piece looks at the others, 0 to 3. */
  gaze: number[][];
  answer: { right: string; others: [string, string]; chance: number }[];
  picture: string;
}

export function startTour(root: HTMLElement, world: World, stations: Station[], questions: Question[] = []) {
  const zoneIndex = (id: string) => world.zones.findIndex((z) => z.id === id);
  const get = <T extends Element>(s: string) => root.querySelector<T>(s)!;
  const svg = get<SVGSVGElement>('[data-world]');
  const text = get<HTMLElement>('[data-text]');
  const title = get<HTMLElement>('[data-title]');
  const actions = get<HTMLElement>('[data-actions]');
  const panel = get<HTMLElement>('[data-info]');
  const back = get<HTMLButtonElement>('[data-back]');
  const lift = get<HTMLElement>('[data-lift]');
  const bar = get<HTMLElement>('[data-bar]');
  gsap.config({ nullTargetWarn: false }); // not every world has clouds, gears and lamps
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  svg.innerHTML = world.html;
  const robotEl = svg.querySelector<SVGGElement>('.robot')!;
  const labels = svg.querySelector('.labels');
  let question = 0;
  let at = -1;
  let run = 0;
  let live: gsap.core.Timeline[] = [];

  /* Camera: a square of `size` world units is always fully visible. */
  const [x0, y0] = world.origin(0);
  const cam = world.overview ? { ...world.overview } : { x: x0 + 215, y: y0 + 220, size: 440 };
  const draw = () => {
    const { width, height } = svg.getBoundingClientRect();
    if (!width || !height) return;
    const w = Math.max(cam.size * 0.98, (cam.size * width) / height);
    const h = (w * height) / width;
    svg.setAttribute('viewBox', `${cam.x - w / 2} ${cam.y - h / 2} ${w} ${h}`);
  };
  new ResizeObserver(draw).observe(svg);
  const move = (x: number, y: number, size: number, seconds: number, ease = 'power2.inOut') => gsap.to(cam, { x, y, size, duration: calm ? 0 : seconds, ease, overwrite: true, onUpdate: draw });

  /* Life in the background. */
  if (!calm) {
    gsap.to(svg.querySelectorAll('.cloud'), { x: 70, duration: 9, yoyo: true, repeat: -1, ease: 'sine.inOut', stagger: 0.6 });
    gsap.to(svg.querySelectorAll('.twinkle'), { opacity: 0.25, duration: 0.9, yoyo: true, repeat: -1, stagger: { each: 0.13, from: 'random' } });
    gsap.to(svg.querySelectorAll('.lamp'), { fill: '#fff', duration: 0.5, yoyo: true, repeat: -1, stagger: 0.18 });
    svg.querySelectorAll<SVGGElement>('.gear .wheel').forEach((g) => gsap.to(g, { rotation: Number(g.closest('.gear')!.getAttribute('data-r')) * 360, transformOrigin: '50% 50%', duration: 14, repeat: -1, ease: 'none' }));
    gsap.to(svg.querySelectorAll('.flow'), { strokeDashoffset: -36, duration: 0.8, repeat: -1, ease: 'none' });
    gsap.to(robotEl.querySelector('.jet'), { scaleY: 0.78, scaleX: 1.12, transformOrigin: '50% 0%', duration: 0.18, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    gsap.to(robotEl.querySelector('.robot-body'), { y: -6, duration: 0.7, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    gsap.to(robotEl.querySelector('.eyes'), { scaleY: 0.1, transformOrigin: '50% 50%', duration: 0.08, yoyo: true, repeat: -1, repeatDelay: 2.6 });
  }

  const pos = world.overview ? { x: 900, y: world.overview.y, s: 7, zone: -1 } : { x: x0 - 80, y: y0 + 300, s: 1, zone: 0 };
  robotEl.insertAdjacentHTML('beforeend', PIVOT);
  gsap.set(robotEl, { transformOrigin: '50% 50%' });
  const place = () => gsap.set(robotEl, { x: pos.x, y: pos.y, scale: pos.s });
  place();

  const button = (label: string, main: boolean, onClick: () => void) => {
    const b = document.createElement('button');
    b.className = main ? 'j-btn' : 'j-btn j-quiet';
    b.textContent = label;
    b.onclick = onClick;
    actions.append(b);
    if (main && !calm) gsap.fromTo(b, { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(2.4)' });
    return b;
  };

  function showInfo(info?: Info) {
    panel.textContent = '';
    root.classList.toggle('j-open', !!info);
    if (!info) return;
    const make = (tag: string, cls: string, parent: HTMLElement, t = '') => { const e = document.createElement(tag); e.className = cls; e.textContent = t; parent.append(e); return e; };
    make('h2', '', panel, 'Ko šta radi');
    const crew = make('ul', 'j-crew', panel);
    for (const [kind, who, does] of info.crew) { const li = make('li', '', crew); make('b', `j-${kind}`, li, who); make('span', '', li, does); }
    make('h2', '', panel, 'Zapamti pojmove');
    const chips = make('div', 'j-terms', panel);
    const meaning = make('p', 'j-meaning', panel);
    const buttons = info.terms.map(([name, en, text]) => {
      const b = make('button', '', chips, name) as HTMLButtonElement;
      b.onclick = () => {
        buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        meaning.textContent = '';
        if (en) make('i', '', meaning, en);
        meaning.append(`${en ? ': ' : ''}${text}`);
      };
      return b;
    });
    buttons[0]?.click();
    if (!calm) gsap.from(crew.children, { x: -30, opacity: 0, duration: 0.4, stagger: 0.15, delay: 0.15 });
    panel.parentElement!.scrollTop = 0;
  }

  function scene(token: number, zone: number): Scene {
    const stage = svg.querySelector<SVGGElement>(`[data-stage="${zone}"]`)!;
    const alive = () => token === run;
    const guard = <T>(p: PromiseLike<T>) => new Promise<T>((ok) => { p.then((v) => { if (alive()) ok(v); }); });
    const tl = (vars?: gsap.TimelineVars) => { const t = gsap.timeline(vars); live.push(t); return t; };
    const [baseX, baseY] = world.origin(zone);
    const s: Scene = {
      q: questions[question],
      robot: robotEl,
      say(t) { text.textContent = t; if (!calm) gsap.fromTo(text, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4 }); },
      add(markup, x = 200, y = 220, scale = 1) {
        const g = document.createElementNS(NS, 'g');
        g.innerHTML = markup + PIVOT;
        stage.append(g);
        gsap.set([g, ...g.children], { transformOrigin: '50% 50%' });
        gsap.set(g, { x, y, scale });
        return g;
      },
      tl,
      next: (label) => new Promise((ok) => { actions.textContent = ''; showInfo(stations[at].info); button(label, true, () => { if (!alive()) return; actions.textContent = ''; ok(); }); }),
      tap: (items) => new Promise((ok) => {
        actions.textContent = '';
        const pulses = items.map(({ el, label }) => {
          el.classList.add('tappable');
          el.setAttribute('role', 'button'); el.setAttribute('tabindex', '0'); el.setAttribute('aria-label', label);
          const inner = el.firstElementChild as SVGElement;
          return calm ? null : gsap.to(inner, { scale: 1.07, duration: 0.5, yoyo: true, repeat: -1, ease: 'sine.inOut' });
        });
        const choose = (i: number) => {
          if (!alive()) return;
          // A quick click may come while things are still arriving: put them in place first.
          live = live.filter((t) => t.totalDuration() > 1000 || (t.totalProgress(1), false));
          items.forEach(({ el }, k) => { el.classList.remove('tappable'); for (const a of ['role', 'tabindex', 'aria-label']) el.removeAttribute(a); el.onclick = null; el.onkeydown = null; pulses[k]?.kill(); gsap.to(el.firstElementChild, { scale: 1, duration: 0.1 }); });
          ok(i);
        };
        items.forEach(({ el }, i) => { el.onclick = () => choose(i); el.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(i); } }; });
      }),
      wait: (sec) => guard(tl().to({}, { duration: sec }).then()).then(() => undefined),
      async go(x, y, scale = 1, seconds = 0.8) {
        const t = tl({ onUpdate: place });
        const target = baseY + y;
        const goal = baseX + x;
        if (scale < 3 && pos.zone !== zone) { // another zone: ride there
          const ride = Math.min(2.4, 0.7 + (Math.abs(target - pos.y) + Math.abs(goal - pos.x)) / 1400);
          if (world.tube !== undefined) t.to(pos, { x: world.tube, s: 0.62, duration: 0.5, ease: 'power2.in' }).to(pos, { y: target, duration: ride, ease: 'power1.inOut' });
          else t.to(pos, { y: baseY + (world.rail ?? 380), s: 0.75, duration: 0.35, ease: 'power2.in' }).to(pos, { x: goal, duration: ride, ease: 'power1.inOut' });
          t.to(pos, { x: goal, y: target, s: scale, duration: 0.6, ease: 'back.out(1.4)' });
        } else t.to(pos, { x: goal, y: target, s: scale, duration: seconds, ease: 'power2.inOut' });
        pos.zone = scale < 3 ? zone : -1;
        await guard(t.then());
      },
      mood(m) { robotEl.querySelector('.mouth')!.setAttribute('d', m === 'wow' ? 'M-6 12a6 7 0 1 0 12 0a6 7 0 1 0-12 0' : m === 'think' ? 'M-8 13L8 11' : 'M-8 9Q0 18 8 9'); },
      zoom: (x, y, size, sec = 1) => guard(move(baseX + x, baseY + y, size, sec).then()).then(() => undefined),
      async overview(sec = 1.8) { const o = world.overview!; gsap.to(labels, { opacity: 1, duration: 0.6 }); await guard(move(o.x, o.y, o.size, sec).then()); },
      confetti(x, y) {
        for (let i = 0; i < 34; i++) {
          const c = s.add(`<rect x="-6" y="-4" width="12" height="8" fill="${['#ffd94a', '#ff7a6b', '#3fd6b0', '#5b7cff', '#ff92c6', '#fff'][i % 6]}"/>`, x, y);
          const a = Math.random() * Math.PI * 2, r = 70 + Math.random() * 130;
          tl().to(c, { x: x + Math.cos(a) * r, y: y + Math.sin(a) * r - 40, rotation: Math.random() * 720, duration: 0.7, ease: 'power3.out' }).to(c, { y: '+=130', opacity: 0, duration: 0.9, ease: 'power1.in' });
        }
      },
      zoneY: (id) => world.origin(zoneIndex(id))[1],
      $: (sel) => [...svg.querySelectorAll<SVGElement>(sel)],
      pick: (n) => { question = n; s.q = questions[n]; },
      finish: () => { actions.textContent = ''; showInfo(stations[at].info); },
      link: (label, href, main) => { const a = document.createElement('a'); a.className = main ? 'j-btn' : 'j-btn j-quiet'; a.href = href; a.textContent = label; actions.append(a); },
    };
    // A step that was left may still wake up once; from then on it must not touch the page.
    const never = () => new Promise<never>(() => {});
    for (const k of ['next', 'tap', 'wait', 'go', 'zoom', 'overview'] as const) { const f = s[k] as (...a: unknown[]) => Promise<unknown>; (s as unknown as Record<string, unknown>)[k] = (...a: unknown[]) => (alive() ? f(...a) : never()); }
    for (const k of ['say', 'confetti', 'mood', 'link', 'pick', 'finish'] as const) { const f = s[k] as (...a: unknown[]) => void; (s as unknown as Record<string, unknown>)[k] = (...a: unknown[]) => { if (alive()) f(...a); }; }
    return s;
  }

  async function open(n: number) {
    const token = ++run;
    at = n;
    live.forEach((t) => t.kill());
    live = [];
    svg.querySelectorAll('.stage').forEach((g) => { gsap.killTweensOf(g.querySelectorAll('*')); g.textContent = ''; });
    gsap.set(svg.querySelectorAll('.art'), { opacity: 1 });
    actions.textContent = '';
    showInfo();
    const st = stations[n];
    const zone = zoneIndex(st.zone);
    title.textContent = st.title;
    const wide = !!world.overview && (n === 0 || n === stations.length - 1);
    title.style.setProperty('--floor', wide ? '#17203f' : world.zones[zone].dark);
    back.disabled = n === 0;
    bar.style.width = `${(n / (stations.length - 1)) * 100}%`;
    lift.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-current', String(i === zone && !wide)));
    if (labels) gsap.to(labels, { opacity: wide ? 1 : 0, duration: 0.5 });
    const s = scene(token, zone);
    s.mood('happy');
    gsap.set(robotEl, { rotation: 0 });
    const [ox, oy] = world.origin(zone);
    const far = Math.abs(cam.y - oy - 220) + Math.abs(cam.x - ox - 215);
    if (!wide && (far > 1 || cam.size !== 440)) move(ox + 215, oy + 220, 440, Math.min(2.6, 1.1 + far / 1400));
    await st.run(s);
    if (token === run && n < stations.length - 1) void open(n + 1);
  }

  world.zones.forEach((f, i) => {
    const b = document.createElement('button');
    b.style.background = f.color;
    b.setAttribute('aria-label', f.name);
    b.title = f.name;
    b.onclick = () => { const n = stations.findIndex((x, k) => (k > 0 || !world.overview) && zoneIndex(x.zone) === i); if (n >= 0) void open(n); };
    lift.append(b);
  });
  back.onclick = () => { if (at > 0) void open(at - 1); };
  if (calm) gsap.globalTimeline.timeScale(6);
  draw();
  const wanted = stations.findIndex((x) => x.id === location.hash.slice(1));
  void open(Math.max(0, wanted));
  return { open };
}
