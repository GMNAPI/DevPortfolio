import { ImageResponse } from 'next/og';
import { getTranslations } from 'next-intl/server';

import { personalInfo } from '@/shared/constants/personal';
import { SITE_URL } from '@/shared/constants/site';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = `${personalInfo.name} — Portfolio`;

type Params = { locale: string };

export default async function OpenGraphImage({ params }: { params: Params | Promise<Params> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'personal' });
  const host = new URL(SITE_URL).host;

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '72px 80px',
        background: '#1c1917',
        color: '#fafaf9',
      }}
    >
      <div style={{ display: 'flex', fontSize: 28, color: '#e88556' }}>{'>_ ' + host}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        <div style={{ display: 'flex', fontSize: 76, fontWeight: 700 }}>{personalInfo.name}</div>
        <div style={{ display: 'flex', fontSize: 34, color: '#d6d3d1', lineHeight: 1.35 }}>
          {t('tagline')}
        </div>
      </div>
      <div style={{ display: 'flex', fontSize: 26, color: '#a8a29e' }}>
        {`${t('location.city')}, ${t('location.country')}`}
      </div>
    </div>,
    size
  );
}
