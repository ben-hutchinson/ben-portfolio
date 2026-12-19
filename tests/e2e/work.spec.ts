import { expect, test } from '@playwright/test';
import { workItems } from '../../src/data/work';

const workFrame = '[data-window-id="work"]';

test.describe('Work.app', () => {
  test('preserves a direct Work detail through maximize and restore', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'Chromium', 'Focused Work acceptance runs in Chromium.');
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto('./#work/uv-ruff-migration');
    await expect(page.getByRole('button', { name: 'Restore Work' })).toBeVisible();
    await expect(page).toHaveURL(/#work\/uv-ruff-migration$/);
    await expect(page.getByRole('button', { name: 'Back to work' })).toBeVisible();
    await page.getByRole('button', { name: 'Restore Work' }).click();
    await expect(page).toHaveURL(/#work\/uv-ruff-migration$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Python Dependency Migration' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Back to work' })).toBeVisible();
    await page.getByRole('button', { name: 'Maximize Work' }).click();
    await expect(page.getByRole('button', { name: 'Restore Work' })).toBeVisible();
  });

  test('fills the viewport between the menu and dock on Work and Projects routes', async ({ page }, testInfo) => {
    test.skip(!['Chromium', 'WebKit', 'mobile-Safari'].includes(testInfo.project.name), 'Workspace geometry runs in Chromium and WebKit.');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const mobile = { width: 390, height: 844 };
    const viewports = testInfo.project.name === 'mobile-Safari' ? [mobile] : [{ width: 1720, height: 860 }, mobile];
    for (const viewport of viewports) {
      await page.setViewportSize(viewport);
      await page.goto('./#desktop');
      await expect(page.getByRole('heading', { level: 1, name: 'Ben Hutchinson' })).toBeVisible();
      for (const label of ['Work', 'Projects']) {
        await page.getByRole('navigation', { name: 'Portfolio applications' }).getByRole('button', { name: label }).click();
        const frame = page.locator(`[data-window-id="${label.toLowerCase()}"]`);
        await expect(frame).toHaveAttribute('data-maximized', 'true');
        await expect(frame).toHaveAttribute('data-workspace', 'true');
        await expect.poll(async () => (await frame.boundingBox())?.x).toBeCloseTo(0, 0);
        const bounds = await frame.boundingBox();
        const menu = await page.getByRole('banner').boundingBox();
        const dock = await page.getByRole('contentinfo').boundingBox();
        expect(bounds).not.toBeNull();
        expect(bounds?.width).toBeCloseTo(viewport.width, 0);
        expect(bounds?.y).toBeCloseTo((menu?.y ?? 0) + (menu?.height ?? 0), 0);
        expect((bounds?.y ?? 0) + (bounds?.height ?? 0)).toBeCloseTo(dock?.y ?? 0, 0);
        expect((dock?.y ?? 0) + (dock?.height ?? 0)).toBeCloseTo(viewport.height, 0);
      }
    }
  });

  test('supports direct catalogue/detail loading, reload, click, keyboard and browser history at desktop and mobile widths', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'Chromium', 'Focused Work acceptance runs in Chromium.');
    for (const viewport of [{ width: 1440, height: 1000 }, { width: 390, height: 844 }]) {
      await page.setViewportSize(viewport);
      for (const work of workItems) {
        const detailHash = `#work/${work.id}`;
        await page.goto(`./${detailHash}`);
        expect(new URL(page.url()).hash).toBe(detailHash);
        await expect(page.getByRole('heading', { level: 1, name: work.title })).toBeVisible();
        await page.reload();
        await expect(page.getByRole('heading', { level: 1, name: work.title })).toBeVisible();
        expect(new URL(page.url()).hash).toBe(detailHash);
        await page.goto('./#work');
        await expect(page).toHaveURL(/#work$/);
        const catalogue = page.locator(workFrame);
        await expect(catalogue.getByText(/featured case study/i)).toHaveCount(0);
        await expect(catalogue.locator('[data-featured]')).toHaveCount(0);
        await expect(catalogue.getByRole('button', { name: /^Open .+ case study$/ })).toHaveCount(3);
        const titles = catalogue.locator('[data-testid^="work-entry-"] :is(h1,h2)');
        await expect(titles).toHaveText(workItems.map(({ title }) => title));
        const styles = await titles.evaluateAll((headings) => headings.map((heading) => {
          const style = getComputedStyle(heading);
          return [style.fontSize, style.fontWeight, style.color];
        }));
        expect(styles[1]).toEqual(styles[0]);
        expect(styles[2]).toEqual(styles[0]);
        const open = catalogue.getByRole('button', { name: `Open ${work.title} case study` });
        await open.focus();
        await page.keyboard.press('Enter');
        await expect(page.getByRole('heading', { level: 1, name: work.title })).toBeInViewport();
        await expect(catalogue.getByRole('region', { name: 'Work content' })).toHaveJSProperty('scrollTop', 0);
        expect(new URL(page.url()).hash).toBe(detailHash);
        await page.reload();
        await expect(page.getByRole('heading', { level: 1, name: work.title })).toBeVisible();
        await expect(page.locator(workFrame).getByText(work.result, { exact: true })).toBeVisible();
        await page.getByRole('button', { name: 'Back to work' }).click();
        await expect(page).toHaveURL(/#work$/);
        await page.goBack();
        await expect(page.getByRole('heading', { level: 1, name: work.title })).toBeVisible();
        expect(new URL(page.url()).hash).toBe(detailHash);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
        if (viewport.width === 390) {
          await page.getByRole('button', { name: 'Career' }).click();
          await expect(page).toHaveURL(/#career$/);
          expect(await page.locator('[data-window-id]').evaluateAll((frames) => frames
            .filter((frame) => getComputedStyle(frame).display !== 'none')
            .map((frame) => frame.getAttribute('data-window-id')))).toEqual(['career']);
        }
      }
    }
  });

  test('opens directly with a keyboard-readable case outline and CV exit', async ({ page }, testInfo) => {
    await page.goto('./#work');
    await expect(page).toHaveURL(/#work$/);
    const frame = page.locator(workFrame);
    await expect(frame.getByRole('heading', { level: 1, name: 'Python Dependency Migration' })).toBeVisible();
    await expect(frame.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(frame.locator('[data-window-title]')).toHaveText('Work');
    await frame.getByRole('button', { name: 'Open Python Dependency Migration case study' }).click();
    const headings = await frame.locator('article').locator('h1, h2, h3, h4, h5, h6').evaluateAll((elements) => elements.map((element) => ({
      level: Number(element.tagName.slice(1)),
      text: element.textContent?.trim(),
    })));
    expect(headings).toEqual([
      { level: 1, text: 'Python Dependency Migration' },
      { level: 2, text: 'Problem' },
      { level: 2, text: 'Ownership' },
      { level: 2, text: 'Approach' },
      { level: 2, text: 'Rollout' },
      { level: 2, text: 'Outcome' },
      { level: 2, text: 'Public detail' },
    ]);
    await expect(frame.getByText(
      'Migrated 50+ repositories to uv and ruff, reducing average build time by four minutes',
      { exact: true },
    )).toBeVisible();
    await expect(frame.getByText('I proposed the uv/ruff migration.', { exact: true })).toBeVisible();
    await expect(frame.getByText(
      'I designed the base-Makefile implementation and rollout.',
      { exact: true },
    )).toBeVisible();
    await expect(frame.getByRole('list', { name: /technologies/i })).toHaveCount(0);
    await expect(frame.getByText('Python', { exact: true })).toHaveCount(0);
    await expect(frame.getByText('uv', { exact: true })).toHaveCount(0);
    await expect(frame.getByText('ruff', { exact: true })).toHaveCount(0);
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Download CV' })).toHaveAttribute('download', 'ben-hutchinson-cv.pdf');
    if (testInfo.project.name === 'Chromium') {
      await page.screenshot({ path: testInfo.outputPath('portfolio-os-task8-desktop.png'), fullPage: true });
    }
  });

  test('keeps the complete case readable without horizontal overflow on narrow screens', async ({ page }, testInfo) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('./#work/uv-ruff-migration');
    await expect(page.getByText('The work is internal, so no public repository or implementation detail is published.')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.getByRole('link', { name: 'Download CV' }).scrollIntoViewIfNeeded();
    await expect(page.getByRole('link', { name: 'Download CV' })).toBeVisible();
    if (testInfo.project.name === 'mobile-Chrome') {
      await page.screenshot({ path: testInfo.outputPath('portfolio-os-task8-mobile.png'), fullPage: true });
    }
  });
});
