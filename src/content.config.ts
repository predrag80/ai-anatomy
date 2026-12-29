import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

const slojevi = defineCollection({
  loader: file('src/data/slojevi.json'),
  schema: z.object({
    broj: z.number().int().min(0).max(8),
    naziv: z.string(),
    boja: z.string().regex(/^#[0-9a-f]{6}$/i),
    uTelu: z.string(),
    pitanje: z.string(),
    opis: z.string(),
    teme: z.array(z.string()).min(3),
    primer: z.string(),
    projekat: z.string(),
  }),
});

const pojmovi = defineCollection({
  loader: file('src/data/pojmovi.json'),
  schema: z.object({
    sr: z.string(),
    en: z.string(),
    sloj: reference('slojevi'),
    definicija: z.string().max(260),
    oslanja: z.array(reference('pojmovi')).default([]),
    jezik: z.string().optional(),
  }),
});

// Lekcija bez intervjua, kviza ili pojmova ne prolazi build.
const lekcije = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/lekcije' }),
  schema: z.object({
    naslov: z.string(),
    sloj: reference('slojevi'),
    redosled: z.number().int().positive(),
    definicija: z.string(),
    provereno: z.coerce.date(),
    pojmovi: z.array(reference('pojmovi')).min(3),
    intervju: z.object({
      pitanje: z.string(),
      kratko: z.string(),
      detaljno: z.string(),
      slab: z.string(),
      zastoSlab: z.string(),
      potpitanja: z.array(z.object({ pitanje: z.string(), odgovor: z.string() })).min(2),
    }),
    kviz: z
      .array(
        z
          .object({
            pitanje: z.string(),
            opcije: z.array(z.string()).min(3),
            tacan: z.number().int().min(0),
            objasnjenje: z.string(),
          })
          .refine((k) => k.tacan < k.opcije.length, 'tacan mora biti redni broj postojeće opcije (od 0)'),
      )
      .min(3),
  }),
});

export const collections = { slojevi, pojmovi, lekcije };
