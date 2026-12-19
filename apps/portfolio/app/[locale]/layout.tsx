import type { Metadata } from 'next';
import { JetBrains_Mono } from 'next/font/google';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import '../globals.css';
import { Providers } from './providers';
import { Navigation } from '@/shared/components/layout/Navigation';
import { Footer } from '@/shared/components/layout/Footer';
import { personalInfo } from '@/shared/constants/personal';
import { routing } from '@/i18n/routing';
import { SITE_URL } from '@/shared/constants/site';

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'metadata' });

  const ogLocaleMap: Record<string, string> = {
    es: 'es_ES',
    en: 'en_US',
  };

  const canonicalUrl = locale === 'es' ? '/' : `/${locale}`;
  const title = t('title', { name: personalInfo.name });
  const description = t('description');
  const keywords = t.raw('keywords') as string[];

  return {
    title: {
      default: title,
      template: `%s | ${personalInfo.name}`,
    },
    description,
    keywords,
    authors: [
      {
        name: personalInfo.name,
        url: personalInfo.social.github,
      },
    ],
    creator: personalInfo.name,
    publisher: personalInfo.name,
    metadataBase: new URL(SITE_URL),
    alternates: {
      canonical: canonicalUrl,
      languages: {
        es: '/',
        en: '/en',
      },
    },
    openGraph: {
      type: 'website',
      locale: ogLocaleMap[locale] || 'es_ES',
      url: canonicalUrl,
      title,
      description,
      siteName: personalInfo.name,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      creator: personalInfo.social.twitter
        ? `@${new URL(personalInfo.social.twitter).pathname.slice(1)}`
        : undefined,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    verification: {
      // TODO: Add Google Search Console verification code when site is deployed
      google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION,
    },
    category: 'technology',
    classification: 'Portfolio Personal',
    other: {
      'application-name': `${personalInfo.name} Portfolio`,
      'apple-mobile-web-app-title': personalInfo.name,
      'apple-mobile-web-app-capable': 'yes',
      'apple-mobile-web-app-status-bar-style': 'default',
    },
  };
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;

  // Ensure the incoming `locale` is valid
  if (!routing.locales.includes(locale as any)) {
    notFound();
  }

  // Get messages for the current locale
  const messages = await getMessages();

  return (
    <html lang={locale} suppressHydrationWarning className={jetbrainsMono.variable}>
      <body>
        <NextIntlClientProvider messages={messages}>
          <Providers>
            <Navigation />
            <main className="pt-16">{children}</main>
            <Footer />
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
