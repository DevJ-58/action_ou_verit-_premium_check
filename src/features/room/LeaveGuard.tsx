import { useState } from 'react'
import { Button, Sheet } from '@/design-system'
import { useT } from '@/i18n/useT'
import { useBackLayer } from '@/lib/useBackLayer'

/**
 * During a game (or in a room), the phone's back button asks before leaving instead of
 * dropping the player out. Back again while asking means « Continuer ».
 */
export function LeaveGuard({ onLeave, hint }: { onLeave(): void; hint?: string }) {
  const t = useT()
  const [asking, setAsking] = useState(false)
  useBackLayer(true, () => setAsking((now) => !now), { rearm: true })
  return (
    <Sheet
      open={asking}
      onClose={() => setAsking(false)}
      title={t.game.quitConfirm}
      closeOnBack={false}
    >
      <p className="mb-5 text-muted">{hint ?? t.game.quitHint}</p>
      <div className="flex gap-3">
        <Button variant="ghost" className="flex-1" onClick={() => setAsking(false)}>
          {t.game.keepPlaying}
        </Button>
        <Button variant="danger" className="flex-1" onClick={onLeave}>
          {t.game.quit}
        </Button>
      </div>
    </Sheet>
  )
}
