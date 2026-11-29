import { hideSplash } from './splash'

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

test('the preloader stays long enough to be seen, then fades out and goes away', () => {
  document.body.innerHTML = '<div id="splash"></div>'
  hideSplash({ shownAt: 0, now: () => 300, minMs: 1200, fadeMs: 350 })
  const splash = document.getElementById('splash')!
  vi.advanceTimersByTime(800)
  expect(splash.classList.contains('hide')).toBe(false)
  vi.advanceTimersByTime(100)
  expect(splash.classList.contains('hide')).toBe(true)
  vi.advanceTimersByTime(400)
  expect(document.getElementById('splash')).toBeNull()
})

test('without a preloader in the page, nothing happens', () => {
  document.body.innerHTML = ''
  expect(() => hideSplash()).not.toThrow()
})
