/**
 * The phone's back button, one step at a time: each open layer (a sheet, the guide, a game in
 * progress) adds a step to the browser history; « back » closes the top layer instead of
 * leaving the page. Layers are numbered in the history entries they add (`avLayer`).
 *
 * A layer closed on screen takes its step out with `history.back()`, which browsers carry out
 * a moment later. Until then, that « back » must not close anything else, and a new layer
 * must wait for it (or its step would be the one taken out).
 */
const layerOf = (state: unknown) => (state as { avLayer?: number } | null)?.avLayer ?? 0

let ownBacks = 0
let swallowing = false
let waiting: (() => void)[] = []

const busy = () => ownBacks > 0
function flush() {
  if (!busy()) waiting.splice(0).forEach((run) => run())
}

if (typeof window !== 'undefined') {
  // Registered first: runs before every layer's listener.
  window.addEventListener('popstate', () => {
    if (ownBacks === 0) return
    ownBacks--
    swallowing = true
    queueMicrotask(() => {
      swallowing = false
      flush()
    })
  })
}

/**
 * Adds a layer; `onBack` runs when the back button removes it. Returns its close: with
 * `pop` (closed on screen), its history step is taken out so that back means back; without
 * (the page itself goes away), the step is left to the navigation that replaces it.
 */
export function pushLayer(onBack: () => void): (pop?: boolean) => void {
  let active = true
  let depth = 0
  const onPop = () => {
    if (!active || swallowing || layerOf(history.state) >= depth) return
    active = false
    window.removeEventListener('popstate', onPop)
    onBack()
  }
  const push = () => {
    if (!active) return
    depth = layerOf(history.state) + 1
    history.pushState({ ...(history.state as object | null), avLayer: depth }, '')
    window.addEventListener('popstate', onPop)
  }
  if (busy()) waiting.push(push)
  else push()
  return (pop = true) => {
    if (!active) return
    active = false
    window.removeEventListener('popstate', onPop)
    waiting = waiting.filter((run) => run !== push)
    if (pop && depth > 0 && layerOf(history.state) === depth) {
      ownBacks++
      history.back()
    }
  }
}
