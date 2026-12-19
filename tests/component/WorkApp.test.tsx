import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PortfolioProvider } from '../../src/app/PortfolioContext';
import { workItems } from '../../src/data/work';
import { PortfolioShell } from '../../src/shell/PortfolioShell';

const migration = workItems[0];

function renderWork(hash = '#work') {
  vi.stubGlobal('matchMedia', vi.fn(() => ({
    matches: true,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  })));
  window.history.replaceState(null, '', hash);
  return render(<PortfolioProvider><PortfolioShell /></PortfolioProvider>);
}

function workFrame(): HTMLElement {
  const frame = document.querySelector<HTMLElement>('[data-window-id="work"]');
  if (frame === null) throw new Error('Work frame was not rendered');
  return frame;
}

afterEach(() => {
  vi.unstubAllGlobals();
  window.history.replaceState(null, '', '#desktop');
});

describe('Work.app', () => {
  it('opens the SKA dashboard from its catalogue row and describes sharing without implying a rollout', async () => {
    const user = userEvent.setup();
    renderWork();
    await user.click(within(workFrame()).getByRole('button', { name: 'Open SKA Dashboard Tool case study' }));
    expect(window.location.hash).toBe('#work/ska-dashboard-tool');
    const detail = within(workFrame());
    expect(detail.getByRole('heading', { level: 1, name: 'SKA Dashboard Tool' })).toBeVisible();
    expect(detail.getByRole('heading', { name: 'Sharing' })).toBeVisible();
    expect(detail.queryByRole('heading', { name: 'Rollout' })).toBeNull();
    expect(workFrame()).toHaveTextContent(/project lead/i);
    expect(workFrame()).toHaveTextContent(/sole engineer/i);
    expect(workFrame()).toHaveTextContent(/stakeholder/i);
    expect(workFrame()).toHaveTextContent(/demo/i);
    expect(workFrame()).toHaveTextContent(/deploy/i);
    for (const source of ['Jira', 'Confluence', 'Google Sheets', 'Primavera P6']) expect(workFrame()).toHaveTextContent(source);
  });

  it('opens the catalogue case study at the start after scrolling down the Work catalogue', async () => {
    const user = userEvent.setup();
    renderWork();
    const content = within(workFrame()).getByRole('region', { name: 'Work content' });
    content.scrollTop = 900;

    await user.click(within(workFrame()).getByRole('button', { name: 'Open SKAO Software Catalogue case study' }));

    expect(window.location.hash).toBe('#work/skao-software-catalogue');
    expect(content.scrollTop).toBe(0);
    expect(within(workFrame()).getByRole('heading', { level: 1, name: 'SKAO Software Catalogue' })).toBeVisible();
  });

  it('maps a catalogue entry to a named direct case-study route and supports keyboard return', async () => {
    const user = userEvent.setup();
    renderWork();

    const frame = workFrame();
    expect(within(frame).queryByText(/featured case study/i)).toBeNull();
    expect(frame.querySelector('[data-featured]')).toBeNull();
    for (const work of workItems) {
      expect(within(frame).getByTestId(`work-entry-${work.id}`)).toHaveTextContent(work.title);
    }
    expect(within(frame).getByText(migration.context, { exact: true })).toBeVisible();
    expect(within(frame).getByText(migration.result, { exact: true })).toBeVisible();
    const open = within(frame).getByRole('button', { name: `Open ${migration.title} case study` });
    open.focus();
    await user.keyboard('{Enter}');

    expect(window.location.hash).toBe('#work/uv-ruff-migration');
    expect(within(workFrame()).getByRole('heading', { level: 1, name: migration.title })).toBeVisible();
    expect(within(workFrame()).getByText('The shared developer workflow became faster across the migrated repositories.')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Back to work' }));
    expect(window.location.hash).toBe('#work');
  });

  it('presents all three case files with a scoped accessible outline', () => {
    renderWork();
    const frame = workFrame();
    expect(within(frame).getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(within(frame).getByRole('heading', { level: 1 })).toHaveTextContent(migration.title);
    expect(frame.querySelector('[data-window-title]')).toHaveTextContent('Work');
    const migrationRow = within(frame).getByTestId(`work-entry-${migration.id}`);
    expect(migrationRow).toHaveTextContent(migration.ownership);
    expect(within(frame).getByRole('heading', { level: 2, name: 'SKAO Software Catalogue' })).toBeVisible();
    expect(within(migrationRow).queryByRole('heading', { name: 'Problem' })).toBeNull();
  });

  it('uses only canonical evidence and states the exact result once', () => {
    renderWork('#work/uv-ruff-migration');
    const frame = workFrame();
    expect(within(frame).getAllByText(migration.result, { exact: true })).toHaveLength(1);
    expect(frame).toHaveTextContent('Poetry');
    for (const technology of ['Python', 'uv', 'ruff', 'Makefile']) expect(frame).toHaveTextContent(technology);
    expect(frame).toHaveTextContent('base-Makefile');
    expect(frame).toHaveTextContent(migration.publicDetail);
    expect(frame).not.toHaveTextContent(/annual|per year|hours saved/i);
  });
});
