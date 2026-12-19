import type { MetadataRoute } from 'next';

import { routing } from '@/i18n/routing';
import { PROJECT_SLUGS } from '@/shared/constants/project-slugs';
import { SITE_URL, localizedPath } from '@/shared/constants/site';

type Entry = MetadataRoute.Sitemap[number];

function entriesFor(
  path: string,
  changeFrequency: Entry['changeFrequency'],
  priority: number
): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(
    routing.locales.map((locale) => [
      locale,
      `${SITE_URL}${localizedPath(locale, path, routing.defaultLocale)}`,
    ])
  );

  return routing.locales.map((locale) => ({
    url: languages[locale],
    lastModified: new Date(),
    changeFrequency,
    priority,
    alternates: { languages },
  }));
}

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...entriesFor('/', 'monthly', 1),
    ...PROJECT_SLUGS.flatMap((slug) => entriesFor(`/projects/${slug}`, 'monthly', 0.8)),
  ];
}
