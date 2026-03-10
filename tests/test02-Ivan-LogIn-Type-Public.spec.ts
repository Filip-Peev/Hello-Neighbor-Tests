import { test, expect } from '@playwright/test';

test('human-like typing test', async ({ page }) => {
  const randomText = `TEST - ${Math.random().toString(36).substring(2, 10)}`;

  await page.goto('');

  await page.getByRole('navigation').getByRole('link', { name: 'Login' }).click();

  const usernameField = page.getByRole('textbox', { name: 'Username or Email' });
  await usernameField.click();
  await usernameField.pressSequentially('Test-ivan', { delay: 100 });
  await usernameField.press('Tab');

  await page.getByRole('textbox', { name: 'Password' }).pressSequentially('1234', { delay: 100 });
  await page.getByRole('button', { name: 'Login' }).click();

  const announcementField = page.getByRole('textbox', { name: 'Share something with the' });
  await announcementField.click();
  await announcementField.pressSequentially(randomText, { delay: 100 });
  await page.getByRole('button', { name: 'Post Announcement' }).click();

  await page.getByRole('link', { name: 'Polls' }).click();
  await page.getByRole('link', { name: 'Directory' }).click();
  await page.getByRole('link', { name: 'Ivan' }).click();
  await page.getByRole('link', { name: 'View' }).click();
  await page.getByRole('link', { name: 'Documents' }).click();
  await page.getByRole('link', { name: 'Polls' }).click();
  await page.getByRole('link', { name: 'Public' }).click();

  await page.getByRole('link', { name: 'Logout' }).click();
  await expect(page.getByRole('navigation').getByRole('link', { name: 'Login' })).toBeVisible();
});