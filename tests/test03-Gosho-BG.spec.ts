import { test, expect } from '@playwright/test';

test('Comment on latest post', async ({ page }) => {
  await page.goto('');

  await page.getByRole('navigation').getByRole('link', { name: 'Login' }).click();

  await page.getByRole('textbox', { name: 'Username or Email' }).pressSequentially('Test-гошо', { delay: 100 });
  await page.getByRole('textbox', { name: 'Password' }).fill('1234');
  await page.getByRole('button', { name: 'Login' }).click();

  const latestPost = page.locator('[id^="post-"]').first();
  const commentBox = latestPost.getByRole('textbox', { name: 'Add a comment...' });
  const replyButton = latestPost.getByRole('button', { name: 'Reply' });

  for (let i = 1; i <= 5; i++) {
    await commentBox.click();
    await commentBox.pressSequentially(`ТЕСТ - коментар номер ${i}`, { delay: 40 });
    await replyButton.click();
    
    // Optional: wait a moment for the UI to process the post before the next one
    await page.waitForTimeout(500); 
  }

  await page.getByRole('link', { name: 'Polls' }).click();
  await page.getByRole('link', { name: 'Public' }).click();
  await page.getByRole('link', { name: 'Logout' }).click();

  await expect(page.getByRole('navigation').getByRole('link', { name: 'Login' })).toBeVisible();
});