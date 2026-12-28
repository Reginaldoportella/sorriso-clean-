import { expect, test } from '@playwright/test'

test('explorer switches treatments, accepts drag and arrow keys and releases its canvas', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('http://localhost:5175/')
  const section = page.locator('#explorar')
  const canvas = section.locator('canvas')
  await expect(canvas).toHaveCount(0)
  await section.evaluate(node => node.scrollIntoView({ behavior: 'instant' }))
  await expect(canvas).toBeVisible({ timeout: 15000 })
  await expect(page.locator('canvas')).toHaveCount(1)
  const radios = section.getByRole('radio')
  await expect(radios).toHaveCount(6)
  await radios.first().focus()
  for (let i = 0; i < 6; i++) {
    if (i) await page.keyboard.press('ArrowDown')
    await expect(radios.nth(i)).toBeChecked()
    const label = await radios.nth(i).evaluate(input => input.parentElement!.innerText)
    await expect(section.getByRole('heading', { level: 3 })).toHaveText(label)
    await expect(canvas).toHaveCount(1)
  }
  await page.keyboard.press('Tab')
  await expect(section.locator('.dental-object')).toBeFocused()
  await page.keyboard.press('ArrowLeft')
  await page.keyboard.press('Home')
  const box = (await canvas.boundingBox())!
  const x = box.x + box.width / 2
  const y = box.y + box.height / 2
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + 90, y + 25, { steps: 6 })
  await page.mouse.up()
  await section.getByRole('button', { name: 'Restaurar posição' }).click()
  await section.getByRole('link', { name: 'Agendar avaliação' }).click()
  await expect(page).toHaveURL(/#agendar$/)
  await expect(canvas).toHaveCount(0)
})

for (const mode of ['reduced motion', 'no WebGL']) {
  test(`static treatment previews with ${mode}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    if (mode === 'reduced motion') await page.emulateMedia({ reducedMotion: 'reduce' })
    else await page.addInitScript(() => {
      HTMLCanvasElement.prototype.getContext = () => null
    })
    await page.goto('http://localhost:5175/#explorar')
    const section = page.locator('#explorar')
    await section.evaluate(node => node.scrollIntoView({ behavior: 'instant' }))
    for (const label of await section.locator('label').all()) {
      await label.click()
      const id = await label.locator('input').inputValue()
      const preview = section.locator('img')
      await expect(preview).toHaveAttribute('src', `/tratamentos/${id}.webp`)
      await preview.evaluate(image => (image as HTMLImageElement).decode())
      await expect(section.locator('canvas')).toHaveCount(0)
    }
    await expect(section.getByRole('link')).toHaveAttribute('href', '#agendar')
  })
}


test('touch selection and rotation controls fit a small phone', async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 360, height: 800 }, hasTouch: true })
  try {
    await page.goto('http://localhost:5175/#explorar')
    const section = page.locator('#explorar')
    await section.evaluate(node => node.scrollIntoView({ behavior: 'instant' }))
    await section.locator('label').filter({ hasText: 'Clareamento' }).tap()
    await expect(section.getByRole('radio', { name: 'Clareamento' })).toBeChecked()
    await expect(section.getByRole('heading', { name: 'Clareamento' })).toBeVisible()
    const canvas = section.locator('canvas')
    await expect(canvas).toBeVisible({ timeout: 15000 })
    const before = await canvas.screenshot()
    await section.getByRole('button', { name: 'Girar para a direita' }).tap()
    await expect.poll(async () => (await canvas.screenshot()).equals(before)).toBe(false)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)
  } finally {
    await page.close()
  }
})
