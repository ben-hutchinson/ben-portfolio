import { DesktopShortcut, type DesktopShortcutAppId } from './DesktopShortcut';
import { DESKTOP_QUERY, useMediaQuery } from '../hooks/useMediaQuery';
import { WindowLayer } from './WindowLayer';
import styles from './Desktop.module.css';

const SHORTCUT_APP_IDS: readonly DesktopShortcutAppId[] = ['about', 'career', 'work', 'projects', 'contact'];

export function Desktop({ expandedSection }: { readonly expandedSection: boolean }) {
  const showShortcuts = useMediaQuery(DESKTOP_QUERY);

  return (
    <div className={styles.desktop} data-expanded-section={expandedSection || undefined}>
      {showShortcuts && !expandedSection ? (
        <div className={styles.shortcuts} aria-label="Desktop shortcuts">
          {SHORTCUT_APP_IDS.map((appId) => <DesktopShortcut appId={appId} key={appId} />)}
        </div>
      ) : null}
      <WindowLayer expandedSection={expandedSection} />
    </div>
  );
}
