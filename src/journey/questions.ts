import type { Question } from './engine';

const sky = `<rect x="-60" y="-44" width="120" height="88" fill="#6fd0ff"/><circle cx="34" cy="-20" r="14" fill="#ffd94a"/><path d="M-46 -8a12 12 0 0 1 22-6a14 14 0 0 1 26 6a9 9 0 0 1 0 16h-44a9 9 0 0 1-4-16z" fill="#fff"/><path d="M-60 44V28Q-20 8 14 28T60 24V44z" fill="#59c665"/>`;
const cat = `<rect x="-60" y="-44" width="120" height="88" fill="#ff92c6"/><path d="M-26 -14L-22 -36L-6 -22H8L24 -36L28 -14Q32 28 1 30Q-30 28 -26 -14z" fill="#ff8a1f" stroke="#17203f" stroke-width="3"/><path d="M-16 -2q6-7 12 0M8 -2q6-7 12 0M-4 10l5 5l5-5" fill="none" stroke="#17203f" stroke-width="3"/><path d="M-22 12h-20M-22 18l-18 5M24 12h20M24 18l18 5" stroke="#17203f" stroke-width="2"/>`;
const rainbow = `<rect x="-60" y="-44" width="120" height="88" fill="#bfeaff"/>${['#ff5d5d', '#ff9f3f', '#ffd94a', '#3fcf7a', '#4b8dff', '#8455dd'].map((c, i) => `<path d="M${-46 + i * 6} 36a${46 - i * 6} ${52 - i * 6} 0 0 1 ${92 - i * 12} 0" fill="none" stroke="${c}" stroke-width="6.5"/>`).join('')}<path d="M-60 44V34H60V44z" fill="#59c665"/>`;

export const questions: Question[] = [
  {
    text: 'Zašto je nebo plavo?', pieces: ['Zašto', 'je', 'nebo', 'plavo', '?'], focus: 2, near: ['oblak', 'sunce', 'mesec'], book: 'Svetlost', picture: sky,
    gaze: [[0, 1, 1, 3, 2], [1, 0, 3, 2, 0], [1, 1, 0, 3, 0], [2, 1, 3, 0, 0], [3, 0, 1, 1, 0]],
    answer: [
      { right: 'Plava svetlost', others: ['Vetar', 'Torta'], chance: 81 }, { right: 'se u vazduhu', others: ['voli da', 'ispod kreveta'], chance: 74 },
      { right: 'rasipa više', others: ['odmara', 'pliva'], chance: 88 }, { right: 'od crvene.', others: ['od supe.', 'od juče.'], chance: 92 },
    ],
  },
  {
    text: 'Zašto mačke predu?', pieces: ['Zašto', 'mačke', 'predu', '?'], focus: 1, near: ['pas', 'lav', 'miš'], book: 'Mačke', picture: cat,
    gaze: [[0, 1, 3, 2], [1, 0, 3, 0], [1, 3, 0, 0], [3, 1, 1, 0]],
    answer: [
      { right: 'Mačke najčešće', others: ['Bicikli', 'Oblaci'], chance: 83 }, { right: 'predu kada', others: ['lete kada', 'kuvaju kada'], chance: 90 },
      { right: 'im je prijatno,', others: ['pada cena,', 'je utorak,'], chance: 79 }, { right: 'ili da se umire.', others: ['ili da plate račun.', 'ili da polete.'], chance: 62 },
    ],
  },
  {
    text: 'Kako nastaje duga?', pieces: ['Kako', 'nastaje', 'duga', '?'], focus: 2, near: ['kiša', 'sunce', 'oblak'], book: 'Kiša i sunce', picture: rainbow,
    gaze: [[0, 3, 2, 2], [2, 0, 3, 0], [1, 3, 0, 0], [3, 1, 1, 0]],
    answer: [
      { right: 'Sunčeva svetlost', others: ['Stara lampa', 'Palačinka'], chance: 84 }, { right: 'prolazi kroz kapi', others: ['beži kroz prozor', 'spava kroz film'], chance: 77 },
      { right: 'i razdvaja se', others: ['i zeva', 'i kupuje'], chance: 86 }, { right: 'na boje.', others: ['na cipele.', 'na tanjire.'], chance: 95 },
    ],
  },
];
