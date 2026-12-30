# Plan

## Structure of a layer

Key terms → visual topics → real-world project → try it yourself → interview prep → quiz

- **Key terms:** exactly six per layer, set in `keyTerms` in `layers.json`. The reader can hide the definitions to practise.
- **Topics:** a visual comes first, with one short caption below it (`caption` in the guide). Longer text goes under "Saznaj više".
- **Real-world project:** a short brief, then phases. Each plus adds one part to the diagram, some phases ask for a decision, and the finished system can be run. The run includes one mistake the reader has to find. Built with `ProjectBuilder.tsx`.
- **Try it yourself:** visual instructions for the reader's own computer, with fields for their results.

The Infrastructure layer is the pilot for this layout. The other layers have key terms but still use the text layout.

## Making a layer visual

1. Add a `caption` to every topic in the layer's guide.
2. Build the scenes, the real-world project and the hands-on part in `src/components/visual/`. Use `player.tsx` for playback; it doesn't autoplay when the reader prefers reduced motion.
3. Connect them in `src/pages/layers/[layer]/index.astro`.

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
- [x] Visual layout for Infrastructure
- [ ] Visual layout for the other layers
- [ ] Python exercises in the browser (Pyodide)
- [ ] Detailed lessons for layers 2–8, in order
- [ ] Site-wide search (Pagefind) once there are more lessons
- [ ] Skills matrix: can explain, can build, can design
- [ ] Final project across all eight layers
