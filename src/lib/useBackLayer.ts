import { useEffect, useRef } from 'react'
import { pushLayer } from './backLayers'

/**
 * While `active`, the phone's back button calls `onBack` instead of leaving the page.
 * With `rearm`, the layer comes back after each use (a game asks before every exit).
 */
export function useBackLayer(active: boolean, onBack: () => void, { rearm = false } = {}) {
  const latest = useRef(onBack)
  // Declared first: on unmount, React runs this cleanup before the one below.
  const unmounting = useRef(false)
  useEffect(
    () => () => {
      unmounting.current = true
    },
    [],
  )
  useEffect(() => {
    latest.current = onBack
  })
  useEffect(() => {
    if (!active) return
    let release: (pop?: boolean) => void = () => {}
    const arm = () => {
      release = pushLayer(() => {
        latest.current()
        if (rearm) arm()
      })
    }
    arm()
    // Closed on screen: its step goes. The page going away: the navigation takes care of it.
    return () => release(!unmounting.current)
  }, [active, rearm])
}
