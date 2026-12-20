import { expect, test } from '@playwright/test';

const aboutFrame = '[data-window-id="about"]';
const aboutTitlebar = '[data-titlebar="about"]';
const workFrame = '[data-window-id="work"]';
const workTitlebar = '[data-titlebar="work"]';
const resetLayout = '[data-window-control="reset-layout"]';

test.describe('window system desktop', () => {
  test('drags Portfolio Command from the bottom right and recovers it from the dock', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'Chromium', 'Desktop window management.');
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./#desktop');
    const command = page.locator('[data-window-id="command"]');
    const dock = page.getByRole('button', { name: 'Portfolio Command', exact: true });
    await expect(command.getByTestId('micro-terminal')).toBeVisible();
    await expect(command).toHaveAttribute('data-drag-enabled', 'true');
    const origin = (await command.boundingBox())!;
    const footer = (await page.getByRole('contentinfo').boundingBox())!;
    expect(origin.x + origin.width).toBeGreaterThan(1380);
    expect(origin.y + origin.height).toBeLessThanOrEqual(footer.y);
    expect(origin.y + origin.height).toBeGreaterThan(footer.y - 60);
    await page.locator('[data-titlebar="command"]').dragTo(page.locator('main'), { targetPosition: { x: 650, y: 130 } });
    await expect.poll(async () => (await command.boundingBox())?.x).toBeLessThan(origin.x);
    for (const [control, state] of [['Minimize', 'minimized'], ['Close', 'closed']]) {
      await page.getByRole('button', { name: control + ' Portfolio Command' }).click();
      await expect(command).toBeHidden();
      await expect(dock).toHaveAttribute('data-state', state);
      await dock.click();
      await expect(command.getByRole('combobox')).toBeVisible();
      await expect(command).toHaveAttribute('data-focused', 'true');
      await expect(page).toHaveURL(/#desktop$/);
    }
  });

  test('resizes each floating window and restores its bounds after edge-to-edge maximization', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'Chromium', 'Desktop window management.');
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./#desktop');
    // Reduced motion must not introduce a transition between workspace sizes.
    await expect(page.locator('[data-desktop-windows]').locator('..')).toHaveCSS('transition-duration', '0s');
    const menu = (await page.getByRole('banner').boundingBox())!;
    const dock = (await page.getByRole('contentinfo').boundingBox())!;
    for (const title of ['About', 'Portfolio Command', 'Work', 'Career', 'Projects', 'Contact']) {
      const frame = page.getByRole('region', { name: title, exact: true });
      const grip = frame.getByRole('button', { name: 'Resize ' + title });
      const restore = frame.getByRole('button', { name: 'Restore ' + title });
      if (title !== 'About' && title !== 'Portfolio Command') {
        await page.getByRole('button', { name: 'Open ' + title, exact: true }).click();
        await expect(frame).toHaveAttribute('data-workspace', 'true');
        await restore.click();
      }
      await expect(grip).toHaveAttribute('data-window-control', 'resize');
      await expect.poll(async () => (await frame.boundingBox())?.width).toBeLessThan(1440);
      const initial = (await frame.boundingBox())!;
      await grip.press('ArrowLeft');
      await expect.poll(async () => (await frame.boundingBox())?.width, { message: title }).toBe(initial.width - 10);
      await grip.press('Shift+ArrowUp');
      await expect.poll(async () => (await frame.boundingBox())?.height, { message: title }).toBe(initial.height - 40);
      const handle = (await grip.boundingBox())!;
      await page.mouse.move(handle.x + handle.width / 2, handle.y + handle.height / 2);
      await page.mouse.down();
      await page.mouse.move(handle.x + handle.width / 2 + 10, handle.y + handle.height / 2 + 20);
      await page.mouse.up();
      const resized = { ...initial, height: initial.height - 20 };
      await expect.poll(() => frame.boundingBox(), { message: title }).toEqual(resized);
      await frame.getByRole('button', { name: 'Maximize ' + title }).click();
      await expect(frame).toHaveAttribute('data-workspace', 'true');
      await expect(grip).toBeHidden();
      await expect.poll(() => frame.boundingBox()).toEqual({
        x: 0, y: menu.y + menu.height, width: 1440, height: dock.y - menu.y - menu.height,
      });
      await restore.click();
      await expect.poll(() => frame.boundingBox()).toEqual(resized);
      await frame.getByRole('button', { name: 'Close ' + title }).click();
    }
  });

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
      .toEqual(['about', 'command']);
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

    await expect(page.getByTestId('micro-terminal')).toBeVisible();
    await expect(page.locator('[data-dock-app-id]')).toHaveCount(5);
    await expect(page.locator('[data-window-id="command"], [data-window-control="resize"], [data-dock-app-id="command"]')).toHaveCount(0);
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
  const svg = '/ben-portfolio/favicon.svg?v=bismuth-1';
  const png = '/ben-portfolio/bismuth.png';
  await expect(mark).toHaveAttribute('src', svg);
  await expect(page.locator('link[rel="icon"][type="image/svg+xml"]')).toHaveAttribute('href', svg);
  await expect(page.locator('link[rel="icon"][type="image/png"]')).toHaveAttribute('href', png);
  await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute('href', png);
  const fallback = await page.request.get(png);
  expect(fallback.ok()).toBe(true);
  expect(fallback.headers()['content-type']).toContain('image/png');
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
