# Plan

## Structure of a layer

Lessons → real-world example → interview prep → quiz → project on GitHub

Every real-world example has the same parts: problem, solution, why this approach, and what can go wrong.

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
- [ ] Python exercises in the browser (Pyodide)
- [ ] Detailed lessons for layers 2–8, in order
- [ ] Site-wide search (Pagefind) once there are more lessons
- [ ] Skills matrix: can explain, can build, can design
- [ ] Final project across all eight layers
