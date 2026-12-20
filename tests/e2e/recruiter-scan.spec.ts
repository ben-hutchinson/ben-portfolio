import { createHash } from 'node:crypto';
import { expect, test } from '@playwright/test';

const exactClaim = 'Migrated 50+ repositories to uv and ruff, reducing average build time by four minutes';

test.describe('recruiter-first desktop', () => {
  test('exposes the zero-click contract and every one-action recruiter route', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'Chromium', 'Desktop recruiter scan runs in Chromium.');
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto('./#desktop');

    for (const locator of [
      page.getByText('Ben Hutchinson').first(),
      page.getByText('Mid-level platform engineer', { exact: true }),
      page.getByText('Manchester, UK', { exact: true }),
      page.getByText('Open to platform, backend and DevOps engineering opportunities.', { exact: true }),
      page.getByText('I’m passionate about security, automation, AI development and developer experience.', { exact: true }),
      page.getByText('I build tools that make software easier to ship.', { exact: true }),
    ]) {
      await expect(locator).toBeVisible();
      expect((await locator.boundingBox())?.y).toBeLessThan(1000);
    }
    await expect(page.locator('[data-window-id]')).toHaveCount(2);
    await expect(page.locator('[data-window-id="about"]')).toBeVisible();
    await expect(page.getByRole('region', { name: 'About content' }).locator('a, button')).toHaveCount(0);
    await expect(page.getByRole('heading', { level: 1, name: 'Ben Hutchinson' })).toHaveCount(1);

    const shortcuts = ['about', 'career', 'work', 'projects', 'contact'] as const;
    for (const appId of shortcuts) {
      const name = `Open ${appId[0].toUpperCase()}${appId.slice(1)}`;
      await expect(page.getByRole('button', { name })).toHaveAttribute('data-desktop-shortcut-app-id', appId);
    }

    await page.getByRole('button', { name: 'Open Work' }).click();
    await expect(page).toHaveURL(/#work$/);
    await page.goBack();
    await expect(page).toHaveURL(/#desktop$/);
    await page.getByRole('button', { name: 'Open Career' }).click();
    await expect(page).toHaveURL(/#career$/);

    await expect(page.getByRole('link', { name: 'Download CV' })).toHaveAttribute('download', 'ben-hutchinson-cv.pdf');
    await expect(page.getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', 'https://github.com/ben-hutchinson');
    await expect(page.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute('href', 'https://www.linkedin.com/in/ben-hutchinson0412/');
    await page.getByRole('button', { name: 'Contact' }).click();
    await expect(page).toHaveURL(/#contact$/);
  });
});

test.describe('recruiter-first mobile', () => {
  test('shows About with one h1 and keeps the mobile window model recoverable', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile-Chrome', 'Mobile recruiter scan runs in mobile Chromium.');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('./#desktop');

    const visibleIds = await page.locator('[data-window-id]').evaluateAll((frames) => frames
      .filter((frame) => getComputedStyle(frame).display !== 'none')
      .map((frame) => frame.getAttribute('data-window-id')));
    expect(visibleIds).toEqual(['about']);
    await expect(page.getByRole('heading', { level: 1, name: 'Ben Hutchinson' })).toHaveCount(1);
    await expect(page.locator('[data-desktop-shortcut-app-id]:visible')).toHaveCount(0);
    await expect(page.locator('[data-window-id="about"]')).not.toHaveAttribute('data-drag-enabled');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

    const about = page.locator('[data-window-id="about"]');
    await expect(about.getByText('SKAO / Python tooling')).toHaveCount(0);
    await expect(about.getByText(/50\+ repos|migration|four minutes/i)).toHaveCount(0);
    await expect(about.getByRole('region', { name: 'About content' }).locator('a, button')).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'Download CV' })).toBeInViewport();
    await expect(page.getByRole('button', { name: 'Maximize About' })).toBeHidden();
    await page.getByRole('button', { name: 'Work' }).click();
    await expect(page).toHaveURL(/#work$/);
    await expect(page.locator('[data-window-id="work"]')).toBeVisible();
    await expect(page.locator('[data-window-id="work"]').getByText(exactClaim, { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'About', exact: true }).click();
    await expect(page).toHaveURL(/#desktop$/);
    await expect(about).toBeVisible();
    await expect(page.locator('[data-dock-app-id="work"]')).toHaveAttribute('data-state', 'minimized');
    await expect(page.getByRole('combobox', { name: 'Portfolio command' })).not.toBeFocused();
  });
});

test('offers inline help and the current header CV before any interaction', async ({ page }, testInfo) => {
  test.skip(!['Chromium', 'mobile-Chrome', 'mobile-Safari'].includes(testInfo.project.name), 'Desktop and phone navigation');
  await page.goto('./#desktop');
  const terminal = page.getByTestId('micro-terminal');
  await expect(terminal.getByText('> help')).toBeVisible();
  await expect(terminal.getByRole('combobox')).not.toBeFocused();
  const cv = page.getByRole('banner').getByRole('link', { name: 'Download CV' });
  await expect(cv).toBeInViewport();
  await expect(page.getByRole('link', { name: 'Download CV' })).toHaveCount(1);
  const pdf = await page.request.get(await cv.getAttribute('href') ?? '');
  expect(pdf.headers()['content-type']).toContain('application/pdf');
  expect(createHash('sha256').update(await pdf.body()).digest('hex')).toBe('997787058f8f42800538b02190eb3563c73ab79285e5f0cce55d446f3b188cd4');
  const examples = ['work', 'career', 'projects', 'contact'];
  const input = terminal.getByRole('combobox', { name: 'Portfolio command' });
  await expect(terminal.getByRole('link')).toHaveCount(0);
  await expect(terminal.locator('dl dt code')).toHaveText(examples);
  await expect(terminal.locator('dl dd')).toHaveCount(examples.length);
  for (const destination of examples) {
    await input.fill(destination);
    await expect(page).toHaveURL(/#desktop$/);
    await input.press('Enter');
    await expect(page).toHaveURL(new RegExp(`#${destination}$`));
    await expect(page.locator(`[data-window-id="${destination}"]`)).toBeVisible();
    await page.goBack();
    await expect(terminal).toBeVisible();
  }
});
