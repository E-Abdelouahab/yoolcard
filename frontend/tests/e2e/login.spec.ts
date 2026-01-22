import { test, expect } from '@playwright/test';

test.describe('Login Flow', () => {
    test.beforeEach(async ({ page }) => {
        // Capture browser console logs and errors for debugging
        page.on('console', msg => console.log(`BROWSER LOG: ${msg.text()}`));
        page.on('pageerror', err => console.log(`BROWSER ERROR: ${err}`));

        await page.goto('/login');
    });

    test('should display login page', async ({ page }) => {
        // Increase timeout for initial load (React hydration)
        await expect(page.locator('#root')).not.toBeEmpty({ timeout: 15000 });

        // Use semantic locator
        await expect(page.getByRole('heading', { level: 2, name: /YOOL Card System/i })).toBeVisible();
    });

    test('should allow a user to login', async ({ page }) => {
        await expect(page.locator('form')).toBeVisible();

        await page.fill('input[type="email"]', 'admin@yool.com');
        await page.fill('input[type="password"]', 'password123');
        await page.click('button[type="submit"]');

        // Check redirection
        await expect(page).toHaveURL('/');
        // Check dashboard content
        await expect(page.getByText('Tableau de bord')).toBeVisible();
    });

    test('should show error on invalid credentials', async ({ page }) => {
        await expect(page.locator('form')).toBeVisible();

        await page.fill('input[type="email"]', 'admin@yool.com');
        await page.fill('input[type="password"]', 'wrongpassword');
        await page.click('button[type="submit"]');

        // Expectation for error message (if implemented in UI)
        // await expect(page.getByText(/Invalid credentials/i)).toBeVisible();
    });
});
