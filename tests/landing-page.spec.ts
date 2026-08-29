import { expect, test } from '@playwright/test'

test('desktop navigation, FAQ and assets work without browser errors', async ({ page }) => {
  const browserErrors: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error') browserErrors.push(message.text())
  })
  page.on('pageerror', (error) => browserErrors.push(error.message))

  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.goto('http://localhost:5175/')

  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.locator('#inicio img')).toHaveJSProperty('complete', true)

  await page.locator('nav[aria-label="Navegação principal"] a[href="#servicos"]').click()
  await expect(page).toHaveURL(/#servicos$/)

  await page.locator('#faq button').first().click()
  await expect(page.locator('#faq [data-state="open"]').last()).toBeVisible()

  expect(browserErrors).toEqual([])
})

test('mobile menu works and the page has no horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('http://localhost:5175/')

  await page.getByRole('button', { name: 'Abrir menu' }).click()
  const mobileNavigation = page.getByRole('navigation', { name: 'Navegação móvel' })
  await expect(mobileNavigation).toBeVisible()

  await mobileNavigation.getByRole('link', { name: 'Serviços' }).click()
  await expect(page).toHaveURL(/#servicos$/)

  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  )
  expect(hasHorizontalOverflow).toBe(false)
})
