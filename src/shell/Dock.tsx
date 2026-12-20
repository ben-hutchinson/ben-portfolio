import { DESKTOP_QUERY, useMediaQuery } from '../hooks/useMediaQuery';
import { AppIcon } from './AppIcon';
import { usePortfolio } from '../app/PortfolioContext';
import type { AppId } from '../data/models';
import { externalLinks } from '../data/externalLinks';
import { UtilityIcon } from './UtilityIcon';
import styles from './Dock.module.css';

const apps: readonly { readonly label: string; readonly appId: AppId; readonly route?: 'work' | 'career' | 'projects' | 'contact' }[] = [
  { label: 'About', appId: 'about' },
  { label: 'Work', appId: 'work', route: 'work' },
  { label: 'Career', appId: 'career', route: 'career' },
  { label: 'Projects', appId: 'projects', route: 'projects' },
  { label: 'Contact', appId: 'contact', route: 'contact' },
];

const linkedIn = externalLinks[1];
const github = externalLinks[2];
export function Dock() {
  const desktop = useMediaQuery(DESKTOP_QUERY);
  const { state, dispatch } = usePortfolio();

  return (
    <nav className={styles.dock} aria-label="Portfolio applications">
      <div className={styles.apps}>
        {apps.map((app) => {
          const isActive = state.focusedAppId === app.appId;
          const minimized = state.minimizedAppIds.includes(app.appId);
          const open = state.openAppIds.includes(app.appId);
          const onClick = () => {
            if (open && app.appId === 'projects' && state.activeProjectId) {
              dispatch({ type: 'SELECT_PROJECT', projectId: state.activeProjectId });
              return;
            }
            if (open && app.appId === 'work' && state.activeWorkId) {
              dispatch({ type: 'SELECT_WORK', workId: state.activeWorkId });
              return;
            }
            if (app.route) dispatch({ type: 'NAVIGATE', route: { kind: app.route } });
            else dispatch({ type: 'OPEN_APP', appId: app.appId });
          };
          return (
            <button
              className={styles.appButton}
              type="button"
              key={app.appId}
              onClick={onClick}
              aria-pressed={isActive}
              data-state={minimized ? 'minimized' : open ? 'open' : 'closed'}
              aria-description={minimized ? 'Minimized' : open ? 'Open' : undefined}
              data-dock-app-id={app.appId}
            >
              <AppIcon appId={app.appId} />{app.label}
            </button>
          );
        })}
      </div>
      <div className={styles.utilityLinks}>
        {desktop && <button type="button" className={styles.appButton}
          aria-label="Portfolio Command" title="Portfolio Command"
          aria-pressed={state.focusedAppId === 'command'}
          data-dock-app-id="command"
          data-state={state.minimizedAppIds.includes('command') ? 'minimized' : state.openAppIds.includes('command') ? 'open' : 'closed'}
          onClick={() => dispatch({ type: 'OPEN_APP', appId: 'command' })}>
          <AppIcon appId="command" />
        </button>}
        <a href={github.href} target="_blank" rel="noopener noreferrer"><UtilityIcon kind="github" />GitHub</a>
        <a href={linkedIn.href} target="_blank" rel="noopener noreferrer"><UtilityIcon kind="linkedin" />LinkedIn</a>
      </div>
    </nav>
  );
}
