import { AppIcon } from './AppIcon';
import type { AppId } from '../data/models';
import { usePortfolio } from '../app/PortfolioContext';
import styles from './Desktop.module.css';

export type DesktopShortcutAppId = Exclude<AppId, 'command'>;

const labels = { about: 'About', career: 'Career', work: 'Work', projects: 'Projects', contact: 'Contact' } as const;

export function DesktopShortcut({ appId }: { readonly appId: DesktopShortcutAppId }) {
  const { dispatch } = usePortfolio();
  const label = labels[appId];

  return (
    <button
      className={styles.shortcut}
      type="button"
      aria-label={`Open ${label}`}
      data-desktop-shortcut-app-id={appId}
      onClick={() => dispatch({ type: 'OPEN_APP', appId })}
    >
      <span className={styles.shortcutTile} aria-hidden="true"><AppIcon appId={appId} /></span>
      <span className={styles.shortcutName} aria-hidden="true">{label}</span>
    </button>
  );
}
