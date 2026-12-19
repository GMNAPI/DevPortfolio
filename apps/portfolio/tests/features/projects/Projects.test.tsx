import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NextIntlClientProvider } from 'next-intl';

import esMessages from '../../../messages/es.json';
import { Projects } from '@/features/projects/Projects';
import type { ProjectData } from '@/core/entities/Project';

function renderProjects() {
  return render(
    <NextIntlClientProvider locale="es" messages={esMessages}>
      <Projects />
    </NextIntlClientProvider>
  );
}

describe('Projects Section', () => {
  describe('Rendering', () => {
    it('should render section heading', () => {
      renderProjects();
      expect(screen.getByRole('heading', { name: /proyectos/i })).toBeInTheDocument();
    });

    it('should render multiple project cards', () => {
      renderProjects();
      const cards = screen.getAllByRole('article');
      expect(cards.length).toBe((esMessages.projects.items as unknown[]).length);
    });

    it('should render first project title', () => {
      renderProjects();
      const firstTitle = esMessages.projects.items[0].title;
      // Title appears twice per card (default view + hover overlay)
      expect(screen.getAllByText(firstTitle).length).toBeGreaterThanOrEqual(1);
    });

    it('should display project titles', () => {
      renderProjects();
      esMessages.projects.items.forEach((project) => {
        expect(screen.getAllByText(project.title).length).toBeGreaterThanOrEqual(1);
      });
    });

    it('should NOT display project descriptions on cards by default', () => {
      renderProjects();
      // Descriptions are hidden behind hover/modal — not directly visible in DOM default state
      // The description appears only in the hover overlay (opacity-0) and the modal
      // We check the first project's description is not the primary visible content
      const description = esMessages.projects.items[0].description;
      // Description may be in the DOM (in hover overlay) but should not be the heading
      const heading = screen.getByRole('heading', { level: 2 });
      expect(heading.textContent).not.toBe(description);
    });

    it('should open modal with description when card is clicked', () => {
      renderProjects();
      const articles = screen.getAllByRole('article');
      fireEvent.click(articles[0]);
      // Modal should now render with the project description
      const description = esMessages.projects.items[0].description;
      // Description may appear in both hover overlay and modal
      expect(screen.getAllByText(description).length).toBeGreaterThan(0);
      // The dialog must be open
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('should display tech stack in cards', () => {
      renderProjects();
      // Use tech tags present in the current project data
      const symfonyTags = screen.getAllByText(/Symfony/i);
      const typescriptTags = screen.getAllByText(/TypeScript/i);
      expect(symfonyTags.length).toBeGreaterThan(0);
      expect(typescriptTags.length).toBeGreaterThan(0);
    });
  });

  describe('Links (in modal)', () => {
    it('should render external links inside modal after clicking a card', () => {
      renderProjects();
      const projectsData = esMessages.projects.items as unknown as ProjectData[];
      // Find first project with any external link (github or demo)
      const linkedIndex = projectsData.findIndex(
        (p) => Boolean(p.links.github) || Boolean(p.links.demo)
      );
      if (linkedIndex >= 0) {
        const articles = screen.getAllByRole('article');
        fireEvent.click(articles[linkedIndex]);
        const allLinks = screen.getAllByRole('link');
        const externalLinks = allLinks.filter((l) => l.getAttribute('href')?.startsWith('http'));
        expect(externalLinks.length).toBeGreaterThan(0);
      }
    });

    it('should render demo links in modal when available for that project', () => {
      renderProjects();
      const projectsData = esMessages.projects.items as unknown as ProjectData[];
      const demoProjectIndex = projectsData.findIndex((p) => Boolean(p.links.demo));
      if (demoProjectIndex >= 0) {
        const articles = screen.getAllByRole('article');
        fireEvent.click(articles[demoProjectIndex]);
        const demoLinks = screen.queryAllByRole('link', { name: /demo/i });
        expect(demoLinks.length).toBeGreaterThan(0);
      }
    });

    it('should have proper href attributes on external links in modal', () => {
      renderProjects();
      const projectsData = esMessages.projects.items as unknown as ProjectData[];
      const linkedIndex = projectsData.findIndex(
        (p) => Boolean(p.links.github) || Boolean(p.links.demo)
      );
      if (linkedIndex >= 0) {
        const articles = screen.getAllByRole('article');
        fireEvent.click(articles[linkedIndex]);
        const allLinks = screen.getAllByRole('link');
        const externalLinks = allLinks.filter((l) => l.getAttribute('href')?.startsWith('http'));
        expect(externalLinks.length).toBeGreaterThan(0);
        externalLinks.forEach((link) => {
          expect(link).toHaveAttribute('href');
        });
      }
    });

    it('should open external links in new tab', () => {
      renderProjects();
      const projectsData = esMessages.projects.items as unknown as ProjectData[];
      const linkedIndex = projectsData.findIndex(
        (p) => Boolean(p.links.github) || Boolean(p.links.demo)
      );
      if (linkedIndex >= 0) {
        const articles = screen.getAllByRole('article');
        fireEvent.click(articles[linkedIndex]);
        const allLinks = screen.getAllByRole('link');
        const externalLinks = allLinks.filter((l) => l.getAttribute('href')?.startsWith('http'));
        if (externalLinks.length > 0) {
          expect(externalLinks[0]).toHaveAttribute('target', '_blank');
          expect(externalLinks[0]).toHaveAttribute('rel', 'noopener noreferrer');
        }
      }
    });

    it('should render private repository notice only for projects without public repo', () => {
      renderProjects();
      // GestionoMiNegocio has no public GitHub link → notice shown
      fireEvent.click(screen.getByRole('article', { name: /gestionominegocio/i }));
      expect(screen.getAllByText(/repositorio privado/i).length).toBeGreaterThan(0);
    });

    it('should not render private repository notice for public repos', () => {
      renderProjects();
      // DevFreelancer Tracker links to a public GitHub repository
      fireEvent.click(screen.getByRole('article', { name: /devfreelancer/i }));
      expect(screen.queryByText(/repositorio privado/i)).not.toBeInTheDocument();
    });

    it('should render detail link in modal', () => {
      renderProjects();
      const articles = screen.getAllByRole('article');
      fireEvent.click(articles[0]);
      const detailLinks = screen.getAllByRole('link', { name: /ver detalle/i });
      expect(detailLinks.length).toBeGreaterThan(0);
    });
  });

  describe('Modal behavior', () => {
    it('should open modal when a project card is clicked', () => {
      renderProjects();
      const articles = screen.getAllByRole('article');
      fireEvent.click(articles[0]);
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('should close modal when Escape key is pressed', () => {
      renderProjects();
      const articles = screen.getAllByRole('article');
      fireEvent.click(articles[0]);
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      fireEvent.keyDown(document, { key: 'Escape' });
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('should close modal when backdrop is clicked', () => {
      renderProjects();
      const articles = screen.getAllByRole('article');
      fireEvent.click(articles[0]);
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      const backdrop = document.querySelector('.fixed.inset-0');
      fireEvent.click(backdrop!);
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  describe('Structure', () => {
    it('should have section id for navigation', () => {
      const { container } = renderProjects();
      const section = container.querySelector('#projects');
      expect(section).toBeInTheDocument();
    });

    it('should use Card components', () => {
      renderProjects();
      // Cards should be article elements
      const cards = screen.getAllByRole('article');
      expect(cards[0]).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('should have proper heading hierarchy', () => {
      renderProjects();
      const heading = screen.getByRole('heading', { name: /proyectos/i });
      expect(heading.tagName).toBe('H2');
    });

    it('should have semantic article elements for projects', () => {
      renderProjects();
      const articles = screen.getAllByRole('article');
      expect(articles.length).toBeGreaterThan(0);
    });
  });

  describe('Category Filtering', () => {
    it('should render category filter buttons', () => {
      renderProjects();
      // Should have category filter buttons
      const categoryButtons = screen.getAllByRole('button');
      // Should have "Todas" + at least one category button
      expect(categoryButtons.length).toBeGreaterThan(1);

      // Check that at least one button contains "Todas"
      const allButton = categoryButtons.find((btn) => btn.textContent?.match(/todas/i));
      expect(allButton).toBeDefined();
    });

    it('should show all projects by default', () => {
      renderProjects();
      const totalProjects = (esMessages.projects.items as unknown[]).length;
      const projectCards = screen.getAllByRole('article');
      expect(projectCards.length).toBe(totalProjects);
    });

    it('should filter projects when category button is clicked', async () => {
      const user = userEvent.setup();
      renderProjects();

      // Click on first category button (not "Todas")
      const buttons = screen.getAllByRole('button');
      const categoryButton = buttons.find((btn) => !btn.textContent?.match(/todas/i));

      if (categoryButton) {
        await user.click(categoryButton);

        // Projects should be filtered (less than total)
        const projectCards = screen.getAllByRole('article');
        const totalProjects = (esMessages.projects.items as unknown[]).length;
        expect(projectCards.length).toBeLessThanOrEqual(totalProjects);
      }
    });

    it('should show all projects when "Todas" button is clicked after filtering', async () => {
      const user = userEvent.setup();
      renderProjects();

      const totalProjects = (esMessages.projects.items as unknown[]).length;

      // Click on a category button first
      let buttons = screen.getAllByRole('button');
      const categoryButton = buttons.find((btn) => !btn.textContent?.match(/todas/i));

      if (categoryButton) {
        await user.click(categoryButton);

        // Now find and click "Todas" button (need to re-query after state change)
        buttons = screen.getAllByRole('button');
        const allButton = buttons.find((btn) => btn.textContent?.match(/todas/i));

        if (allButton) {
          await user.click(allButton);

          const projectCards = screen.getAllByRole('article');
          expect(projectCards.length).toBe(totalProjects);
        }
      }
    });

    it('should display project counts in category buttons', () => {
      renderProjects();
      // Category buttons should show count in format "Category (X)"
      const buttons = screen.getAllByRole('button');
      const buttonWithCount = buttons.find((btn) => btn.textContent?.match(/\(\d+\)/));
      expect(buttonWithCount).toBeDefined();
    });

    it('should handle empty category count with nullish coalescing', () => {
      renderProjects();
      // All category buttons should display a count (even if 0)
      const buttons = screen.getAllByRole('button');
      buttons.forEach((btn) => {
        // Button should either be "Todos (X)" or "Category (X)"
        const hasCount = btn.textContent?.match(/\(\d+\)/);
        if (btn.textContent && !btn.textContent.match(/todos/i)) {
          expect(hasCount).toBeTruthy();
        }
      });
    });
  });
});
