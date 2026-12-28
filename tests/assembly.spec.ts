import { test, expect, type Page } from '@playwright/test'

const url = 'http://localhost:5175/#explorar'
async function visit(page: Page) {
  await page.goto(url, { waitUntil: 'domcontentloaded' })
  const region = page.locator('#explorar')
  await region.evaluate(e => e.scrollIntoView({ behavior: 'instant' }))
  return region
}

// Inspect the composited pixels, excluding the orbit and its contact shadow.
async function expectSubject(page: Page) {
  const shot = await page.locator('.dental-object').screenshot()
  const count = await page.evaluate(async data => {
    const image = new Image()
    image.src = 'data:image/png;base64,' + data
    await image.decode()
    const surface = document.createElement('canvas')
    surface.width = surface.height = 80
    const paint = surface.getContext('2d')!
    paint.drawImage(image, 0, 0, 80, 80)
    const rgba = paint.getImageData(17, 16, 46, 46).data
    let pixels = 0
    for (let i = 0; i < rgba.length; i += 4) {
      if (rgba[i+1] < 204 || rgba[i] > 239) pixels++
    }
    return pixels
  }, shot.toString('base64'))
  expect(count).toBeGreaterThan(45)
}

test('poster stays painted during delayed startup and rapid selection', async ({ page }) => {
  let resume!: () => void
  const gate = new Promise<void>(resolve => { resume = resolve })
  await page.route('**/dentalViewer.ts*', async route => {
    await gate
    await route.continue()
  })
  const region = await visit(page)
  await region.locator('label').filter({ hasText: 'Periodontia' }).click()
  await expect(region.locator('img')).toHaveAttribute('src', '/tratamentos/periodontia.webp')
  await expectSubject(page)
  await region.locator('label').filter({ hasText: 'Implantodontia' }).click()
  await expect(region.locator('img')).toBeVisible()
  await expectSubject(page)
  await region.locator('input').evaluateAll(controls => {
    for (const i of [4, 0, 1, 5, 0]) (controls[i] as HTMLInputElement).click()
  })
  resume()
  await expect(region.locator('canvas[data-model="implantodontia"]')).toBeVisible({ timeout: 15000 })
  await expect(region.getByRole('heading', { name: 'Implantodontia' })).toBeVisible()
  await expectSubject(page)
  for (const id of ['ortodontia', 'implantodontia']) {
    await region.locator(`input[value="${id}"]`).evaluate(el => (el as HTMLInputElement).click())
    await expectSubject(page)
    await expect(region.locator('canvas')).toHaveAttribute('data-model', id)
    await expectSubject(page)
  }
})

test('module failure preserves the selected poster and appointment link', async ({ page }) => {
  await page.route('**/dentalViewer.ts*', route => route.abort())
  const region = await visit(page)
  await region.locator('label').filter({ hasText: 'Estética dental' }).click()
  await expect(region.locator('img')).toHaveAttribute('src', '/tratamentos/estetica-dental.webp')
  await expectSubject(page)
  await expect(region.getByRole('button')).toHaveCount(0)
  await expect(region.getByRole('link')).toHaveAttribute('href', '#agendar')
})

test('assembly replays without moving focus, yields to input and runs once per visit', async ({ page }) => {
  const region = await visit(page)
  const canvas = region.locator('canvas')
  const replay = region.getByRole('button', { name: 'Rever montagem' })
  await expect(canvas).toHaveAttribute('data-assembly', 'complete', { timeout: 15000 })
  await replay.click()
  await expect(replay).toBeFocused()
  await expect(canvas).toHaveAttribute('data-assembly', 'playing')
  await region.locator('.dental-object').press('ArrowRight')
  await expect(canvas).toHaveAttribute('data-assembly', 'complete')
  await region.locator('label').filter({ hasText: 'Estética dental' }).click()
  await expect(canvas).toHaveAttribute('data-assembly', 'playing')
  const box = (await canvas.boundingBox())!
  const x = box.x + box.width/2, y = box.y + box.height/2
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x+50,y)
  await page.mouse.up()
  await expect(canvas).toHaveAttribute('data-assembly', 'complete')
  await replay.click()
  await region.locator('label').filter({ hasText: 'Periodontia' }).click()
  await expect(replay).toHaveCount(0)
  await region.locator('label').filter({ hasText: 'Implantodontia' }).click()
  await expect(canvas).toHaveAttribute('data-model', 'implantodontia')
  expect(await canvas.getAttribute('data-assembly')).toBe('complete')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(replay).toHaveCount(0)
  await expect(region.locator('img')).toBeVisible()
})

test('touch rotation interrupts a replay without blocking vertical scrolling', async ({ browser }) => {
  const page = await browser.newPage({ hasTouch: true, isMobile: true, viewport: { width: 360, height: 800 } })
  try {
    const region = await visit(page)
    await region.getByRole('button', { name: 'Rever montagem' }).tap()
    await region.getByRole('button', { name: 'Girar para a direita' }).tap()
    await expect(region.locator('canvas')).toHaveAttribute('data-assembly', 'complete')
    const box = (await region.locator('.dental-object').boundingBox())!
    const y = Math.min(690, box.y+box.height/2)
    const start = await page.evaluate(() => scrollY)
    const session = await page.context().newCDPSession(page)
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 180, y }] })
    for (const dy of [20,50,90,150]) {
      await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 180, y: y-dy }] })
    }
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(start)
    await region.getByRole('link').tap()
    await expect(page).toHaveURL(/#agendar$/)
  } finally {
    await page.close()
  }
})

test('late poster cannot supersede the last choice', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  let release!: () => void
  const gate = new Promise<void>(resolve => { release = resolve })
  await page.route('**/tratamentos/periodontia.webp', async route => {
    await gate
    await route.continue()
  })
  const region = await visit(page)
  const pending = page.waitForRequest('**/tratamentos/periodontia.webp')
  await region.locator('label').filter({ hasText: 'Periodontia' }).click()
  await pending
  await expect(region.getByRole('heading', { name: 'Implantodontia' })).toBeVisible()
  await region.locator('label').filter({ hasText: 'Ortodontia' }).click()
  await expect(region.locator('img')).toHaveAttribute('src', '/tratamentos/ortodontia.webp')
  const finished = page.waitForResponse('**/tratamentos/periodontia.webp')
  release()
  await (await finished).finished()
  await expectSubject(page)
  await expect(region.getByRole('radio', { name: 'Ortodontia', exact: true })).toBeChecked()
  await expect(region.getByRole('heading', { name: 'Ortodontia', exact: true })).toBeVisible()
  await expect(region.locator('img')).toHaveAttribute('src', '/tratamentos/ortodontia.webp')
})
