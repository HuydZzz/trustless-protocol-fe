// Headless smoke test: load the built site, scroll through every section,
// capture console errors + screenshots at each scroll depth.
import puppeteer from 'puppeteer-core'
import { mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const CHROME =
  '/Users/mac/.cache/puppeteer/chrome/mac_arm-147.0.7727.56/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'
const URL = process.argv[2] || 'http://localhost:4173/'
const OUT = fileURLToPath(new globalThis.URL('../shots', import.meta.url))

mkdirSync(OUT, { recursive: true })

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--no-sandbox', '--hide-scrollbars', '--use-gl=angle'],
})
const page = await browser.newPage()
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 })

const errors = []
page.on('console', (msg) => {
  if (msg.type() === 'error') errors.push(msg.text())
})
page.on('pageerror', (err) => errors.push(`PAGEERROR: ${err.message}`))

await page.goto(URL, { waitUntil: 'networkidle0', timeout: 30000 })
await new Promise((r) => setTimeout(r, 2500))

const scrollTo = (y) =>
  page.evaluate((target) => {
    if (window.__lenis) window.__lenis.scrollTo(target, { immediate: true })
    else window.scrollTo(0, target)
  }, y)

const total = await page.evaluate(() => document.body.scrollHeight - window.innerHeight)
const stops = [0, 0.08, 0.18, 0.28, 0.38, 0.48, 0.58, 0.68, 0.78, 0.88, 0.96, 1]
for (let i = 0; i < stops.length; i++) {
  await scrollTo(Math.round(total * stops[i]))
  await new Promise((r) => setTimeout(r, 1400))
  await page.screenshot({ path: `${OUT}/shot-${String(i).padStart(2, '0')}.png` })
}

// mobile pass — fresh load at mobile viewport (matches a real mobile visit)
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 })
await page.reload({ waitUntil: 'networkidle0' })
await new Promise((r) => setTimeout(r, 2000))
const mTotal = await page.evaluate(() => document.body.scrollHeight - window.innerHeight)
for (let i = 0; i < 4; i++) {
  await scrollTo(Math.round((mTotal * i) / 3))
  await new Promise((r) => setTimeout(r, 1000))
  await page.screenshot({ path: `${OUT}/mobile-${i}.png` })
}

console.log('CONSOLE ERRORS:', errors.length ? errors : 'none')
await browser.close()
