const KLJUC = 'ai-anatomija:nauceno';

export function ucitaj(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(KLJUC) ?? '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

export function sacuvaj(ids: string[]) {
  try {
    localStorage.setItem(KLJUC, JSON.stringify(ids));
  } catch {
    // Pregledač ne dozvoljava čuvanje; lekcija radi i bez toga.
  }
}
