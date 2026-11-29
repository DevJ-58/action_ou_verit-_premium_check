import { useEffect, useRef } from 'react'

/** Plays one remote voice (hidden). If the phone blocks sound, it plays at the next touch. */
export function VoiceSpeaker({ stream }: { stream: MediaStream }) {
  const audio = useRef<HTMLAudioElement>(null)
  useEffect(() => {
    const el = audio.current
    if (!el) return
    el.srcObject = stream
    let waiting = false
    const retry = () => {
      if (!waiting) return
      waiting = false
      void el.play().catch(() => {})
    }
    void el.play().catch(() => {
      // iPhones refuse sound until the player touches the screen (when their own mic is off).
      waiting = true
    })
    document.addEventListener('pointerdown', retry)
    document.addEventListener('touchend', retry)
    return () => {
      document.removeEventListener('pointerdown', retry)
      document.removeEventListener('touchend', retry)
    }
  }, [stream])
  return (
    <audio ref={audio} autoPlay playsInline data-voice-speaker>
      <track kind="captions" />
    </audio>
  )
}
