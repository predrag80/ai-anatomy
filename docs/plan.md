# Plan

## How we teach

Animation and interaction first, theory later. The journey sets the style for everything that follows.

- One building stands for the whole AI, and every floor is a layer. The same colours are used on the home page.
- AI robot Byte, the guide, carries the reader's question from floor to floor, so the reader sees how the layers connect.
- Every step has one or two short sentences, one thing to click and an animation that shows the essence of the process.
- Wrong clicks are allowed and get a friendly answer.
- No programming language on screen, except where it has a real role. Code in lessons is closed by default.
- Every step ends with "Ko šta radi" (who does what: people, Python, the model, the GPU) and three or four terms.
- System design is a separate section at `/system-design/`. Its three stories live in `src/journey/system/` and use the same rooms and engine.
- Layer stories live in `src/journey/stories/`, one file per layer, at `/stories/<layer>/`. A story is a row of rooms on one floor.

To add or change a step of the journey, edit `src/journey/stations.ts` and `info.ts`. A station is an async script: say something, wait for a click, animate, go on. `world.ts` holds the building and `questions.ts` the three questions.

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

A project is data, not code. `ProjectSimulator` draws it.

1. Copy `src/content/projects/midi-sequencer.yaml` and describe the parts, phases and steps. The build checks it against `src/data/project-schema.ts`.
2. Every step has the same shape: the engineer's prompt, what the AI does, the change in code, the engineer's check and, where it teaches something, a problem sent back to the AI.
3. `preview.kind` picks the running app beside the conversation. Add a new kind in `src/components/simulator/previews.ts`.

## Live AI, later

The same format is what the model will return, so the site never runs code written by the model.

1. A small server keeps the API key, limits requests and validates every answer against the schema.
2. The model first proposes a plan. After the reader approves it, steps arrive one by one.
3. Follow-up questions and changes, then an evaluation on about 20 different requests before release.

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
- [x] Animated journey through all layers, and a new home page
- [x] Animated stories for all eight layers
- [x] System design section with three animated stories
- [ ] System design practice: pick the parts yourself and see speed, cost and risk change
- [x] Key terms in every layer
- [x] Step-by-step walkthrough for Infrastructure
- [x] Projects section with the SaaS project
- [ ] Step-by-step walkthroughs for the other layers
- [x] Shared project format and simulator, with the MIDI app as the first example
- [x] Event-driven orders project
- [x] SaaS project moved to the shared format
- [x] Cookie factory project (computer vision) instead of the hospital reports
- [ ] Live AI that builds a project from the reader's request
- [ ] Python exercises in the browser (Pyodide)
- [ ] Detailed lessons for layers 2–8, in order
- [ ] Site-wide search (Pagefind) once there are more lessons
- [ ] Skills matrix: can explain, can build, can design
- [ ] Final project across all eight layers
