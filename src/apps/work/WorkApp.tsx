import type { JSX } from 'react';
import { usePortfolio } from '../../app/PortfolioContext';
import { workItems } from '../../data/work';
import styles from './WorkApp.module.css';

export function WorkApp(): JSX.Element {
  const { state, dispatch } = usePortfolio();

  return (
    <article className={styles.caseFile} aria-labelledby="work-title">
      {workItems.map((work, index) => {
        const WorkTitle = index === 0 && state.route.kind === 'work' ? 'h1' : 'h2';
        return (
          <section
            className={styles.catalogueEntry}
            data-testid={`work-entry-${work.id}`}
            key={work.id}
          >
            <header className={styles.header}>
              <p className={styles.index}>{`0${index + 1} / Professional work`}</p>
              <p className={styles.context}>{work.context}</p>
              <WorkTitle className={styles.title} id={index === 0 ? 'work-title' : undefined}>{work.title}</WorkTitle>
            </header>
            <div className={styles.summary}>
              <p className={styles.result}>{work.result}</p>
              <p>{work.ownership}</p>
              <button
                className={styles.entryAction}
                type="button"
                aria-label={`Open ${work.title} case study`}
                onClick={() => dispatch({ type: 'SELECT_WORK', workId: work.id })}
              >
                Open case study <span aria-hidden="true">→</span>
              </button>
            </div>
          </section>
        );
      })}
    </article>
  );
}
