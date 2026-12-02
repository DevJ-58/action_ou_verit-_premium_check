import { expect, test } from '@playwright/test'

test.use({ reducedMotion: 'no-preference' })

test('opening the app shows the logo turning, then the app', async ({ page }) => {
  await page.goto('./')
  const splash = page.locator('#splash')
  await expect(splash).toBeVisible()
  await expect(splash.locator('.sp-mark')).toHaveCSS('animation-name', 'sp-turn')
  await expect(splash).toHaveCount(0, { timeout: 5000 })
  await expect(page.getByRole('button', { name: /J’ai 18 ans ou plus/ })).toBeVisible()
})
