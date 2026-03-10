import { test, expect } from '@playwright/test';

test('DELETE PESHO POSTS', async ({ page }) => {

  await test.step('Login as Pesho', async () => {
    await page.goto('index.php?page=login');
    await page.getByRole('textbox', { name: 'Username or Email' }).fill('Test-PESHO');
    await page.getByRole('textbox', { name: 'Password' }).fill('1234');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForURL(/.*page=feed/);
  });

  await test.step('Delete Only My Test/XSS Posts', async () => {
    page.on('dialog', async dialog => {
      await dialog.accept();
    });

    while (true) {
      // 1. IMPROVED LOCATOR: 
      // This specifically looks for a post-container that contains BOTH:
      // - The name "Pesho" (to ensure ownership)
      // - The test prefix (TEST - or the XSS script)
      const myPost = page.locator('div.post-container, [id^="post-"]')
        .filter({ hasText: 'Pesho' }) // Ensure it's Pesho's post
        .filter({ hasText: /TEST -|<script>alert\("XSS"\)<\/script>/ }) // Ensure it's test data
        .first();

      // 2. Check if a match exists anywhere on the current page
      if (await myPost.count() === 0) {
        console.log('No more Pesho test posts found on this page.');
        break;
      }

      const deleteBtn = myPost.locator('button.delete-button');

      if (await deleteBtn.isVisible()) {
        console.log('Deleting Pesho\'s post...');
        await deleteBtn.click({ force: true });

        // 3. Handle the "Notice removed" flash message and refresh
        await page.waitForLoadState('networkidle');
        await page.reload({ waitUntil: 'networkidle' });
        await page.waitForTimeout(500);
      } else {
        // If we find the post but no delete button (maybe not the author?), 
        // we must break to avoid an infinite loop.
        console.log('Post found but delete button missing. Stopping.');
        break;
      }
    }
  });

  await test.step('Logout', async () => {
    await page.goto('index.php?page=feed');
    const logoutBtn = page.getByRole('link', { name: 'Logout' });
    if (await logoutBtn.isVisible()) {
      await logoutBtn.click({ force: true });
    }
  });
});