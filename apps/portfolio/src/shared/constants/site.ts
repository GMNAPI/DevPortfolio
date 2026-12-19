/**
 * Site URL
 *
 * Host canónico del portfolio. Se usa en metadata (canonical, Open Graph, hreflang),
 * sitemap y robots. `NEXT_PUBLIC_SITE_URL` permite sobrescribirlo (p. ej. dominio propio).
 */

const DEFAULT_SITE_URL = 'https://desenvolupadormaster.vercel.app';

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, '');

/**
 * Ruta pública de una página para un locale, respetando `localePrefix: 'as-needed'`
 * (el locale por defecto no lleva prefijo).
 */
export function localizedPath(locale: string, path: string, defaultLocale: string): string {
  const normalized = path === '/' ? '' : path;
  if (locale === defaultLocale) {
    return normalized || '/';
  }
  return `/${locale}${normalized}`;
}
