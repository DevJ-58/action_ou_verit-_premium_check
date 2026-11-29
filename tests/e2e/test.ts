import { test as base } from '@playwright/test'

export { expect, type Page } from '@playwright/test'

/**
 * - The preloader (about a second at start) is skipped, so taps are never held back by it.
 * - Tests that are not about the step-by-step guide start with every guide already seen
 *   (tests/e2e/guide.spec.ts sets `guidesSeen: false` to test the guide itself).
 */
export const test = base.extend<{ guidesSeen: boolean }>({
  guidesSeen: [true, { option: true }],
  context: async ({ context, guidesSeen }, provide) => {
    await context.addInitScript(() => {
      document.addEventListener('DOMContentLoaded', () =>
        document.getElementById('splash')?.remove(),
      )
    })
    if (guidesSeen) {
      await context.addInitScript(() => {
        try {
          const saved = JSON.parse(localStorage.getItem('av:settings') ?? 'null') ?? {
            state: {},
            version: 1,
          }
          saved.state = { ...saved.state, toursSeen: ['home', 'lobby', 'game'] }
          localStorage.setItem('av:settings', JSON.stringify(saved))
        } catch {
          // Storage unavailable: nothing to do.
        }
      })
    }
    await provide(context)
  },
})
