import { pushLayer } from './backLayers'

const back = () =>
  new Promise<void>((resolve) => {
    window.addEventListener('popstate', () => setTimeout(resolve, 0), { once: true })
    history.back()
  })

test('the phone’s back button closes the top layer only, one step at a time', async () => {
  const lower = vi.fn()
  const upper = vi.fn()
  pushLayer(lower)
  pushLayer(upper)
  await back()
  expect(upper).toHaveBeenCalledOnce()
  expect(lower).not.toHaveBeenCalled()
  await back()
  expect(lower).toHaveBeenCalledOnce()
})

test('closing a layer on screen removes its history step; the next back closes the one below', async () => {
  const lower = vi.fn()
  const upper = vi.fn()
  pushLayer(lower)
  const releaseUpper = pushLayer(upper)
  await new Promise<void>((resolve) => {
    window.addEventListener('popstate', () => setTimeout(resolve, 0), { once: true })
    releaseUpper()
  })
  expect(upper).not.toHaveBeenCalled()
  expect(lower).not.toHaveBeenCalled()
  await back()
  expect(lower).toHaveBeenCalledOnce()
  expect(upper).not.toHaveBeenCalled()
})

test('a layer opened right after another one closed is not closed by that closing', async () => {
  const first = vi.fn()
  const second = vi.fn()
  const release = pushLayer(first)
  release()
  pushLayer(second)
  await new Promise((r) => setTimeout(r, 50))
  expect(second).not.toHaveBeenCalled()
  await back()
  expect(second).toHaveBeenCalledOnce()
  expect(first).not.toHaveBeenCalled()
})
