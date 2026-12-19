/// <reference lib="dom" />
/**
 * Builds the app, serves it with `vite preview`, and captures the README screenshots
 * and demo GIF with Playwright. Run with `npm run screenshots`.
 *
 * Monster illustrations are loaded from the D&D 5e API, so this needs a network connection.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { chromium, type Page } from 'playwright'
import sharp from 'sharp'
import { build, preview } from 'vite'

const OUT = new URL('../docs/screenshots/', import.meta.url)
const PORT = 4321

async function save(name: string, png: Buffer, width: number) {
  const file = new URL(name, OUT)
  await sharp(png).resize({ width }).webp({ quality: 82 }).toFile(fileURLToPath(file))
  console.log(`  ${name}`)
}

/** Waits until the dataset has loaded and every visible image has finished. */
async function settle(page: Page) {
  await page.waitForLoadState('networkidle')
  await page.evaluate(() =>
    Promise.all(
      [...document.images].map((img) =>
        img.complete ? null : new Promise((r) => img.addEventListener('load', r, { once: true })),
      ),
    ),
  )
  await page.waitForTimeout(250)
}

async function main() {
  await build({ logLevel: 'warn' })
  const server = await preview({ preview: { port: PORT, strictPort: true }, logLevel: 'warn' })
  const base = `http://localhost:${PORT}/dnd-bestiary/#`
  const browser = await chromium.launch()
  await mkdir(OUT, { recursive: true })

  try {
    // Desktop, light theme, 2× pixels for sharp text after resizing.
    const desktop = await browser.newPage({
      viewport: { width: 1280, height: 800 },
      deviceScaleFactor: 2,
      colorScheme: 'light',
    })

    await desktop.goto(`${base}/?type=dragon&sort=cr-desc`)
    await settle(desktop)
    await save('bestiary-list.webp', await desktop.screenshot(), 1600)

    await desktop.goto(`${base}/monsters/adult-red-dragon`)
    await settle(desktop)
    await save('stat-block.webp', await desktop.screenshot(), 1600)

    await desktop.goto(`${base}/encounter?party=4x5&m=goblin*6_bugbear*2_owlbear`)
    await settle(desktop)
    await save('encounter-builder.webp', await desktop.screenshot(), 1600)

    await desktop.goto(`${base}/monsters/owlbear`)
    await settle(desktop)
    const similar = desktop.getByRole('region', { name: 'Similar monsters' })
    await similar.locator('summary').click()
    await save('similar-monsters.webp', await similar.screenshot(), 1600)

    // Phone, dark theme.
    const phone = await browser.newPage({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 3,
      colorScheme: 'dark',
      isMobile: true,
      hasTouch: true,
    })
    await phone.goto(`${base}/monsters/lich`)
    await settle(phone)
    await save('mobile-dark.webp', await phone.screenshot(), 780)

    await recordDemo(browser, base)
  } finally {
    await browser.close()
    await new Promise<void>((resolve) => server.httpServer.close(() => resolve()))
  }
}

/** A short walkthrough: search, filter, open a stat block, add it to an encounter. */
async function recordDemo(browser: Awaited<ReturnType<typeof chromium.launch>>, base: string) {
  const page = await browser.newPage({
    viewport: { width: 1100, height: 720 },
    deviceScaleFactor: 1,
    colorScheme: 'light',
  })
  const frames: Buffer[] = []
  const delays: number[] = []
  const shot = async (ms: number) => {
    frames.push(await page.screenshot())
    delays.push(ms)
  }

  await page.goto(`${base}/`)
  await page.evaluate(() => localStorage.clear())
  await settle(page)
  await shot(1200)

  const search = page.getByRole('searchbox')
  for (const letter of 'bear') {
    await search.press(letter)
    await shot(150)
  }
  await shot(900)

  await page.getByRole('combobox', { name: 'Sort by' }).selectOption('cr-desc')
  await shot(1400)

  await page.getByRole('link', { name: /Owlbear/ }).click()
  await settle(page)
  await page.waitForFunction(() => {
    const img = document.querySelector<HTMLImageElement>('.monster-figure img')
    return !img || img.naturalWidth > 0
  })
  await shot(2600)

  // Owlbear alone is medium for four level-3 characters; goblins push it to hard, then deadly.
  await page.getByRole('button', { name: 'Add to encounter' }).click()
  await settle(page)
  await shot(1800)

  await page.getByRole('searchbox').fill('goblin')
  await shot(900)
  await page.getByRole('button', { name: 'Add Goblin', exact: true }).click()
  await shot(1600)
  await page.getByRole('group', { name: 'Number of Goblin' }).getByLabel('Increase').click()
  await shot(2800)

  // Resize each frame first: resizing the joined image would flatten the animation.
  const small = await Promise.all(
    frames.map((f) => sharp(f).resize({ width: 880 }).png().toBuffer()),
  )
  const gif = await sharp(small, { join: { animated: true } })
    .gif({ delay: delays, loop: 0, effort: 7, colours: 96 })
    .toBuffer()
  await writeFile(new URL('demo.gif', OUT), gif)
  console.log(`  demo.gif (${frames.length} frames, ${(gif.length / 1024).toFixed(0)} KB)`)
}

await main()
