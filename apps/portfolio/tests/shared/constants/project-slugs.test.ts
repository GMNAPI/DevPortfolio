import { describe, it, expect } from 'vitest';

import enMessages from '../../../messages/en.json';
import esMessages from '../../../messages/es.json';
import { PROJECT_SLUGS } from '@/shared/constants/project-slugs';

type Item = {
  id: string;
  detailSlug?: string;
  tech: string[];
  links: Record<string, string | undefined>;
};

const locales = { es: esMessages, en: enMessages } as const;

describe('project data integrity', () => {
  for (const [locale, messages] of Object.entries(locales)) {
    const items = messages.projects.items as Item[];
    const details = messages.projects.details as Record<string, unknown>;

    it(`${locale}: every slug has a card`, () => {
      const ids = items.map((item) => item.detailSlug ?? item.id);
      expect([...ids].sort()).toEqual([...PROJECT_SLUGS].sort());
    });

    it(`${locale}: has no duplicated project ids`, () => {
      const ids = items.map((item) => item.id);
      expect(new Set(ids).size).toBe(ids.length);
    });

    it(`${locale}: every detail page belongs to a known slug`, () => {
      for (const key of Object.keys(details)) {
        expect(PROJECT_SLUGS).toContain(key);
      }
    });
  }

  it('es and en share links and tech count for each project', () => {
    const byId = (list: Item[]) => Object.fromEntries(list.map((item) => [item.id, item]));
    const es = byId(esMessages.projects.items as Item[]);
    const en = byId(enMessages.projects.items as Item[]);
    for (const id of Object.keys(es)) {
      // Tech labels may be translated (e.g. "API REST" / "REST API"), so only the count must match
      expect(en[id].tech).toHaveLength(es[id].tech.length);
      expect(en[id].links).toEqual(es[id].links);
    }
  });

  it('es and en define the same detail pages', () => {
    expect(Object.keys(enMessages.projects.details).sort()).toEqual(
      Object.keys(esMessages.projects.details).sort()
    );
  });
});
