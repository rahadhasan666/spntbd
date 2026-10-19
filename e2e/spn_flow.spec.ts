import { test, expect } from '@playwright/test';

test.describe('Scout Protective Network (SPN) Platform E2E Flows', () => {
  test('Homepage displays official headline, mission, and live verified metrics', async ({ page }) => {
    await page.goto('/');

    // Check brand headline
    await expect(page.locator('h1')).toContainText('Empowering Scouts. Protecting Every Journey.');

    // Check emergency disclaimer notice
    await expect(page.locator('text=Safety Notice: SPN is not an emergency service')).toBeVisible();

    // Check verified database stat cards
    await expect(page.locator('text=Verified Network Metrics')).toBeVisible();
    await expect(page.locator('text=Active Chapters')).toBeVisible();
  });

  test('Public verification safely validates Member ID without revealing PII', async ({ page }) => {
    await page.goto('/membership/verify/SPN-2026-0042');

    // Confirm verified active status
    await expect(page.locator('text=Official Registry Match')).toBeVisible();
    await expect(page.locator('text=SPN-2026-0042')).toBeVisible();
    await expect(page.locator('text=Farhan Kabir')).toBeVisible();

    // Confirm that private fields are NOT leaked in DOM
    const bodyText = await page.textContent('body');
    expect(bodyText).not.toContain('+880 1614 000004'); // Member private phone
    expect(bodyText).not.toContain('House 14, Road 3, Sylhet'); // Private home address
  });

  test('Confidential safeguarding reporting lodges incident and returns reference', async ({ page }) => {
    await page.goto('/safeguarding/report');

    // Check emergency advisory alert
    await expect(page.locator('text=Immediate Danger Notice')).toBeVisible();

    // Fill form
    await page.fill('textarea[id*="Detailed Narrative"]', 'Observed critical safety violation during night camp assembly with lack of two-deep adult supervision.');
    await page.check('input[type="checkbox"]'); // Consent checkbox

    await page.click('button:has-text("Submit Confidential Safeguarding Report")');

    // Confirm case registered
    await expect(page.locator('text=Confidential Report Registered')).toBeVisible();
    await expect(page.locator('text=SPN-SAFE-')).toBeVisible();
  });
});
