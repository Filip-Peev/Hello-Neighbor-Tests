import { test, expect } from '@playwright/test';

test('DELETE IVAN POSTS', async ({ page }) => {

  await test.step('Login as Ivan', async () => {
    await page.goto('index.php?page=login');
    await page.getByRole('textbox', { name: 'Username or Email' }).fill('Test-ivan');
    await page.getByRole('textbox', { name: 'Password' }).fill('1234');
    await page.getByRole('button', { name: 'Login' }).click();

    // Ensure we land on the feed where posts are visible
    await page.waitForURL(/.*page=feed/);
    await page.waitForLoadState('networkidle');
  });

  await test.step('Delete Ivan’s Test/XSS Posts', async () => {
    // 1. Setup Dialog Listener (Auto-accept 'Are you sure?')
    page.on('dialog', async dialog => {
      console.log(`Accepted Ivan's Dialog: ${dialog.message()}`);
      await dialog.accept();
    });

    // 2. The Selective Loop
    while (true) {
      // Find the first post that belongs to Ivan AND has test content
      const ivansPost = page.locator('div.post-container, [id^="post-"]')
        .filter({ hasText: 'Ivan' })
        .filter({ hasText: /TEST -|<script>alert\("XSS"\)<\/script>/ })
        .first();

      // If Ivan has no more test posts on the current page, exit
      if (await ivansPost.count() === 0) {
        console.log('Ivan is all clean! No more specific test posts found.');
        break;
      }

      const deleteBtn = ivansPost.locator('button.delete-button');

      if (await deleteBtn.isVisible()) {
        console.log('Deleting Ivan\'s post...');

        // Force the click to bypass the "Notice removed" overlay
        await deleteBtn.click({ force: true });

        // 3. Refresh to clear the flash message and update the DOM
        await page.waitForLoadState('networkidle');
        await page.reload({ waitUntil: 'networkidle' });

        // Small buffer for server-side processing
        await page.waitForTimeout(500);
      } else {
        // Safety break: if we find a post but can't see a delete button
        console.log('Post found but delete button is missing (check permissions).');
        break;
      }
    }
  });

  await test.step('Logout', async () => {
    // Navigate to feed to ensure the logout button is in the expected place
    await page.goto('index.php?page=feed');
    const logoutBtn = page.getByRole('link', { name: 'Logout' });
    if (await logoutBtn.isVisible()) {
      await logoutBtn.click({ force: true });
      await expect(page.getByRole('navigation').getByRole('link', { name: 'Login' })).toBeVisible();
    }
  });
});