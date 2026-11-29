import { useId } from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'motion/react'
import { Button } from '@/design-system'
import { format } from '@/i18n/format'
import { useT } from '@/i18n/useT'
import { useDockSlot } from './dockSlot'

/**
 * For the player who answered: the verdicts are in, and « C'est fait » is right there, just
 * above the game dock (no scrolling to find it).
 */
export function VerdictsReceived({
  votes,
  doneLabel,
  onDone,
}: {
  votes: Record<string, boolean>
  doneLabel: string
  onDone(): void
}) {
  const t = useT()
  const titleId = useId()
  const slot = useDockSlot()
  const values = Object.values(votes)
  const ok = values.filter(Boolean).length
  const panel = (
    <motion.section
      aria-labelledby={titleId}
      initial={{ y: 40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className={
        slot
          ? 'w-full'
          : 'fixed inset-x-0 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] z-30 px-3'
      }
    >
      <div className="mx-auto flex max-w-md flex-col gap-3 rounded-[24px] border-[1.5px] border-gold bg-bg p-4 shadow-card">
        <h2 id={titleId} className="text-center text-base font-extrabold">
          {t.roomGame.verdictsIn}
        </h2>
        <p className="text-center text-sm font-semibold text-muted">
          {format(t.roomGame.tally, { ok, no: values.length - ok })}
        </p>
        <Button data-tour="done" size="lg" onClick={onDone}>
          {doneLabel}
        </Button>
      </div>
    </motion.section>
  )
  return (
    <>
      <div aria-hidden="true" className="h-40 w-full" />
      {slot ? createPortal(panel, slot) : panel}
    </>
  )
}
