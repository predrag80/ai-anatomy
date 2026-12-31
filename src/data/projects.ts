import { getCollection } from 'astro:content';

export interface Project {
  id: string;
  title: string;
  summary: string;
  learn: string;
  color: string;
  steps: number;
  /** Where the project keeps its progress and how to read the number of finished steps from it. */
  storageKey: string;
  progress: 'number' | 'done-list';
}

/** Projects described as data in src/content/projects/ and played by ProjectSimulator. */
export async function simulatedProjects(): Promise<Project[]> {
  const entries = (await getCollection('projects')).sort((a, b) => a.data.order - b.data.order);
  return entries.map(({ id, data: { title, summary, learn, color, phases } }) => ({ id, title, summary, learn, color, steps: phases.flatMap((p) => p.steps).length, storageKey: simulatorKey(id), progress: 'number' }));
}
export const simulatorKey = (id: string) => `ai-anatomy:sim:${id}`;

/** Every project the reader can add on /projects/. */
export async function allProjects(): Promise<Project[]> {
  const [first, ...rest] = builtInProjects;
  return [first, ...(await simulatedProjects()), ...rest];
}

/** Projects with their own component. */
export const builtInProjects: Project[] = [
  {
    id: 'saas-support', title: 'Napravi SaaS sa AI pomoćnikom', color: '#1f5792', steps: 16, storageKey: 'ai-anatomy:walk:saas-support', progress: 'number',
    summary: 'Proizvod koji kupcima malih prodavnica odgovara na pitanja iz dokumenata firme.',
    learn: 'Od ideje i baze do RAG-a, testova, objave, naplate i nadzora',
  },
  {
    id: 'hospital-reports', title: 'Sažeci izveštaja u bolnici', color: '#d9694a', steps: 8, storageKey: 'ai-anatomy:build:infrastructure', progress: 'number',
    summary: 'Sistem koji noću sažima 2.000 izveštaja, a podaci ne izlaze iz bolnice.',
    learn: 'Izbor servera i modela, grupna obrada, pregled lekara i plan za kvar',
  },
  {
    id: 'local-model', title: 'Pokreni AI na svom računaru', color: '#27704f', steps: 5, storageKey: 'ai-anatomy:project:infrastructure', progress: 'done-list',
    summary: 'Pravi model na tvom računaru, bez interneta i bez plaćanja.',
    learn: 'Komande, memorija, merenje brzine i poređenje dve verzije',
  },
];
