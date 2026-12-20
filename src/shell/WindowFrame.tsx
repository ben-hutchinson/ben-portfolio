import { AppIcon } from './AppIcon';
import { useRef, type JSX, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import type { AppId } from '../data/models';
import type { Point } from '../app/portfolioState';
import { useWindowDrag } from '../hooks/useWindowDrag';
import { clampWindowPosition, constrainWindowSize, type WindowSize, type WindowWorkArea } from '../utils/windowGeometry';
import styles from './WindowFrame.module.css';

export interface WindowFrameProps {
  readonly appId: AppId;
  readonly title: string;
  readonly titleIsHeading?: boolean;
  readonly children: ReactNode;
  readonly position: Point;
  readonly size: WindowSize;
  readonly workArea: WindowWorkArea;
  readonly zIndex: number;
  readonly isFocused: boolean;
  readonly isMaximized: boolean;
  readonly fillsWorkspace?: boolean;
  readonly dragEnabled: boolean;
  readonly onFocus: () => void;
  readonly onPositionChange: (position: Point) => void;
  readonly onResize?: (size: WindowSize, position: Point) => void;
  readonly onClose: () => void;
  readonly onMinimize: () => void;
  readonly onMaximize: () => void;
}

export function WindowFrame({
  appId,
  title,
  titleIsHeading = true,
  children,
  position,
  size,
  workArea,
  zIndex,
  isFocused,
  isMaximized,
  fillsWorkspace = false,
  dragEnabled,
  onFocus,
  onPositionChange,
  onResize,
  onClose,
  onMinimize,
  onMaximize,
}: WindowFrameProps): JSX.Element {
  const titleId = `window-title-${appId}`;
  const constrainedSize = constrainWindowSize(size, workArea);
  const start = useRef<{ pointerId: number; x: number; y: number; size: WindowSize; position: Point } | null>(null);
  function resize(width: number, height: number, origin: Point) {
    const next = constrainWindowSize({ width: Math.max(360, width), height: Math.max(260, height) }, workArea);
    onResize?.(next, clampWindowPosition(origin, position, next, workArea));
  }
  const drag = useWindowDrag({
    appId,
    position,
    size: constrainedSize,
    workArea,
    enabled: dragEnabled && !isMaximized,
    onFocus,
    onPositionChange,
  });
  const stopControlPointer = (event: ReactPointerEvent<HTMLButtonElement>) => event.stopPropagation();
  const frameStyle = isMaximized || !dragEnabled
    ? { zIndex }
    : {
        zIndex,
        width: constrainedSize.width || undefined,
        height: constrainedSize.height || undefined,
        transform: `translate(${position.x}px, ${position.y}px)`,
      };

  return (
    <section
      className={styles.frame}
      aria-labelledby={titleId}
      data-window-id={appId}
      data-focused={isFocused || undefined}
      data-maximized={isMaximized || undefined}
      data-workspace={fillsWorkspace || undefined}
      data-drag-enabled={(dragEnabled && !isMaximized) || undefined}
      data-dragging={drag.isDragging || undefined}
      style={frameStyle}
      onFocusCapture={onFocus}
      onPointerDown={(event) => {
        if (!(event.target as Element).closest('[data-titlebar]')) onFocus();
      }}
    >
      <div
        className={styles.titleBar}
        data-titlebar={appId}
        onPointerDown={drag.onTitleBarPointerDown}
      >
        {titleIsHeading
          ? <h2 className={styles.title} id={titleId} data-window-title tabIndex={-1}><AppIcon appId={appId} />{title}</h2>
          : <div className={styles.title} id={titleId} data-window-title tabIndex={-1}><AppIcon appId={appId} />{title}</div>}
        <div className={styles.controls}>
          <button
            className={styles.control}
            type="button"
            aria-label={`Minimize ${title}`}
            data-window-control="minimize"
            onPointerDown={stopControlPointer}
            onClick={onMinimize}
          >
            <svg width="18" height="18" aria-hidden="true"><path stroke="currentColor" strokeWidth="3" d="M1 14H17" /></svg>
          </button>
          {dragEnabled && <button
            className={styles.control}
            type="button"
            aria-label={`${isMaximized ? 'Restore' : 'Maximize'} ${title}`}
            data-window-control="maximize"
            onPointerDown={stopControlPointer}
            onClick={onMaximize}
          >
            <svg width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d={isMaximized ? 'M2 6h10v10H2zM6 6V2h10v10h-4' : 'M2 2h14v14H2z'} />
            </svg>
          </button>}
          <button
            className={styles.control}
            type="button"
            aria-label={`Close ${title}`}
            data-window-control="close"
            onPointerDown={stopControlPointer}
            onClick={onClose}
          >
            <svg width="18" height="18" aria-hidden="true"><path stroke="currentColor" strokeWidth="3" d="M2 2l14 14M2 16 16 2" /></svg>
          </button>
        </div>
      </div>
      <div
        className={styles.content}
        role="region"
        aria-label={`${title} content`}
        tabIndex={0}
      >
        {children}
      </div>
      {dragEnabled && !isMaximized && onResize && (
        <button type="button" className={styles.resize} aria-label={`Resize ${title}`}
          data-window-control="resize" title="Drag or use the arrow keys to resize"
          onPointerDown={(event) => {
            if (event.button !== 0) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            start.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, position, size: constrainedSize };
          }}
          onPointerMove={(event) => {
            const from = start.current;
            if (!from || from.pointerId !== event.pointerId) return;
            resize(from.size.width + event.clientX - from.x, from.size.height + event.clientY - from.y, from.position);
          }}
          onLostPointerCapture={() => { start.current = null; }}
          onKeyDown={(event) => {
            const step = event.shiftKey ? 40 : 10;
            const dx = event.key === 'ArrowLeft' ? -step : event.key === 'ArrowRight' ? step : 0;
            const dy = event.key === 'ArrowUp' ? -step : event.key === 'ArrowDown' ? step : 0;
            if (!dx && !dy) return;
            event.preventDefault();
            resize(constrainedSize.width + dx, constrainedSize.height + dy, position);
          }}
        >
          <svg width="16" height="16" aria-hidden="true"><path d="M2 14L14 2M9 14l5-5" stroke="currentColor" strokeWidth="2" /></svg>
        </button>
      )}
    </section>
  );
}
