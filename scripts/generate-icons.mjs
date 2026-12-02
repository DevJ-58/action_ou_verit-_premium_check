// Renders design/logo.svg to the PNG icons the PWA manifest needs.
// Usage: node scripts/generate-icons.mjs  (uses Playwright's Chromium; set PW_CHROMIUM_PATH if needed)
import { readFileSync, writeFileSync } from 'node:fs'
import { chromium } from 'playwright'

const svg = readFileSync('design/logo.svg', 'utf8')
const targets = [
  // The mark keeps a margin; maskable icons keep it inside Android's safe circle.
  { file: 'public/icons/icon-192.png', size: 192, padding: 0.14 },
  { file: 'public/icons/icon-512.png', size: 512, padding: 0.14 },
  { file: 'public/icons/maskable-512.png', size: 512, padding: 0.24 },
  { file: 'public/icons/apple-touch-icon.png', size: 180, padding: 0.16 },
  { file: 'public/icons/favicon-64.png', size: 64, padding: 0.08 },
]

const browser = await chromium.launch(
  process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : {},
)
const page = await browser.newPage()
for (const { file, size, padding } of targets) {
  const inner = Math.round(size * (1 - padding * 2))
  await page.setViewportSize({ width: size, height: size })
  await page.setContent(
    `<body style="margin:0;background:#0f0e1a;display:grid;place-items:center;height:${size}px">
       <div style="width:${inner}px;height:${inner}px">${svg.replace('<svg ', `<svg width="${inner}" height="${inner}" `)}</div>
     </body>`,
  )
  await page.screenshot({ path: file })
  console.log('wrote', file)
}
await browser.close()

// Scalable favicon: the mark on a rounded night tile.
const inner = svg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')
writeFileSync(
  'public/favicon.svg',
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><rect width="256" height="256" rx="56" fill="#0f0e1a"/><g transform="translate(28 28) scale(0.78)">${inner}</g></svg>\n`,
)
console.log('wrote public/favicon.svg')
