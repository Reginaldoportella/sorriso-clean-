import { expect, test } from '@playwright/test'

test('service details are distinct and keyboard accessible', async ({ page }) => {
  await page.goto('http://localhost:5175/#servicos')
  const items = page.locator('#servicos .service')
  await expect(items).toHaveCount(6)
  await expect(page.locator('.treatments a')).toHaveCount(6)
  const descriptions = new Set<string>()
  for (const item of await items.all()) {
    const name = await item.getByRole('heading').innerText()
    const shortcut = page.locator('.treatments').getByRole('link', { name, exact: true })
    await expect(shortcut).toHaveAttribute('href', `#${await item.getAttribute('id')}`)
    const toggle = item.getByRole('button', { name: `Saiba mais sobre ${name}` })
    const panel = item.locator(`#${await toggle.getAttribute('aria-controls')}`)
    await toggle.press('Enter')
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await expect(panel).toBeVisible()
    descriptions.add(await panel.innerText())
    await toggle.press('Space')
    await expect(panel).toBeHidden()
    await expect(item.getByRole('link')).toHaveAttribute('href', '#agendar')
  }
  expect(descriptions.size).toBe(6)
})

for (const [width, height] of [[360, 800], [390, 844], [768, 1024], [1440, 900]]) {
  test(`Clareamento e agendamento em ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('http://localhost:5175/')
    await page.evaluate(() => document.fonts.ready)
    const belowHeader = async (selector: string) => {
      await expect.poll(() => page.locator(selector).evaluateAll(nodes =>
        nodes.length > 0 && nodes.every(node => {
          const rect = node.getBoundingClientRect()
          return rect.top >= document.querySelector('header')!.getBoundingClientRect().bottom - 1
            && rect.bottom <= innerHeight + 1
        })
      )).toBe(true)
    }
    await page.locator('.intro-actions a[href="#servicos"]').click()
    await expect(page).toHaveURL(/#servicos$/)
    await belowHeader('#servicos h2')
    const shortcut = page.locator('.treatments').getByRole('link', { name: 'Clareamento' })
    const card = page.locator('#clareamento')
    const toggle = card.getByRole('button', { name: 'Saiba mais sobre Clareamento' })
    const link = card.getByRole('link', { name: 'Agendar avaliação' })
    for (const keyboard of [false, true]) {
      if (keyboard) await shortcut.press('Enter')
      else await shortcut.click()
      await expect(page).toHaveURL(/#clareamento$/)
      await expect(toggle).toBeFocused()
      await expect(toggle).toHaveAttribute('aria-expanded', 'true')
      await expect(card.locator('#detalhe-clareamento')).toBeVisible()
      await belowHeader('#clareamento')
      if (keyboard) {
        await page.keyboard.press('Escape')
        await expect(toggle).toHaveAttribute('aria-expanded', 'false')
        await page.keyboard.press('Tab')
        await expect(link).toBeFocused()
        await page.keyboard.press('Enter')
      } else {
        await link.click()
      }
      await expect(page).toHaveURL(/#agendar$/)
      await belowHeader('#agendar h2, #agendar a')
      await expect(page.locator('#agendar a').first()).toHaveAttribute('href', /^https:\/\/wa\.me\/999999999\?text=/)
      await expect(page.locator('#agendar a').last()).toHaveAttribute('href', 'tel:+999999999')
    }
    if (width === 1440) {
      await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }))
      await belowHeader('#agendar h2, #agendar a')
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  })
}

for (const mode of ['reduced motion', 'without WebGL']) {
  test(mode, async ({ page }) => {
    if (mode === 'reduced motion') {
      await page.emulateMedia({ reducedMotion: 'reduce' })
    } else {
      await page.addInitScript(() => {
        HTMLCanvasElement.prototype.getContext = () => null
      })
    }
    await page.goto('http://localhost:5175/')
    await page.locator('.brand-scene').scrollIntoViewIfNeeded()
    await page.waitForLoadState('networkidle')
    await expect(page.locator('.brand-scene span')).toBeVisible()
    await expect(page.locator('.brand-scene canvas')).toHaveCount(0)
    if (mode === 'reduced motion') {
      await expect(page.locator('.dental-layout')).toHaveCSS('transition-duration', '0s')
    }
    for (const width of [320, 360, 390, 768, 851, 1024, 1440]) {
      await page.setViewportSize({ width, height: 850 })
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    }
  })
}
test('all public contact links use the demo number', async ({ page }) => {
  await page.goto('http://localhost:5175/')
  const whatsapp = page.locator('a[href^="https://wa.me/"]')
  const calls = page.locator('a[href^="tel:"]')
  await expect(whatsapp).toHaveCount(3)
  await expect(calls).toHaveCount(2)
  for (const link of await whatsapp.all()) {
    expect(new URL((await link.getAttribute('href'))!).pathname).toBe('/999999999')
  }
  for (const link of await calls.all()) {
    await expect(link).toHaveAttribute('href', 'tel:+999999999')
  }
  await expect(page.locator('footer')).toContainText('99-9999999')
})
