import { describe, it, expect } from 'vitest';

import robots from '@/app/robots';
import sitemap from '@/app/sitemap';
import { PROJECT_SLUGS } from '@/shared/constants/project-slugs';
import { SITE_URL, localizedPath } from '@/shared/constants/site';

describe('SITE_URL', () => {
  it('defaults to the production host', () => {
    expect(SITE_URL).toBe('https://desenvolupadormaster.vercel.app');
  });
});

describe('localizedPath', () => {
  it('omits the prefix for the default locale', () => {
    expect(localizedPath('es', '/', 'es')).toBe('/');
    expect(localizedPath('es', '/projects/x', 'es')).toBe('/projects/x');
  });

  it('prefixes other locales', () => {
    expect(localizedPath('en', '/', 'es')).toBe('/en');
    expect(localizedPath('en', '/projects/x', 'es')).toBe('/en/projects/x');
  });
});

describe('sitemap', () => {
  const entries = sitemap();
  const urls = entries.map((entry) => entry.url);

  it('lists home and every project in both locales on the site host', () => {
    expect(entries).toHaveLength(2 * (1 + PROJECT_SLUGS.length));
    expect(urls).toContain(`${SITE_URL}/`);
    expect(urls).toContain(`${SITE_URL}/en`);
    for (const slug of PROJECT_SLUGS) {
      expect(urls).toContain(`${SITE_URL}/projects/${slug}`);
      expect(urls).toContain(`${SITE_URL}/en/projects/${slug}`);
    }
  });

  it('has no fragment URLs and only the site host', () => {
    for (const url of urls) {
      expect(url).not.toContain('#');
      expect(url.startsWith(SITE_URL)).toBe(true);
    }
  });

  it('declares language alternates', () => {
    expect(entries[0].alternates?.languages).toEqual({
      es: `${SITE_URL}/`,
      en: `${SITE_URL}/en`,
    });
  });
});

describe('robots', () => {
  it('points the sitemap at the site host', () => {
    expect(robots().sitemap).toBe(`${SITE_URL}/sitemap.xml`);
  });
});
