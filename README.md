# ai-anatomy

AI Anatomy: an interactive reference for learning AI fundamentals across 8 layers, from math and data to agents, production and security.

The site content is in Serbian, with English terms alongside. Code, file names and documentation are in English.

## What it contains

- **Layer map** with the path of one user query through the whole system
- **Journey** (`/journey/`): one question travels through the whole AI, floor by floor, in an animated building. The reader clicks to make each step happen
- **Layer stories** (`/stories/<layer>/`): an animated story per layer, with who does what and the terms to remember (Foundations, Data, Infrastructure and Models so far)
- **Key terms:** the six most important terms of each layer, with a practice mode
- **Step-by-step walkthroughs:** one idea per screen, with an animation the reader controls (Infrastructure so far)
- **Projects** (`/projects/`): simulated development of real-world examples, from the first prompt to release. The reader asks, the AI works, the reader checks and sends problems back
- **Layer guides:** every topic in brief, a real-world example, interview prep, a quiz and a project
- **Lessons** at three depths: basic, technical and architectural
- **Interactive exercises** in layers 1–8 and in the lessons
- **Glossary** with links between terms

| Layer | Name | Status |
|---|---|---|
| 0 | Preparation | Guide |
| 1 | Foundations | Guide and all 7 lessons |
| 2 | Data | Guide |
| 3 | Infrastructure | Walkthrough and guide |
| 4 | Models | Guide |
| 5 | Context and knowledge | Guide |
| 6 | Agents and integrations | Guide |
| 7 | Application and production | Guide |
| 8 | Security and governance | Guide |

## Getting started

Requires Node.js 22.23.4 or later.

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # checks types and content, then builds into dist/
```

## Where things live

| What | Where |
|---|---|
| Layer guides | `src/content/guides/<layer>.yaml` |
| Lessons | `src/content/lessons/<layer>/<lesson>.mdx` |
| Exercises | `src/components/LayerExercise.tsx`, `FoundationsExercises.tsx` |
| Journey: world, engine, stations and questions (GSAP) | `src/journey/` |
| Walkthroughs and the SaaS project | `src/components/walkthrough/` |
| Interactive details and other projects | `src/components/visual/` |
| Simulated projects (data) | `src/content/projects/*.yaml` |
| Format of a simulated project | `src/data/project-schema.ts` |
| Project simulator and preview apps | `src/components/simulator/` |
| List of projects | `src/data/projects.ts` |
| Glossary terms | `src/data/glossary.json` |
| Layers, their topics and key terms | `src/data/layers.json` |
| Path of one query | `src/data/query.ts` |
| Required fields for content | `src/content.config.ts` |

See [docs/plan.md](docs/plan.md) for how to add a lesson and for the roadmap.

## Tech stack

Astro, TypeScript, MDX, React and Tailwind CSS.

## Deployment

Every push to `main` runs `.github/workflows/deploy.yml`, which checks and builds the site, then uploads `dist` over FTPS to https://ai-anatomy.prowebsystems.rs.

The repository needs three Actions secrets (Settings > Secrets and variables > Actions): `FTP_SERVER`, `FTP_USERNAME` and `FTP_PASSWORD`. The FTP account should only have access to this site's folder.

## Access

The site is protected with HTTP basic authentication. Users are managed in cPanel under Directory Privacy > `ai-anatomy.prowebsystems.rs`. To remove the protection, turn it off in cPanel and delete the `cp:ppd` block from `public/.htaccess`.
