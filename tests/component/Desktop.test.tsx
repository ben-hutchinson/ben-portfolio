import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PortfolioProvider, usePortfolio } from '../../src/app/PortfolioContext';
import { profile } from '../../src/data/profile';
import { PortfolioShell } from '../../src/shell/PortfolioShell';

function StateProbe() {
  const { state } = usePortfolio();
  return <output aria-label="portfolio state">{JSON.stringify(state)}</output>;
}

function installViewport(width: number, finePointer: boolean) {
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: width });
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: vi.fn((query: string) => ({
      matches: query.includes('min-width: 1000px') ? width >= 1000 && finePointer : finePointer,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }) as unknown as MediaQueryList),
  });
}

function renderDesktop(width = 1440, finePointer = true) {
  installViewport(width, finePointer);
  window.history.replaceState(null, '', '#desktop');
  return render(
    <PortfolioProvider>
      <PortfolioShell />
      <StateProbe />
    </PortfolioProvider>,
  );
}

function readState() {
  return JSON.parse(screen.getByRole('status', { name: 'portfolio state' }).textContent ?? '{}') as {
    route: { kind: string };
    activeWorkId: string | null;
    openAppIds: string[];
    focusedAppId: string | null;
    windowOrder: string[];
    windowPositions: Record<'about' | 'work' | 'career' | 'projects' | 'contact' | 'command', { x: number; y: number }>;
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
  window.history.replaceState(null, '', '#desktop');
});

describe('recruiter-first Desktop', () => {
  it('exposes the complete canonical ten-second contract without interaction', () => {
    renderDesktop();

    expect(profile.location).toBe('Manchester, UK');
    expect(screen.getAllByText(profile.name).length).toBeGreaterThan(0);
    expect(screen.getByText(profile.location, { exact: true })).toBeVisible();
    expect(screen.getByRole('region', { name: 'About' })).toHaveTextContent(profile.role);
    expect(screen.getByRole('region', { name: 'About' })).toHaveTextContent(profile.availability);
    expect(screen.getByRole('region', { name: 'About' })).toHaveTextContent('I’m passionate about security, automation, AI development and developer experience.');
    expect(screen.getByText(profile.positioning, { exact: true })).toBeVisible();
    expect(screen.getByRole('region', { name: 'About' })).not.toHaveTextContent(/50\+ repos|migration|four minutes/i);
    expect(screen.queryByRole('region', { name: 'Work' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'View work' })).toBeNull();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1, name: profile.name })).toBeVisible();
  });

  it('starts and resets to About focused above Portfolio Command', async () => {
    const user = userEvent.setup();
    renderDesktop();

    const initial = readState();
    expect(initial.openAppIds).toEqual(['about', 'command']);
    expect(initial.focusedAppId).toBe('about');
    expect(initial.windowOrder).toEqual(['command', 'about']);
    expect(Object.keys(initial.windowPositions).sort()).toEqual(['about', 'career', 'command', 'contact', 'projects', 'work']);

    await user.click(screen.getByRole('button', { name: 'Career' }));
    await user.click(screen.getByRole('button', { name: 'Restore Career' }));
    await user.click(screen.getByRole('button', { name: 'Reset layout' }));
    expect(readState()).toEqual(initial);
  });

  it('provides five desktop shortcuts in reading order', async () => {
    const user = userEvent.setup();
    renderDesktop();

    const shortcuts = ['about', 'career', 'work', 'projects', 'contact'] as const;
    expect([...document.querySelectorAll<HTMLElement>('[data-desktop-shortcut-app-id]')]
      .map((button) => button.dataset.desktopShortcutAppId)).toEqual(shortcuts);
    expect(shortcuts.map((appId) => (
      screen.getByRole('button', { name: `Open ${appId[0].toUpperCase()}${appId.slice(1)}` })
        .getAttribute('data-desktop-shortcut-app-id')
    ))).toEqual(shortcuts);

    await user.click(screen.getByRole('button', { name: 'Open Work' }));
    expect(readState()).toMatchObject({ route: { kind: 'work' }, focusedAppId: 'work' });
    await user.click(screen.getByRole('button', { name: 'About' }));
    expect(readState()).toMatchObject({ route: { kind: 'desktop' }, focusedAppId: 'about' });
    await user.click(screen.getByRole('button', { name: 'Open Career' }));
    expect(readState()).toMatchObject({ route: { kind: 'career' }, focusedAppId: 'career' });
  });

  it('gives each dock application a decorative SVG and visible label', () => {
    renderDesktop();
    const apps = [...document.querySelectorAll('[data-dock-app-id]')];
    expect(apps).toHaveLength(6);
    for (const app of apps) {
      if (app.getAttribute('data-dock-app-id') === 'command') expect(app).toHaveAccessibleName('Portfolio Command');
      else expect(app).toHaveTextContent(new RegExp(app.getAttribute('data-dock-app-id')!, 'i'));
      expect(app.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    }
  });

  it('returns from maximized Work via the Command utility without popping Work out behind it', async () => {
    const user = userEvent.setup();
    renderDesktop();
    await user.click(screen.getByRole('button', { name: 'Close Portfolio Command' }));
    await user.click(screen.getByRole('button', { name: 'Open Work' }));
    await user.click(screen.getByRole('button', { name: 'Portfolio Command' }));
    expect(readState().focusedAppId).toBe('command');
    expect(screen.getByRole('button', { name: 'Work' })).toHaveAttribute('data-state', 'minimized');
    expect(screen.queryByRole('region', { name: 'Work' })).toBeNull();
    expect(screen.getByRole('combobox', { name: 'Portfolio command' })).toBeVisible();
    expect(window.location.hash).toBe('#desktop');
  });

  it('keeps every recruiter exit one action away', async () => {
    const user = userEvent.setup();
    renderDesktop();

    expect(screen.getByRole('button', { name: 'Open Work' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Open Career' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Download CV' })).toHaveAttribute('download', 'ben-hutchinson-cv.pdf');
    expect(screen.getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', 'https://github.com/ben-hutchinson');
    expect(screen.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute('href', 'https://www.linkedin.com/in/ben-hutchinson0412/');
    await user.click(screen.getByRole('button', { name: 'Contact' }));
    expect(window.location.hash).toBe('#contact');
  });

  it('opens a desktop Work row at its shareable Work detail', async () => {
    const user = userEvent.setup();
    renderDesktop();

    await user.click(screen.getByRole('button', { name: 'Open Work' }));
    await user.click(screen.getByRole('button', { name: 'Open Python Dependency Migration case study' }));
    expect(window.location.hash).toBe('#work/uv-ruff-migration');
    expect(readState()).toMatchObject({
      route: { kind: 'workDetail', workId: 'uv-ruff-migration' },
      activeWorkId: 'uv-ruff-migration',
    });
  });

  it('shows only About with the page h1 in coarse mobile mode and omits shortcut dependency', () => {
    renderDesktop(390, false);

    const visibleFrames = [...document.querySelectorAll<HTMLElement>('[data-window-id]')]
      .filter((frame) => getComputedStyle(frame).display !== 'none');
    expect(visibleFrames.map((frame) => frame.dataset.windowId)).toEqual(['about']);
    expect(screen.getByRole('heading', { level: 1, name: profile.name })).toBeVisible();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.queryByRole('button', { name: 'Open About' })).toBeNull();
    expect(visibleFrames[0]).toHaveTextContent(profile.focus);
    expect(visibleFrames[0]).not.toHaveTextContent(/50\+ repos|migration|four minutes|Python tooling/i);
    expect(screen.queryByRole('button', { name: 'View work' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Reset layout' })).toBeNull();
    expect(visibleFrames[0]).not.toHaveAttribute('data-drag-enabled');
    expect(screen.getByTestId('micro-terminal')).toBeVisible();
    expect(document.querySelector('[data-dock-app-id="command"], [data-window-id="command"], [data-window-control="resize"]')).toBeNull();
  });
});
