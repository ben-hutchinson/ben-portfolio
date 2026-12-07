import { usePortfolio } from '../app/PortfolioContext';
import { Dock } from './Dock';
import { Desktop } from './Desktop';
import { LiveRegion } from './LiveRegion';
import { MenuBar } from './MenuBar';
import styles from './PortfolioShell.module.css';

export function PortfolioShell() {
  const { state } = usePortfolio();
  const expandedSection = state.maximizedAppId === 'work' || state.maximizedAppId === 'projects';

  return (
    <div className={styles.frame} data-expanded-section={expandedSection || undefined}>
      <header className={styles.header}>
        <MenuBar />
      </header>
      <main className={styles.main} id="main-content" tabIndex={-1}>
        <Desktop expandedSection={expandedSection} />
      </main>
      <footer className={styles.footer}>
        <Dock />
      </footer>
      <LiveRegion />
    </div>
  );
}
