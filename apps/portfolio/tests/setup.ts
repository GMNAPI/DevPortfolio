import '@testing-library/jest-dom';
import { cleanup } from '@testing-library/react';
import { createElement, type AnchorHTMLAttributes } from 'react';
import { afterEach, vi } from 'vitest';

// next-intl navigation depends on the Next.js router, unavailable in jsdom.
// Locale-aware Link renders as a plain anchor; tests can override with their own vi.mock.
vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) =>
    createElement('a', { href, ...props }),
  redirect: vi.fn(),
  usePathname: vi.fn(() => '/'),
  useRouter: vi.fn(() => ({ push: vi.fn(), replace: vi.fn() })),
}));

// Cleanup after each test case
afterEach(() => {
  cleanup();
});
