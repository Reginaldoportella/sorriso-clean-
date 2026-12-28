import { expect, test } from '@playwright/test'

test('rapid changes keep one viewer and motion preferences preserve the selection', async ({ page }) => {
  await page.goto('http://localhost:5175/#explorar')
  const section = page.locator('#explorar')
  await section.evaluate(node => node.scrollIntoView({ behavior: 'instant' }))
  const canvas = section.locator('canvas')
  await expect(canvas).toBeVisible({ timeout: 15000 })
  const radios = section.getByRole('radio')
  await radios.first().focus()
  for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowRight')
  await expect(section.getByRole('heading', { name: 'Periodontia' })).toBeVisible()
  await expect(canvas).toHaveCount(1)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(canvas).toHaveCount(0)
  await expect(section.locator('img')).toHaveAttribute('src', '/tratamentos/periodontia.webp')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(canvas).toBeVisible({ timeout: 15000 })
  await expect(radios.nth(4)).toBeChecked()
  await expect(page.locator('canvas')).toHaveCount(1)
})

test('the viewer stops drawing after rotation and resumes on keyboard input', async ({ page }) => {
  await page.addInitScript(() => {
    const gl = WebGL2RenderingContext.prototype
    const draw = gl.drawElements
    gl.drawElements = function (...args) {
      if (this.canvas instanceof HTMLCanvasElement && this.canvas.closest('.dental-object')) {
        this.canvas.dataset.draws = String(Number(this.canvas.dataset.draws ?? 0) + 1)
      }
      draw.apply(this, args)
    }
  })
  await page.goto('http://localhost:5175/#explorar')
  const section = page.locator('#explorar')
  await section.evaluate(node => node.scrollIntoView({ behavior: 'instant' }))
  const canvas = section.locator('canvas')
  await expect(canvas).toHaveAttribute('data-draws', /[1-9]/, { timeout: 15000 })
  const stage = section.locator('.dental-object')
  const first = await canvas.getAttribute('data-draws')
  await stage.press('ArrowRight')
  await expect(canvas).not.toHaveAttribute('data-draws', first!)
  await expect.poll(async () => canvas.evaluate(async element => {
    const before = element.getAttribute('data-draws')
    for (let i = 0; i < 10; i++) await new Promise(requestAnimationFrame)
    return element.getAttribute('data-draws') === before
  }), { timeout: 10000 }).toBe(true)
  const stopped = await canvas.getAttribute('data-draws')
  await stage.press('Home')
  await expect(canvas).not.toHaveAttribute('data-draws', stopped!)
})
