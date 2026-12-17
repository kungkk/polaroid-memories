import { test, expect } from '@playwright/test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const appUrl = pathToFileURL(resolve(process.cwd(), 'index.html')).href;
const png = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/pXcAAAAASUVORK5CYII=',
  'base64'
);
const imageData = 'data:image/png;base64,' + png.toString('base64');

async function openApp(page) {
  await page.goto(appUrl);
  await expect(page.locator('#c')).toBeVisible();
}

async function addPhoto(page) {
  await page.locator('#add').setInputFiles({
    name: 'fixture.png',
    mimeType: 'image/png',
    buffer: png
  });
  await expect(page.locator('#gallery > div')).toHaveCount(1);
}

test('photo editing supports duplicate, undo, redo and remove', async ({ page }) => {
  await openApp(page);
  await addPhoto(page);

  await page.getByRole('button', { name: 'Duplicate' }).click();
  await expect(page.locator('#gallery > div')).toHaveCount(2);

  await page.locator('#pmUndo').click();
  await expect(page.locator('#gallery > div')).toHaveCount(1);

  await page.locator('#pmRedo').click();
  await expect(page.locator('#gallery > div')).toHaveCount(2);

  await page.getByRole('button', { name: 'Remove' }).first().click();
  await expect(page.locator('#gallery > div')).toHaveCount(1);
});

test('project loading restores a valid scene and rejects invalid input safely', async ({ page }) => {
  await openApp(page);
  const validProject = {
    version: 2,
    photos: [{ src: imageData, name: 'Loaded photo', x: 10, y: 10, w: 24, r: 0 }],
    background: null,
    backgroundSettings: { fit: 'cover', x: 50, y: 50, opacity: 100, blur: 0 },
    hold: 7,
    fade: 1.5,
    resolution: 1920,
    quality: 'ultra'
  };

  await page.locator('#load').setInputFiles({
    name: 'valid-project.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(validProject))
  });
  await expect(page.locator('#gallery > div')).toHaveCount(1);
  await expect(page.locator('#status')).toContainText('Project loaded and validated');

  await page.locator('#load').setInputFiles({
    name: 'invalid-project.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ version: 2, photos: [{ src: 'not-an-image', x: 0, y: 0, w: 24, r: 0 }] }))
  });
  await expect(page.locator('#status')).toContainText('Could not load project');
  await expect(page.locator('#gallery > div')).toHaveCount(1);
});

test('video export exposes cancellation and restores the editor', async ({ page }) => {
  await openApp(page);
  await addPhoto(page);
  await page.locator('#hold').fill('10');
  page.on('dialog', dialog => dialog.accept());

  await page.locator('#export').click();
  await page.locator('#cancelExport').waitFor({ state: 'visible', timeout: 20_000 });
  await page.locator('#cancelExport').click();

  await expect(page.locator('#status')).toContainText('Export cancelled');
  await expect(page.locator('#cancelExport')).toBeHidden();
  await expect(page.locator('#add')).toBeEnabled();
});
