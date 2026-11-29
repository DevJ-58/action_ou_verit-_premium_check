/**
 * The preloader (in index.html) shows the table and its spinning bottle while the app loads.
 * Once the app is drawn, it stays at least `minMs` (one turn of the bottle), then fades out.
 */
export function hideSplash({
  shownAt = 0,
  now = () => performance.now(),
  minMs = 1200,
  fadeMs = 350,
}: { shownAt?: number; now?: () => number; minMs?: number; fadeMs?: number } = {}) {
  const splash = document.getElementById('splash')
  if (!splash) return
  const wait = Math.max(0, minMs - (now() - shownAt))
  setTimeout(() => {
    splash.classList.add('hide')
    setTimeout(() => splash.remove(), fadeMs)
  }, wait)
}
