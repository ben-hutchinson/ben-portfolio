import { MicroTerminal } from '../apps/command/MicroTerminal';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type JSX, type ReactNode } from 'react';
import { AboutApp } from '../apps/about/AboutApp';
import { CareerApp } from '../apps/career/CareerApp';
import { ContactApp } from '../apps/contact/ContactApp';
import { ProjectDetailApp } from '../apps/projects/ProjectDetailApp';
import { ProjectsApp } from '../apps/projects/ProjectsApp';
import { WorkDetailApp } from '../apps/work/WorkDetailApp';
import { WorkApp } from '../apps/work/WorkApp';
import { usePortfolio } from '../app/PortfolioContext';
import { DESKTOP_QUERY, useMediaQuery } from '../hooks/useMediaQuery';
import { DEFAULT_WINDOW_POSITIONS, type PortfolioState } from '../app/portfolioState';
import type { AppId, ProjectId } from '../data/models';
import { clampWindowPosition, type WindowSize, type WindowWorkArea } from '../utils/windowGeometry';
import { WindowFrame } from './WindowFrame';
import styles from './WindowLayer.module.css';

export const WINDOW_APP_ORDER = ['about', 'work', 'career', 'projects', 'contact', 'command'] as const;

const WINDOW_TITLES: Readonly<Record<AppId, string>> = {
  command: 'Portfolio Command',
  about: 'About',
  work: 'Work',
  career: 'Career',
  projects: 'Projects',
  contact: 'Contact',
};

const WINDOW_SIZES: Readonly<Record<AppId, WindowSize>> = {
  command: { width: 460, height: 370 },
  about: { width: 520, height: 360 },
  work: { width: 1040, height: 650 },
  career: { width: 1080, height: 650 },
  projects: { width: 1040, height: 650 },
  contact: { width: 760, height: 600 },
};

function appContent(appId: AppId, state: PortfolioState, returnProjectId: ProjectId | null): ReactNode {
  switch (appId) {
    case 'command':
      return <MicroTerminal framed />;
    case 'about':
      return <AboutApp />;
    case 'work':
      return state.route.kind === 'workDetail' ? <WorkDetailApp /> : <WorkApp />;
    case 'career':
      return <CareerApp />;
    case 'projects':
      return state.route.kind === 'project' ? <ProjectDetailApp /> : <ProjectsApp returnProjectId={returnProjectId} />;
    case 'contact':
      return <ContactApp />;
  }
}

function windowLayout(appId: AppId, state: PortfolioState, area: WindowWorkArea) {
  const commandWidth = Math.min(460, Math.max(360, area.width * .39));
  const aboutWidth = Math.min(620, Math.max(360, area.width - commandWidth - 158));
  const preferred = appId === 'about'
    ? { width: aboutWidth, height: 500 }
    : appId === 'command' ? { ...WINDOW_SIZES.command, width: commandWidth } : WINDOW_SIZES[appId];
  const floating = {
    width: Math.min(preferred.width, Math.max(0, area.width - 140)),
    height: Math.min(preferred.height, Math.max(0, area.height - 32)),
  };
  const size = state.windowSizes[appId] ?? floating;
  const origin = appId === 'command'
    ? { x: area.width - size.width - 6, y: area.height - size.height - 6 }
    : {
        x: appId === 'about'
          ? Math.max(110, (area.width - commandWidth - size.width + 80) / 2)
          : (area.width + 100 - size.width) / 2,
        y: (area.height - size.height) / 2,
      };
  const saved = state.windowPositions[appId];
  const candidate = saved === DEFAULT_WINDOW_POSITIONS[appId] ? origin : saved;
  return { size, position: clampWindowPosition(candidate, origin, size, area) };
}

function getWorkArea(element: HTMLElement | null): WindowWorkArea {
  if (element === null) return { width: 0, height: 0 };
  const rect = element.getBoundingClientRect();
  return { width: rect.width, height: rect.height };
}

function visibleAppIds(state: PortfolioState): readonly AppId[] {
  return WINDOW_APP_ORDER.filter((appId) => (
    state.openAppIds.includes(appId) && !state.minimizedAppIds.includes(appId)
  ));
}

function routeAppId(state: PortfolioState): AppId | null {
  switch (state.route.kind) {
    case 'work':
    case 'workDetail':
      return 'work';
    case 'career':
      return 'career';
    case 'projects':
    case 'project':
      return 'projects';
    case 'contact':
      return 'contact';
    case 'desktop':
      return null;
  }
}

function focusFrameHeading(appId: AppId): void {
  const frame = document.querySelector<HTMLElement>(`[data-window-id="${appId}"]`);
  const heading = frame?.querySelector<HTMLElement>('[data-window-title]');
  const firstControl = frame?.querySelector<HTMLElement>('[data-window-control]');
  (heading ?? firstControl)?.focus();
}

export function WindowLayer({ expandedSection = false }: { readonly expandedSection?: boolean }): JSX.Element {
  const { state, dispatch } = usePortfolio();
  const layerRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef(state);
  const previousVisibleRef = useRef<readonly AppId[]>(visibleAppIds(state));
  const previousMaximizedRef = useRef<AppId | null>(state.maximizedAppId);
  const pendingFocusFallbackRef = useRef<AppId | null>(null);
  const [workArea, setWorkArea] = useState<WindowWorkArea>(() => getWorkArea(null));
  const desktopCapable = useMediaQuery(DESKTOP_QUERY);
  stateRef.current = state;

  const desktopCapableRef = useRef(desktopCapable);
  desktopCapableRef.current = desktopCapable;
  const allVisibleIds = visibleAppIds(state).filter((id) =>
    id !== 'command' || (desktopCapable && (!expandedSection || state.maximizedAppId === 'command')));
  const mobileFocus = state.focusedAppId === 'command' ? 'about' : state.focusedAppId;
  const activeRouteAppId = routeAppId(state);
  const renderedAppIds = activeRouteAppId === null
    ? allVisibleIds
    : [activeRouteAppId, ...allVisibleIds.filter((appId) => appId !== activeRouteAppId)];
  const activeDisplayedIds = desktopCapable && !expandedSection
    ? allVisibleIds
    : allVisibleIds.filter((appId) => appId === (desktopCapable ? state.focusedAppId : mobileFocus)).slice(0, 1);
  const displayedIds = activeDisplayedIds.length > 0
    ? activeDisplayedIds
    : desktopCapable ? activeDisplayedIds : allVisibleIds.slice(0, 1);

  useLayoutEffect(() => {
    const element = layerRef.current;
    if (element === null) return undefined;

    const updateWorkArea = (next: WindowWorkArea) => {
      setWorkArea((current) => (
        current.width === next.width && current.height === next.height ? current : next
      ));
    };
    if (desktopCapableRef.current) updateWorkArea(getWorkArea(element));

    if (typeof ResizeObserver !== 'function') return undefined;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry && desktopCapableRef.current) {
        updateWorkArea({ width: entry.contentRect.width, height: entry.contentRect.height });
      }
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [desktopCapable, expandedSection]);

  useLayoutEffect(() => {
    const frames = layerRef.current?.querySelectorAll<HTMLElement>('[data-window-id]') ?? [];
    for (const frame of frames) {
      const isInactiveSingleApp = !desktopCapable && frame.dataset.windowId !== mobileFocus;
      frame.style.display = isInactiveSingleApp ? 'none' : '';
    }
  }, [desktopCapable, mobileFocus, state.openAppIds, state.minimizedAppIds]);

  const lastProject = useRef<ProjectId | null>(null);
  useLayoutEffect(() => {
    lastProject.current = state.route.kind === 'project' ? state.route.projectId : null;
  }, [state.route]);

  useLayoutEffect(() => {
    const pendingFallback = pendingFocusFallbackRef.current;
    if (pendingFallback !== null) {
      pendingFocusFallbackRef.current = null;
      const activeElement = document.activeElement;
      if (activeElement === document.body || activeElement === null) {
        const dockControl = document.querySelector<HTMLButtonElement>(
          `[data-dock-app-id="${pendingFallback}"]`,
        );
        if (dockControl && !dockControl.disabled) dockControl.focus();
        else document.getElementById('main-content')?.focus();
      }
    }

    const previousVisible = previousVisibleRef.current;
    const newlyDisplayed = displayedIds.find((appId) => !previousVisible.includes(appId));
    const restored = previousMaximizedRef.current !== null
      && previousMaximizedRef.current === state.focusedAppId
      && state.maximizedAppId !== previousMaximizedRef.current
      ? previousMaximizedRef.current
      : null;
    const focusTarget = newlyDisplayed ?? restored;
    if (focusTarget !== undefined && focusTarget !== null) {
      const activeElement = document.activeElement;
      const dockControl = document.querySelector(`[data-dock-app-id="${focusTarget}"]`);
      const resetControl = document.querySelector('[data-window-control="reset-layout"]');
      const frame = document.querySelector(`[data-window-id="${focusTarget}"]`);
      const restoredFromInsideFrame = restored !== null && frame?.contains(activeElement);
      if (activeElement === dockControl || activeElement === resetControl || restoredFromInsideFrame) {
        focusFrameHeading(focusTarget);
      }
    }

    previousVisibleRef.current = displayedIds;
    previousMaximizedRef.current = state.maximizedAppId;
  }, [displayedIds, state.focusedAppId, state.maximizedAppId]);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.key !== 'Escape') return;
      const maximizedAppId = stateRef.current.maximizedAppId;
      if (maximizedAppId === null || !(event.target instanceof Node)) return;
      const frame = document.querySelector(`[data-window-id="${maximizedAppId}"]`);
      if (!frame?.contains(event.target)) return;
      event.preventDefault();
      dispatch({ type: 'RESTORE_WINDOW', appId: maximizedAppId });
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [dispatch]);

  const hideWindow = useCallback((appId: AppId, type: 'CLOSE_WINDOW' | 'MINIMIZE_WINDOW') => {
    const frame = document.querySelector(`[data-window-id="${appId}"]`);
    if (frame?.contains(document.activeElement)) pendingFocusFallbackRef.current = appId;
    dispatch({ type, appId });
  }, [dispatch]);

  return (
    <div
      className={styles.layer}
      data-desktop-windows={desktopCapable || undefined}
      data-mobile-windows={!desktopCapable || undefined}
      data-expanded-section={expandedSection || undefined}
      ref={layerRef}
    >
      {renderedAppIds.map((appId) => {
        const title = WINDOW_TITLES[appId];
        const isMaximized = state.maximizedAppId === appId;
        const { size, position } = windowLayout(appId, state, workArea);
        return (
          <WindowFrame
            appId={appId}
            title={title}
            titleIsHeading={activeRouteAppId !== appId}
            position={position}
            size={size}
            workArea={workArea}
            zIndex={state.windowOrder.indexOf(appId) + 1}
            isFocused={(desktopCapable ? state.focusedAppId : mobileFocus) === appId}
            isMaximized={isMaximized}
            fillsWorkspace={expandedSection && isMaximized}
            dragEnabled={desktopCapable}
            onFocus={() => dispatch({ type: 'FOCUS_WINDOW', appId })}
            onPositionChange={(position) => dispatch({ type: 'MOVE_WINDOW', appId, position })}
            onResize={(size, position) => dispatch({ type: 'RESIZE_WINDOW', appId, size, position })}
            onClose={() => hideWindow(appId, 'CLOSE_WINDOW')}
            onMinimize={() => hideWindow(appId, 'MINIMIZE_WINDOW')}
            onMaximize={() => {
              dispatch({ type: isMaximized ? 'RESTORE_WINDOW' : 'MAXIMIZE_WINDOW', appId });
            }}
            key={appId}
          >
            {appContent(appId, state, lastProject.current)}
          </WindowFrame>
        );
      })}
      {desktopCapable && !expandedSection && <div className={styles.utilities}>
        <button
          className={styles.resetButton}
          type="button"
          data-window-control="reset-layout"
          aria-label="Reset layout"
          title="Reset layout"
          onClick={() => dispatch({ type: 'RESET_LAYOUT' })}
        >
          Reset layout
        </button>
      </div>}
      {!desktopCapable && <MicroTerminal />}
    </div>
  );
}
