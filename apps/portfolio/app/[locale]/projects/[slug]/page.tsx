import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';

import { Project, type ProjectData } from '@/core/entities/Project';
import {
  getProjectDetail,
  type ProjectDetailContent,
} from '@/features/projects/utils/projectDetail';
import { Link } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { personalInfo } from '@/shared/constants/personal';
import { PROJECT_SLUGS } from '@/shared/constants/project-slugs';

interface ProjectDetailPageProps {
  params: Promise<{ slug: string; locale: string }>;
}

export async function generateStaticParams() {
  // Generate static params for all locale + slug combinations
  // This runs at build time without request context, so we use constants
  const params: { locale: string; slug: string }[] = [];

  for (const locale of routing.locales) {
    for (const slug of PROJECT_SLUGS) {
      params.push({ locale, slug });
    }
  }

  return params;
}

async function findProject(locale: string, slug: string) {
  const t = await getTranslations({ locale, namespace: 'projects' });
  const projectsData = t.raw('items') as ProjectData[];
  const projectData = projectsData.find((project) => (project.detailSlug ?? project.id) === slug);
  return { t, projectData };
}

export async function generateMetadata({ params }: ProjectDetailPageProps): Promise<Metadata> {
  const { slug, locale } = await params;
  const { projectData } = await findProject(locale, slug);

  if (!projectData) {
    return {};
  }

  const path = `/projects/${slug}`;
  const canonical = locale === routing.defaultLocale ? path : `/${locale}${path}`;

  return {
    title: projectData.title,
    description: projectData.description,
    alternates: {
      canonical,
      languages: Object.fromEntries(
        routing.locales.map((l) => [l, l === routing.defaultLocale ? path : `/${l}${path}`])
      ),
    },
    openGraph: {
      type: 'article',
      url: canonical,
      title: projectData.title,
      description: projectData.description,
    },
  };
}

export default async function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const { slug, locale } = await params;
  const { t, projectData } = await findProject(locale, slug);

  if (!projectData) {
    notFound();
  }

  const project = new Project(projectData);
  const details = t.raw('details') as Record<string, ProjectDetailContent> | undefined;
  const detail = getProjectDetail(details, slug);

  return (
    <section className="min-h-screen bg-background py-20 px-6">
      <div className="mx-auto max-w-4xl space-y-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-foreground-secondary hover:text-accent"
        >
          {t('detailPage.back')}
        </Link>

        <header className="space-y-4">
          <p className="text-sm uppercase tracking-[0.3em] text-accent/80">
            {detail ? project.categoryId.replace(/-/g, ' ') : t('detailPage.preparingLabel')}
          </p>
          <h1 className="text-4xl font-bold text-foreground">{project.title}</h1>
          <p className="text-lg text-foreground-secondary">{project.description}</p>
        </header>

        {detail ? (
          <>
            {detail.metrics && detail.metrics.length > 0 && (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {detail.metrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-xl border border-border bg-background-secondary/40 p-4 text-center"
                  >
                    <p className="text-2xl font-bold text-foreground">{metric.value}</p>
                    <p className="text-xs uppercase tracking-wide text-foreground-secondary">
                      {metric.label}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <article className="space-y-8">
              {detail.sections.map((item) => (
                <div key={item.heading} className="space-y-2">
                  <h2 className="text-2xl font-semibold text-foreground">{item.heading}</h2>
                  <p className="leading-relaxed text-foreground-secondary">{item.body}</p>
                </div>
              ))}
            </article>

            <div className="flex flex-wrap gap-3 text-sm text-foreground-secondary/90">
              {project.tech.map((tech) => (
                <span
                  key={tech}
                  className="rounded-full border border-border px-3 py-1 text-xs font-mono text-foreground-secondary"
                >
                  {tech}
                </span>
              ))}
            </div>
          </>
        ) : (
          <article className="space-y-6 rounded-xl border border-border bg-background-secondary/40 p-6 shadow-sm">
            <p className="text-sm text-foreground-secondary">{t('detailPage.preparingText')}</p>
            <div className="flex flex-wrap gap-3 text-sm text-foreground-secondary/90">
              <span className="rounded-full border border-border bg-background px-3 py-1 font-mono text-xs uppercase tracking-wide">
                {project.categoryId.replace(/-/g, ' ')}
              </span>
              {project.tech.map((tech) => (
                <span
                  key={tech}
                  className="rounded-full border border-border px-3 py-1 text-xs font-mono text-foreground-secondary"
                >
                  {tech}
                </span>
              ))}
            </div>
          </article>
        )}

        <div className="space-y-3 rounded-xl border border-accent/40 bg-accent/5 p-6 text-sm text-foreground-secondary">
          <p className="flex items-center gap-2 font-medium text-accent">
            <span aria-hidden="true">{project.links.github ? '</>' : '🔒'}</span>
            {project.links.github ? t('detailPage.sourceTitle') : t('detailPage.privateTitle')}
          </p>
          <p>
            {t.rich(project.links.github ? 'detailPage.sourceText' : 'detailPage.privateText', {
              link: (chunks) => (
                <a
                  href={project.links.github ?? personalInfo.social.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent underline-offset-2 hover:underline"
                >
                  {chunks}
                </a>
              ),
            })}
          </p>
        </div>
      </div>
    </section>
  );
}
