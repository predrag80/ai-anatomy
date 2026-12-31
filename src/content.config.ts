import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { projectSchema } from './data/project-schema';

const layers = defineCollection({
  loader: file('src/data/layers.json'),
  schema: z.object({
    number: z.number().int().min(0).max(8),
    name: z.string(),
    color: z.string().regex(/^#[0-9a-f]{6}$/i),
    bodyPart: z.string(),
    question: z.string(),
    description: z.string(),
    topics: z.array(z.string()).min(3),
    example: z.string(),
    project: z.string(),
    keyTerms: z.array(reference('terms')).length(6),
  }),
});

const terms = defineCollection({
  loader: file('src/data/glossary.json'),
  schema: z.object({
    sr: z.string(),
    en: z.string(),
    layer: reference('layers'),
    definition: z.string().max(260),
    dependsOn: z.array(reference('terms')).default([]),
    language: z.string().optional(),
  }),
});

const interview = z.object({
  question: z.string(),
  short: z.string(),
  long: z.string(),
  weak: z.string(),
  whyWeak: z.string(),
  followUps: z.array(z.object({ question: z.string(), answer: z.string() })).min(2),
});

const quiz = z
  .array(
    z
      .object({
        question: z.string(),
        options: z.array(z.string()).min(3),
        correct: z.number().int().min(0),
        explanation: z.string(),
      })
      .refine((k) => k.correct < k.options.length, 'correct must be the index of an existing option (from 0)'),
  )
  .min(3);

// Guide to a whole layer: every topic in brief, a real-world example, interview prep, a quiz and a project.
const guides = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/guides' }),
  schema: z.object({
    reviewed: z.coerce.date(),
    // caption is the short text under the visual; it is required for layers with visual scenes.
    topics: z.array(z.object({ caption: z.string().max(220).optional(), explanation: z.string(), technical: z.string(), pitfall: z.string() })),
    example: z.object({ problem: z.string(), solution: z.string(), rationale: z.string(), risk: z.string() }),
    interview,
    quiz,
    project: z.array(z.string()).min(3),
  }),
});

// A lesson without interview prep, a quiz or terms fails the build.
const lessons = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/lessons' }),
  schema: z.object({
    title: z.string(),
    layer: reference('layers'),
    order: z.number().int().positive(),
    definition: z.string(),
    reviewed: z.coerce.date(),
    terms: z.array(reference('terms')).min(3),
    interview,
    quiz,
  }),
});

const projects = defineCollection({ loader: glob({ pattern: '*.yaml', base: './src/content/projects' }), schema: projectSchema });

export const collections = { layers, terms, guides, lessons, projects };
