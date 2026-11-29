import { useEffect, useRef } from 'react'
import type { GameAction } from '@/engine'
import { SPIN_MS } from '@/features/game/Bottle'
import { liveExpired } from '../applyIntent'
import type { RoomStoreState } from '../roomStore'

export const PICK_SECONDS = 30
export const CHOOSE_SECONDS = 30
export const NO_DARE_SECONDS = 45
/** A player the bottle picked who is no longer here: their turn is skipped after this. */
export const AWAY_SECONDS = 20

/**
 * Host only: moves the game on so nobody waits forever — the bottle settles, a kind is
 * drawn for a silent answerer, proposals close at a fixed deadline (or as soon as everyone
 * proposed), a card is picked, and a turn nobody can fill — or whose player left — is skipped.
 */
export function useHostTimers(state: RoomStoreState) {
  const game = state.room?.game
  const isHost = state.role === 'host'
  const phase = game?.phase
  const turnKey = game?.turn ? `${game.round}:${game.turn.answererId}:${game.history.length}` : ''
  const proposals = game?.turn?.proposals?.length ?? 0
  const online = state.online
  const answererId = game?.turn?.answererId
  // Only the players still here are waited for (a phone that left will not propose).
  const others = game?.players.filter((p) => p.id !== answererId && online.has(p.id)).length ?? 0
  const answererAway = Boolean(answererId) && !online.has(answererId!)
  const proposeSeconds = game?.settings.proposeSeconds ?? 60
  const act = state.act
  // When this phase started for this turn (the deadline must not move when proposals arrive).
  const startedAt = useRef<{ key: string; at: number } | null>(null)

  useEffect(() => {
    if (!isHost || !phase) return
    const key = `${turnKey}:${phase}`
    if (startedAt.current?.key !== key) startedAt.current = { key, at: Date.now() }
    const elapsed = Date.now() - startedAt.current.at

    let delay: number | null = null
    let action: GameAction | null = null
    if (phase === 'spinning') [delay, action] = [SPIN_MS, { type: 'SPIN_SETTLED' }]
    if (phase === 'choosing') [delay, action] = [CHOOSE_SECONDS * 1000, { type: 'TIMEOUT_CHOOSE' }]
    if (phase === 'proposing')
      [delay, action] = [
        proposals >= others ? 700 : proposeSeconds * 1000,
        { type: 'CLOSE_PROPOSALS' },
      ]
    if (phase === 'picking') [delay, action] = [PICK_SECONDS * 1000, { type: 'TIMEOUT_PICK' }]
    if (phase === 'asking') [delay, action] = [NO_DARE_SECONDS * 1000, { type: 'SKIP' }]
    if (phase === 'challenge' && answererAway)
      [delay, action] = [AWAY_SECONDS * 1000, { type: 'SKIP' }]
    if (delay === null || !action) return
    const chosen = action
    // Away: counted from now (they may have left long after the turn began).
    const remaining =
      (phase === 'proposing' && proposals >= others) || phase === 'challenge'
        ? delay
        : Math.max(0, delay - elapsed)
    const id = setTimeout(() => act(chosen), remaining)
    return () => clearTimeout(id)
  }, [isHost, phase, turnKey, proposals, others, proposeSeconds, answererAway, act])

  // The live video stops by itself at the end of its time.
  const live = state.room?.live
  const setLive = state.setLive
  useEffect(() => {
    if (!isHost || !live) return
    const id = setTimeout(
      () => setLive(false),
      liveExpired(live, Date.now()) ? 0 : live.startedAt + live.seconds * 1000 - Date.now(),
    )
    return () => clearTimeout(id)
  }, [isHost, live, setLive])
}
