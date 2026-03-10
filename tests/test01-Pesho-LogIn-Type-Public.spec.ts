import { test, expect } from '@playwright/test';

test('Post and Verify Announcement', async ({ page }) => {
  const randomText = `TEST - ${Math.random().toString(36).substring(2, 10)}`;

  await test.step('Login Phase', async () => {
    await page.goto('');
    await page.getByRole('navigation').getByRole('link', { name: 'Login' }).click();

    await page.getByRole('textbox', { name: 'Username or Email' }).fill('Test-PESHO');
    await page.getByRole('textbox', { name: 'Password' }).fill('1234');

    await page.getByRole('button', { name: 'Login' }).click();

    await page.waitForLoadState('networkidle');
    await expect(page.getByRole('link', { name: 'Logout' })).toBeVisible({ timeout: 10000 });
  });

  await test.step('Create Announcement', async () => {
    await expect(page.locator('p').getByText(randomText)).not.toBeVisible();
    const postBox = page.getByRole('textbox', { name: 'Share something with the' });
    await postBox.scrollIntoViewIfNeeded();
    await postBox.click();
    await postBox.fill(randomText);
    await page.getByRole('button', { name: 'Post Announcement' }).click();
    await expect(page.locator('p').getByText(randomText).first()).toBeVisible();
  });

  await test.step('Navigation Integrity Check', async () => {
    await page.getByRole('link', { name: 'Polls' }).click();
    await page.waitForLoadState('domcontentloaded');
    await expect(page).toHaveURL(/.*page=polls/);

    await page.getByRole('link', { name: 'Directory' }).click();
    await page.getByRole('link', { name: 'Documents' }).click();
    await page.getByRole('link', { name: 'Public' }).click();
  });

  await test.step('Cleanup', async () => {
    await page.getByRole('link', { name: 'Logout' }).click();
    await expect(page.getByRole('navigation').getByRole('link', { name: 'Login' })).toBeVisible();
  });
});