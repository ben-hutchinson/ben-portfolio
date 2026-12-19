import { useLayoutEffect, useRef, type JSX } from 'react';
import { usePortfolio } from '../../app/PortfolioContext';
import { ProjectMedia } from '../../components/ProjectMedia';
import type { ProjectId } from '../../data/models';
import { projects } from '../../data/projects';
import { UtilityIcon } from '../../shell/UtilityIcon';
import styles from './ProjectsApp.module.css';

export function ProjectsApp({ returnProjectId }: { readonly returnProjectId?: ProjectId | null }): JSX.Element {
  const { state, dispatch } = usePortfolio();
  const RouteHeading = state.route.kind === 'projects' ? 'h1' : 'h2';
  const returnButton = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    returnButton.current?.focus({ preventScroll: true });
    returnButton.current?.scrollIntoView?.({ block: 'nearest' });
  }, [returnProjectId]);

  return (
    <article className={styles.catalogue} aria-labelledby="projects-title">
      <header className={styles.header}>
        <RouteHeading id="projects-title">Engineering projects</RouteHeading>
        <p>Personal systems / {String(projects.length).padStart(2, '0')}</p>
      </header>
      {projects.map((project, index) => {
        const featured = index === 0;
        return (
          <section
            className={featured ? styles.featured : styles.row}
            data-testid={`project-entry-${project.id}`}
            data-featured={featured || undefined}
            key={project.id}
          >
            <div className={styles.copy}>
              <p className={styles.index}>{String(index + 1).padStart(2, '0')}{featured && ` / ${project.category}`}</p>
              <h2>{project.title}</h2>
              <p className={styles.summary}>{project.summary}</p>
              <div className={styles.actions}>
                <button
                  className={styles.open}
                  type="button"
                  aria-label={`Open ${project.title} case study`}
                  ref={returnProjectId === project.id ? returnButton : null}
                  onClick={() => dispatch({ type: 'SELECT_PROJECT', projectId: project.id })}
                >
                  {featured ? 'Open case study' : 'Open'} <span aria-hidden="true">→</span>
                </button>
                {'repositoryUrl' in project && (
                  <a
                    href={project.repositoryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`View ${project.title} on GitHub`}
                  >
                    <UtilityIcon kind="github" />
                  </a>
                )}
              </div>
            </div>
            {featured && (
              <a className={styles.media}
                href={`${import.meta.env.BASE_URL}${project.image}`}
                target="_blank" rel="noopener noreferrer"
                aria-label={`View ${project.title} screenshot full size`}
              >
                <ProjectMedia project={project} />
              </a>
            )}
          </section>
        );
      })}
    </article>
  );
}
