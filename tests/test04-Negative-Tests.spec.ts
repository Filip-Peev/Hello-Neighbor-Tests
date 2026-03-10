import { test, expect } from '@playwright/test';

test.describe('Negative & Security Tests', () => {

  test('Login with incorrect credentials', async ({ page }) => {
    await page.goto('');
    await page.getByRole('navigation').getByRole('link', { name: 'Login' }).click();

    await page.getByRole('textbox', { name: 'Username or Email' }).fill('Test-PESHO');
    await page.getByRole('textbox', { name: 'Password' }).fill('WRONG_PASSWORD');
    await page.getByRole('button', { name: 'Login' }).click();

    // Verify error message exists and we are NOT logged in
    await expect(page.getByText(/invalid|error|incorrect/i)).toBeVisible();
    await expect(page.getByRole('link', { name: 'Logout' })).not.toBeVisible();
  });

  test('Access private page without login', async ({ page }) => {
    // Attempting to bypass the UI and go straight to the Polls page
    await page.goto('index.php?page=documents');

    // Expect the system to redirect us back to login or show the login link
    await expect(page.getByRole('navigation').getByRole('link', { name: 'Login' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Logout' })).not.toBeVisible();
  });

  test('Submit empty announcement', async ({ page }) => {
    // Login first
    await page.goto('');
    await page.getByRole('navigation').getByRole('link', { name: 'Login' }).click();
    await page.getByRole('textbox', { name: 'Username or Email' }).fill('Test-PESHO');
    await page.getByRole('textbox', { name: 'Password' }).fill('1234');
    await page.getByRole('button', { name: 'Login' }).click();

    const postButton = page.getByRole('button', { name: 'Post Announcement' });

    // Ensure the button doesn't create a blank post or shows a validation error
    await postButton.click();

    // We check that no empty paragraph was added to the feed
    const emptyPosts = page.locator('p').filter({ hasText: /^$/ });
    await expect(emptyPosts).toHaveCount(0);
  });

  test('XSS script injection attempt', async ({ page }) => {
    // Login first
    await page.goto('');
    await page.getByRole('navigation').getByRole('link', { name: 'Login' }).click();
    await page.getByRole('textbox', { name: 'Username or Email' }).fill('Test-PESHO');
    await page.getByRole('textbox', { name: 'Password' }).fill('1234');
    await page.getByRole('button', { name: 'Login' }).click();

    const maliciousCode = '<script>alert("XSS")</script>';

    await page.getByRole('textbox', { name: 'Share something with the' }).fill(maliciousCode);
    await page.getByRole('button', { name: 'Post Announcement' }).click();

    // The text should be rendered as plain text, NOT executed as a script
    await expect(page.locator('p').getByText(maliciousCode).first()).toBeVisible();
    await page.getByRole('link', { name: 'Logout' }).click();
  });

});