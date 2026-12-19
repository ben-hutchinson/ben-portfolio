import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from '../../src/App';
import { PortfolioProvider } from '../../src/app/PortfolioContext';
import { WorkApp } from '../../src/apps/work/WorkApp';

describe('Portfolio OS foundation', () => {
  it('keeps Ben Hutchinson visible as the initial semantic heading', () => {
    render(<App />);

    expect(screen.getByRole('heading', { level: 1, name: 'Ben Hutchinson' })).toBeVisible();
  });

  it('removes the former primary navigation and status copy from the menu bar', () => {
    render(<App />);

    const menuBar = screen.getByRole('banner');
    expect(screen.queryByRole('navigation', { name: 'Primary navigation' })).not.toBeInTheDocument();
    expect(within(menuBar).queryByText('Mid-level platform engineer', { exact: true })).not.toBeInTheDocument();
    expect(within(menuBar).queryByText(/open to platform, backend and DevOps/i)).not.toBeInTheDocument();
  });

  it('retains the bismuth mark and location in the simplified menu bar', () => {
    render(<App />);

    expect(screen.getByTestId('portfolio-os-mark')).toBeInTheDocument();
    expect(screen.getByText('Manchester, UK')).toBeVisible();
  });

  it('renders icon-and-label dock utilities with the CV download contract', () => {
    render(<App />);

    const github = screen.getByRole('link', { name: 'GitHub' });
    const linkedIn = screen.getByRole('link', { name: 'LinkedIn' });
    const cv = screen.getByRole('link', { name: 'Download CV' });

    expect(github.querySelector('svg')).not.toBeNull();
    expect(linkedIn.querySelector('svg')).not.toBeNull();
    expect(cv).toHaveAttribute('href', `${import.meta.env.BASE_URL}cv/ben-hutchinson-cv.pdf`);
    expect(cv).toHaveAttribute('download', 'ben-hutchinson-cv.pdf');
  });

  it('places the CV in the header and groups social links in the dock', () => {
    render(<App />);

    const github = screen.getByRole('link', { name: 'GitHub' });
    const linkedIn = screen.getByRole('link', { name: 'LinkedIn' });
    const cv = screen.getByRole('link', { name: 'Download CV' });

    expect(github.parentElement).toBe(linkedIn.parentElement);
    expect(screen.getByRole('banner')).toContainElement(cv);
  });

  it('removes the decorative desktop wallpaper statement', () => {
    render(<App />);

    expect(screen.queryByText('BUILD CLEAR PATHS')).not.toBeInTheDocument();
  });

  it('keeps About limited to profile copy with Work available from the dock', () => {
    render(<App />);
    const profile = screen.getByRole('region', { name: 'About content' });
    expect(profile.querySelector('button, a')).toBeNull();
    expect(screen.getByRole('button', { name: 'Work' })).toHaveAttribute('data-state', 'closed');
  });

  it('does not render a technology list or named Work technologies in the case study', () => {
    render(<PortfolioProvider><WorkApp /></PortfolioProvider>);

    expect(screen.queryByRole('list', { name: /technologies used/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('list', { name: /technologies/i })).not.toBeInTheDocument();
    expect(screen.queryByText('Python', { exact: true })).not.toBeInTheDocument();
    expect(screen.queryByText('uv', { exact: true })).not.toBeInTheDocument();
    expect(screen.queryByText('ruff', { exact: true })).not.toBeInTheDocument();
  });

  it('mounts the compact terminal on Desktop without retaining Command-window UI', () => {
    render(<App />);

    const terminal = screen.getByTestId('micro-terminal');
    expect(terminal).toHaveAttribute('data-micro-terminal');
    expect(terminal).toHaveTextContent('portfolio command');
    expect(within(terminal).getByRole('combobox', { name: 'Portfolio command' })).toBeVisible();
    expect(screen.queryByRole('button', { name: /^Command$/ })).not.toBeInTheDocument();
    expect(screen.queryByText('Optional shortcut')).not.toBeInTheDocument();
    expect(screen.queryByText('Command palette')).not.toBeInTheDocument();
  });
});
