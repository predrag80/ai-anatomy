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

const intervju = z.object({
  pitanje: z.string(),
  kratko: z.string(),
  detaljno: z.string(),
  slab: z.string(),
  zastoSlab: z.string(),
  potpitanja: z.array(z.object({ pitanje: z.string(), odgovor: z.string() })).min(2),
});

const kviz = z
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
  .min(3);

// Vodič kroz ceo sloj: sve teme ukratko, primer iz realnog sveta, intervju, kviz i projekat.
const vodici = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/vodici' }),
  schema: z.object({
    provereno: z.coerce.date(),
    teme: z.array(z.object({ kako: z.string(), tehnicki: z.string(), greska: z.string() })),
    primer: z.object({ problem: z.string(), resenje: z.string(), zasto: z.string(), rizik: z.string() }),
    intervju,
    kviz,
    projekat: z.array(z.string()).min(3),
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
    intervju,
    kviz,
  }),
});

export const collections = { slojevi, pojmovi, vodici, lekcije };
