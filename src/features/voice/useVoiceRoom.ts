import { useEffect, useMemo, useRef, useState } from 'react'
import { isBot } from '@/content/axis'
import { getSignalTransport } from '@/features/live/getSignalTransport'
import type { RoomStoreState } from '@/features/room/roomStore'
import { audioContext } from '@/lib/audio/context'
import { voiceFor } from './presets'
import { changeVoice, type VoiceChain } from './voiceChain'
import { createVoiceMesh, type VoiceMesh } from './voiceMesh'

export type VoiceStatus = 'off' | 'starting' | 'on' | 'denied'

const NONE: string[] = []

/**
 * Live voice of the room: every phone hears the players whose mic is on; while this player's mic
 * is on, their voice (changed to their avatar's) goes to everyone.
 */
export function useVoiceRoom(state: RoomStoreState) {
  const code = state.room?.code ?? ''
  const selfId = state.self.id
  const avatarId = state.self.avatarId
  const talking = state.room?.voice ?? NONE
  const on = talking.includes(selfId)
  const setVoice = state.setVoice
  const [phase, setPhase] = useState<'ready' | 'denied' | null>(null)
  const [remote, setRemote] = useState<ReadonlyMap<string, MediaStream>>(new Map())
  const [local, setLocal] = useState<MediaStream | null>(null)
  const mesh = useRef<VoiceMesh | null>(null)
  const talkingRef = useRef(talking)
  // Everyone in the room listens; those with the mic on are heard (Axis has no voice).
  const present = useMemo(
    () => (state.room?.members ?? []).map((m) => m.id).filter((id) => !isBot(id)),
    [state.room?.members],
  )
  const presentRef = useRef(present)

  useEffect(() => {
    talkingRef.current = talking
    presentRef.current = present
    mesh.current?.update(talking, present)
  }, [talking, present])

  useEffect(() => {
    if (!code) return
    let stopped = false
    let mic: MediaStream | null = null
    let chain: VoiceChain | null = null
    void (async () => {
      if (on) {
        try {
          mic = await navigator.mediaDevices.getUserMedia({
            audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
          })
        } catch {
          setPhase('denied')
          setVoice(false)
          return
        }
        if (stopped) return mic.getTracks().forEach((t) => t.stop())
        const ctx = audioContext()
        // iPhones pause the audio engine when the mic opens: wake it, or the voice sent is silent.
        if (ctx && ctx.state !== 'running') await ctx.resume().catch(() => {})
        if (stopped) return mic.getTracks().forEach((t) => t.stop())
        chain = ctx ? changeVoice(ctx, mic, voiceFor(avatarId)) : null
      }
      const stream = on ? (chain?.stream ?? mic) : null
      mesh.current = createVoiceMesh({
        code,
        selfId,
        stream,
        transport: getSignalTransport(),
        onStream: (from, remoteStream) =>
          setRemote((current) => {
            const next = new Map(current)
            if (remoteStream) next.set(from, remoteStream)
            else next.delete(from)
            return next
          }),
      })
      mesh.current.update(talkingRef.current, presentRef.current)
      setLocal(stream)
      if (on) setPhase('ready')
    })()
    return () => {
      stopped = true
      mesh.current?.stop()
      mesh.current = null
      chain?.stop()
      mic?.getTracks().forEach((t) => t.stop())
      setRemote(new Map())
      setLocal(null)
      setPhase((p) => (p === 'denied' ? p : null))
    }
  }, [on, code, selfId, avatarId, setVoice])

  const status: VoiceStatus = on
    ? phase === 'ready'
      ? 'on'
      : 'starting'
    : phase === 'denied'
      ? 'denied'
      : 'off'
  return { status, remote, local }
}
