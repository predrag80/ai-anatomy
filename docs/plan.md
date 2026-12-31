# Plan

## Structure of a layer

Step-by-step walkthrough → key terms → projects → quiz → details → interview prep

- **Walkthrough:** one idea per screen: title, visual, two or three short sentences, next. Written for a reader who has never met the topic. Each scene has one obvious action and an everyday comparison where it helps. The technical side goes under "Kako to vidi inženjer".
- **Key terms:** exactly six per layer, set in `keyTerms` in `layers.json`.
- **Details:** interactive scenes with real numbers and the technical text, closed by default.

The Infrastructure layer is the pilot for this layout. The other layers still use the text layout.

## Making a layer step by step

1. Split every topic into steps with a single idea each. A hard topic, such as quantization, gets several.
2. Write the scenes and the `chapters` array in `src/components/walkthrough/<Layer>Walk.tsx`, using `kit.tsx` and `Walkthrough.tsx`.
3. Connect it in `src/pages/layers/[layer]/index.astro` and add a `caption` to every topic in the guide.

## Adding a project

1. Create its component. With `Walkthrough.tsx`, set `adds` on each step to name the part it adds to the product.
2. Add it to `src/data/projects.ts` with the exact number of steps, and render it in `src/pages/projects/[project].astro`.

## Adding a lesson

1. Copy `src/content/lessons/foundations/what-is-ai.mdx` into the folder of its layer.
2. Fill in the front matter. `order` is the position of the topic in `layers.json`.
3. Add new terms to `glossary.json` first. Use `dependsOn` for the terms a reader should know before them.
4. Write the three sections: basic (`Osnovno`), technical (`Tehnički`) and architectural (`Arhitektonski`).
5. Add at least one interactive exercise and a "common mistakes" section (`Česte greške`).
6. Run all code from the lesson and set the date in `reviewed`.
7. `npm run build` fails if interview prep, three quiz questions or three terms are missing.

Text shown on the site is written in Serbian. File names, code, comments and documentation are in English.

## Maintenance

Regulations and rankings change. In `src/content/guides/security.yaml`, check the EU AI Act dates, the status of the Serbian AI law and the edition of the OWASP list, then update `reviewed`.

## Roadmap

- [x] Site skeleton, layer map, query path and glossary
- [x] Guides for all nine layers: topics, example, interview prep, quiz and project
- [x] An interactive exercise in layers 1–8
- [x] All 7 lessons of the Foundations layer
- [x] Key terms in every layer
- [x] Step-by-step walkthrough for Infrastructure
- [x] Projects section with the SaaS project
- [ ] Step-by-step walkthroughs for the other layers
- [ ] More projects
- [ ] Python exercises in the browser (Pyodide)
- [ ] Detailed lessons for layers 2–8, in order
- [ ] Site-wide search (Pagefind) once there are more lessons
- [ ] Skills matrix: can explain, can build, can design
- [ ] Final project across all eight layers
