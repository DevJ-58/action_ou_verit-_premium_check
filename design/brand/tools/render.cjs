// Renders SVG files to transparent PNGs, and HTML snippets to PNGs, with the app's fonts.
// Usage: node render.cjs svg <out-width> <files…>   |   node render.cjs html <jobs.json>
const { chromium } = require('playwright')
const fs = require('fs'), path = require('path')
const NM = path.resolve(__dirname, '../../../node_modules')
// Fonts are embedded: a page opened from memory may not read files from the disk.
const embed = (rel) => `url(data:font/woff2;base64,${fs.readFileSync(path.join(NM, rel)).toString('base64')}) format('woff2')`
const FONTS = `
@font-face{font-family:DMS;src:${embed('@fontsource/dm-serif-display/files/dm-serif-display-latin-400-normal.woff2')}}
@font-face{font-family:DMS;font-style:italic;src:${embed('@fontsource/dm-serif-display/files/dm-serif-display-latin-400-italic.woff2')}}
@font-face{font-family:PJS;font-weight:100 900;src:${embed('@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2')}}
*{box-sizing:border-box}html,body{margin:0;height:100%}body{font-family:PJS,sans-serif;color:#1a1726}`
;(async () => {
  const [mode, ...args] = process.argv.slice(2)
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
  const p = await b.newPage()
  if (mode === 'svg') {
    const width = Number(args[0])
    for (const f of args.slice(1)) {
      const svg = fs.readFileSync(f, 'utf8')
      const [, vw, vh] = svg.match(/viewBox="[-\d.]+ [-\d.]+ ([\d.]+) ([\d.]+)"/)
      const h = Math.round((width * vh) / vw)
      await p.setViewportSize({ width, height: h })
      await p.setContent(`<style>${FONTS}html,body{background:transparent}</style>${svg.replace('<svg ', `<svg style="display:block;width:${width}px;height:${h}px" `)}`)
      await p.screenshot({ path: f.replace(/\.svg$/, '.png'), omitBackground: true })
    }
  } else {
    for (const job of JSON.parse(fs.readFileSync(args[0], 'utf8'))) {
      await p.setViewportSize({ width: job.w, height: job.h })
      await p.setContent(`<!doctype html><meta charset="utf-8"><style>${FONTS}${job.css ?? ''}</style>${job.html}`)
      await p.evaluate(() => document.fonts.ready)
      await p.waitForTimeout(100)
      fs.mkdirSync(path.dirname(job.out), { recursive: true })
      await p.screenshot({ path: job.out })
    }
  }
  await b.close()
})()
