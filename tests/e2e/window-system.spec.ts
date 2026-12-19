import { expect, test } from '@playwright/test';

const aboutFrame = '[data-window-id="about"]';
const aboutTitlebar = '[data-titlebar="about"]';
const workFrame = '[data-window-id="work"]';
const workTitlebar = '[data-titlebar="work"]';
const resetLayout = '[data-window-control="reset-layout"]';

test.describe('window system desktop', () => {
  test('draws the titlebar lower rule underneath the maximize control', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'Chromium', 'PORT-014 titlebar geometry runs in Chromium.');
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto('./#desktop');

    const rule = await page.locator(aboutTitlebar).evaluate((titlebar) => {
      const maximize = titlebar.querySelector<HTMLElement>('[data-window-control="maximize"]');
      const titlebarStyle = getComputedStyle(titlebar);
      const titlebarBounds = titlebar.getBoundingClientRect();
      const maximizeBounds = maximize?.getBoundingClientRect();
      return {
        hasInsetInkRule: titlebarStyle.boxShadow.includes('rgb(0, 0, 0)'),
        hasNoBorderRule: titlebarStyle.borderBottomWidth === '0px',
        reachesMaximize: maximizeBounds !== undefined && maximizeBounds.bottom <= titlebarBounds.bottom,
      };
    });

    expect(rule.hasInsetInkRule).toBe(true);
    expect(rule.hasNoBorderRule).toBe(true);
    expect(rule.reachesMaximize).toBe(true);
  });

  test('returns to the same wide About geometry after a narrow viewport round trip', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'Chromium', 'Desktop breakpoint coverage runs in Chromium.');
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto('./#desktop');

    await page.locator(aboutFrame).evaluate((el) => Promise.all(el.getAnimations().map((animation) => animation.finished.then(() => undefined))));
    const before = await page.locator(aboutFrame).boundingBox();
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator(aboutFrame)).not.toHaveAttribute('data-drag-enabled');
    await page.setViewportSize({ width: 1440, height: 1000 });
    await expect(page.locator(aboutFrame)).toHaveAttribute('data-drag-enabled', 'true');
    await page.locator(aboutFrame).evaluate((el) => Promise.all(el.getAnimations().map((animation) => animation.finished.then(() => undefined))));
    const after = await page.locator(aboutFrame).boundingBox();

    expect(after?.x).toBe(before?.x);
    expect(after?.y).toBe(before?.y);
  });

  test('keeps drag recoverable, source order stable, and controls keyboard-operable', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'Chromium', 'Desktop coverage runs in Chromium.');
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto('./#desktop');

    await expect(page.locator(aboutFrame)).toHaveAttribute('data-drag-enabled', 'true');
    await page.locator(aboutFrame).evaluate((el) => Promise.all(el.getAnimations().map((animation) => animation.finished.then(() => undefined))));
    const before = await page.locator(aboutFrame).boundingBox();
    await page.locator(aboutTitlebar).dragTo(page.locator('main'), { targetPosition: { x: 1, y: 1 } });
    const after = await page.locator(aboutFrame).boundingBox();
    expect(after?.x).toBeGreaterThanOrEqual(0);
    expect(after?.y).toBeGreaterThanOrEqual(0);
    expect(after?.x).toBeLessThanOrEqual(1440 - (after?.width ?? 0));
    expect(after?.y).toBeLessThanOrEqual(1000 - (after?.height ?? 0));
    expect(after?.x).not.toBe(before?.x);
    await page.getByRole('button', { name: 'Work', exact: true }).click();
    await page.getByRole('button', { name: 'Close Work' }).click();
    const workDock = page.locator('[data-dock-app-id="work"]');
    await expect(workDock).toBeFocused();
    await workDock.click();
    await expect(page.locator(workFrame).locator('[data-window-title]')).toBeFocused();
    await expect(page.getByRole('button', { name: 'Restore Work' })).toBeVisible();
    await page.locator(workFrame).getByRole('button', { name: 'Close Work' }).focus();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('button', { name: 'Maximize Work' })).toBeVisible();

    await page.locator(resetLayout).click();
    expect(await page.locator('[data-window-id]').evaluateAll((frames) => frames.map((frame) => frame.getAttribute('data-window-id'))))
      .toEqual(['about']);
    await expect(page.getByTestId('micro-terminal')).toBeVisible();
    await expect(page.getByRole('button', { name: /^Open .+ case study$/ })).toHaveCount(0);
    expect(before).not.toBeNull();
  });
});

test.describe('window system mobile', () => {
  test('uses one normal-flow active application with dock recovery and no horizontal overflow', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile-Chrome', 'Coarse-pointer coverage runs in mobile Chromium.');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('./#desktop');

    expect(await page.locator('[data-window-id]').evaluateAll((frames) => (
      frames.filter((frame) => getComputedStyle(frame).display !== 'none').length
    ))).toBe(1);
    await page.getByRole('button', { name: 'Work', exact: true }).click();
    await expect(page.locator(workFrame)).toBeVisible();
    await page.locator(workFrame).evaluate((el) => Promise.all(el.getAnimations().map((animation) => animation.finished.then(() => undefined))));
    const before = await page.locator(workFrame).boundingBox();
    await page.locator(workTitlebar).hover();
    await page.mouse.down();
    await page.mouse.move(300, 600);
    await page.mouse.up();
    const after = await page.locator(workFrame).boundingBox();
    expect(after?.x).toBe(before?.x);
    expect(after?.y).toBe(before?.y);
    await expect(page.getByTestId('micro-terminal')).toHaveCount(0);
    await page.getByRole('button', { name: 'Close Work' }).click();
    await expect(page.locator(resetLayout)).toBeHidden();
    await expect(page.locator('[data-window-id="about"]')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    expect(before).not.toBeNull();
  });

  test('normalizes an obsolete command hash to Desktop and autofocuses the Micro terminal command', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'Chromium', 'Direct hash recovery runs in Chromium.');
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto('./#command');

    await expect(page).toHaveURL(/#desktop$/);
    const input = page.getByTestId('micro-terminal').getByRole('combobox', { name: 'Portfolio command' });
    await expect(input).toBeVisible();
    await expect(input).toBeFocused();
  });

  test('does not autofocus the Micro terminal for ordinary Desktop or unrelated invalid hashes', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'Chromium', 'Direct hash recovery runs in Chromium.');
    await page.setViewportSize({ width: 1440, height: 1000 });

    for (const hash of ['#desktop', '#unknown-route', '#projects/unknown-project']) {
      await page.goto(`./${hash}`);
      await expect(page).toHaveURL(/#desktop$/);
      const input = page.getByTestId('micro-terminal').getByRole('combobox', { name: 'Portfolio command' });
      await expect(input).toBeVisible();
      await expect(input).not.toBeFocused();
    }
  });
});

test('uses the bismuth mark, canonical palette and pointer-specific cursor assets', async ({ page }, testInfo) => {
  test.skip(!['Chromium', 'mobile-Chrome'].includes(testInfo.project.name), 'Compare fine and coarse pointer modes.');
  const desktop = testInfo.project.name === 'Chromium';
  await page.setViewportSize(desktop ? { width: 1440, height: 1000 } : { width: 390, height: 844 });
  await page.goto('./#desktop');
  const mark = page.getByTestId('portfolio-os-mark');
  await expect(mark).toHaveAttribute('src', '/ben-portfolio/favicon.svg');
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', '/ben-portfolio/favicon.svg');
  await expect.poll(() => mark.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  await expect(page.getByRole('main').locator('..')).toHaveCSS('background-color', 'rgb(184, 169, 250)');
  const active = 'about';
  await expect(page.locator(`[data-window-id="${active}"]`)).toHaveCSS('background-color', 'rgb(255, 253, 245)');
  await expect(page.locator(`[data-titlebar="${active}"]`)).toHaveCSS('background-color', 'rgb(255, 210, 63)');
  const action = page.getByRole('button', { name: 'Work', exact: true });
  if (desktop) {
    await expect(page.getByRole('main')).toHaveCSS('cursor', /cursor\.svg/);
    await expect(action).toHaveCSS('cursor', /pointer\.svg/);
    await expect(page.getByRole('combobox')).toHaveCSS('cursor', 'text');
    await page.emulateMedia({ forcedColors: 'active' });
  }
  await expect(page.getByRole('main')).not.toHaveCSS('cursor', /url\(/);
  await expect(action).not.toHaveCSS('cursor', /url\(/);
  await page.emulateMedia({ forcedColors: 'none' });
  await page.getByRole('button', { name: 'Projects', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Open TRIVIALISE! case study' })).toHaveCSS('background-color', 'rgb(255, 165, 82)');
});
