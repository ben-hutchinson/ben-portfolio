import { useLayoutEffect, useRef, type JSX } from 'react';
import { usePortfolio } from '../../app/PortfolioContext';
import { ProjectMedia } from '../../components/ProjectMedia';
import { ProjectTrailer } from '../../components/ProjectTrailer';
import { Annot8CaseStudy } from './Annot8CaseStudy';
import { projects } from '../../data/projects';
import styles from './ProjectDetailApp.module.css';

export function ProjectDetailApp(): JSX.Element | null {
  const { state, dispatch } = usePortfolio();
  const detailRef = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const content = detailRef.current?.parentElement;
    detailRef.current?.scrollIntoView?.({ block: 'start' });
    if (content) content.scrollTop = 0;
  }, [state.activeProjectId]);
  const project = projects.find(({ id }) => id === state.activeProjectId);
  if (project === undefined) return null;

  return (
    <article ref={detailRef} className={styles.detail} aria-labelledby="project-detail-title" data-project-detail={project.id}>
      <button className={styles.back} type="button" aria-label="Back to projects" onClick={() => dispatch({ type: 'OPEN_APP', appId: 'projects' })}>← Back to projects</button>
      <header className={styles.header}>
        <p>Personal project / {project.category}</p>
        <h1 id="project-detail-title">{project.title}</h1>
      </header>
      <section className={styles.question}>
        <h2>{project.question}</h2>
        <p>{project.decision}</p>
        {project.id === 'trivialise' && (
          <figure className={styles.diagram}>
            <figcaption>Conceptual game flow</figcaption>
            <div>Phones <span>→</span> Game room <span>→</span> Shared display</div>
          </figure>
        )}
      </section>
      {project.image && (
        <figure className={styles.preview}>
          <a
            href={`${import.meta.env.BASE_URL}${project.image}`}
            target="_blank" rel="noopener noreferrer"
            aria-label={`View ${project.title} screenshot full size`}
          >
            <ProjectMedia key={project.id} project={project} />
          </a>
          {'imageCaption' in project && <figcaption>{project.imageCaption}</figcaption>}
        </figure>
      )}
      <ProjectTrailer key={`${project.id}-trailer`} project={project} />
      <div className={styles.evidence}>
        <section>
          <h2>Purpose &amp; system shape</h2>
          <p>{project.blurb}</p>
        </section>
        <section>
          <h2>Technologies</h2>
          <ul>{project.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>
        </section>
      </div>
      {project.id === 'annot8' && <Annot8CaseStudy />}
      {'nextSteps' in project && (
        <section className={styles.planned}>
          <h2>Planned work</h2>
          <p>{project.nextSteps}</p>
        </section>
      )}
      {project.links.length > 0 && (
        <footer className={styles.actions} aria-label={`${project.title} links`}>
          {project.links.map((link) => <a aria-label={link.label} href={link.href} target="_blank" rel="noreferrer noopener" key={`${link.label}-${link.href}`}>{link.label} ↗</a>)}
        </footer>
      )}
    </article>
  );
}
