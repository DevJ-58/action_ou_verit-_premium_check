import { useState } from 'react'
import { format } from '@/i18n/format'
import { useT } from '@/i18n/useT'

/** Host: takes a player out of the game, after a confirming second tap. */
export function KickButton({ name, onKick }: { name: string; onKick(): void }) {
  const t = useT()
  const [asking, setAsking] = useState(false)
  if (!asking) {
    return (
      <button
        type="button"
        aria-label={format(t.roomGame.kick, { name })}
        onClick={() => setAsking(true)}
        className="shrink-0 rounded-full border border-line px-3 py-1.5 text-xs font-bold text-muted"
      >
        {t.roomGame.kickShort}
      </button>
    )
  }
  return (
    <div
      role="group"
      aria-label={format(t.roomGame.kickConfirm, { name })}
      className="flex shrink-0 items-center gap-1.5"
    >
      <button
        type="button"
        onClick={onKick}
        className="rounded-full bg-dare px-3 py-1.5 text-xs font-extrabold text-ink"
      >
        {t.roomGame.kickYes}
      </button>
      <button
        type="button"
        onClick={() => setAsking(false)}
        className="rounded-full border border-line px-3 py-1.5 text-xs font-bold text-muted"
      >
        {t.common.cancel}
      </button>
    </div>
  )
}
