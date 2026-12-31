import { z } from 'astro/zod';

/**
 * The shared format of a simulated project. It is plain data on purpose: people write it as YAML today,
 * and an AI model can return the same structure later. The site only draws it.
 */
const option = z.object({ text: z.string().max(90), right: z.boolean().default(false), why: z.string().max(220) });
const code = z.object({
  path: z.string(),
  /** Lines may start with "+ " or "- " to show a change. */
  lines: z.string(),
});
const testRun = z.array(z.object({ name: z.string().max(70), ok: z.boolean() }));

/** The running app next to the conversation. Add a new kind here and in `simulator/previews.ts`. */
const preview = z.object({
  kind: z.enum(['sequencer', 'orders', 'support', 'inspector']),
});

const word = z.object({ name: z.string(), en: z.string().optional(), meaning: z.string().max(170) });

const step = z.object({
  title: z.string().max(60),
  /** Why this step comes now. */
  text: z.string().max(260),
  /** What the engineer asks the AI to do. */
  prompt: z.string().max(330),
  /** What the AI does, one short line per action. */
  work: z.array(z.string().max(80)).min(2).max(5),
  /** The AI's closing message. */
  result: z.string().max(200),
  /** Leave code out of every step to hide the code tab. */
  code: code.optional(),
  /** Parts that appear on the diagram in this step. */
  adds: z.array(z.string()).default([]),
  /** Parts a signal passes through, in order. */
  flow: z.array(z.string()).default([]),
  /** Features of the preview app that this step switches on, and the bug the AI leaves in, if any. */
  features: z.array(z.string()).default([]),
  bug: z.string().optional(),
  tests: testRun.optional(),
  /** What the engineer does to verify the result. */
  check: z.object({ task: z.string().max(220), options: z.array(option).min(2).max(4).optional() }),
  /** A problem found in the check, and the message that sends it back to the AI. */
  issue: z.object({ symptom: z.string().max(220), prompt: z.string().max(260), fix: z.string().max(260), code: code.optional(), tests: testRun.optional() }).optional(),
  roles: z.object({ ai: z.string().max(110), human: z.string().max(110) }),
  /** Who else does part of the work: Python, the queue, a database... */
  crew: z.array(z.object({ who: z.string().max(24), does: z.string().max(110) })).max(3).optional(),
  word: word.optional(),
  /** More terms from the same step. */
  words: z.array(word).max(3).optional(),
  engineer: z.string().max(420).optional(),
});

export const projectSchema = z.object({
  order: z.number().int(),
  title: z.string().max(60),
  summary: z.string().max(130),
  learn: z.string().max(130),
  color: z.string().regex(/^#[0-9a-f]{6}$/),
  brief: z.string().max(300),
  finish: z.string().max(300),
  note: z.string().max(200),
  preview,
  /** Diagram: up to three columns. Links should join neighbours. A third id removes the link once that part arrives. */
  parts: z.array(z.object({ id: z.string(), name: z.string().max(13), note: z.string().max(90), col: z.number().int().min(1).max(3), row: z.number().int().min(1).max(6) })),
  links: z.array(z.union([z.tuple([z.string(), z.string()]), z.tuple([z.string(), z.string(), z.string()])])),
  phases: z.array(z.object({ name: z.string().max(24), steps: z.array(step).min(1) })).min(2).max(7),
}).superRefine((p, ctx) => {
  const fail = (message: string) => ctx.addIssue({ code: 'custom', message });
  const ids = p.parts.map((x) => x.id);
  if (new Set(ids).size !== ids.length) fail('Part ids must be unique.');
  if (new Set(p.parts.map((x) => `${x.col}:${x.row}`)).size !== ids.length) fail('Two parts share the same place on the diagram.');
  for (const [a, b, until = a] of p.links) if (!ids.includes(a) || !ids.includes(b) || !ids.includes(until)) fail(`Link ${a} → ${b} names an unknown part.`);
  const added: string[] = [];
  for (const s of p.phases.flatMap((f) => f.steps)) {
    for (const id of s.adds) { if (!ids.includes(id)) fail(`"${s.title}" adds unknown part ${id}.`); added.push(id); }
    for (const id of s.flow) if (!added.includes(id)) fail(`"${s.title}" sends a signal through ${id} before it is added.`);
    if (s.check.options && s.check.options.filter((o) => o.right).length !== 1) fail(`"${s.title}" needs exactly one right option.`);
    if (s.bug && !s.issue) fail(`"${s.title}" has a bug but no issue that fixes it.`);
  }
  for (const id of ids) if (!added.includes(id)) fail(`Part ${id} is never added.`);
});

export type ProjectSpec = z.infer<typeof projectSchema>;
export type SimStep = ProjectSpec['phases'][number]['steps'][number];
