import { useId } from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'motion/react'
import { Emoji } from '@/design-system'
import { format } from '@/i18n/format'
import { useT } from '@/i18n/useT'
import { useDockSlot } from './dockSlot'

/**
 * Asks this player for their verdict, as soon as the answer is in: a panel held just above the
 * game dock (and its reactions), so it is seen without scrolling. A spacer keeps the page's end
 * reachable above it.
 */
export function VerdictPanel({ name, onVote }: { name: string; onVote(ok: boolean): void }) {
  const t = useT()
  const titleId = useId()
  const slot = useDockSlot()
  const panel = (
    <motion.section
      data-tour="vote"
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
          {format(t.roomGame.voteTitle, { name })}
        </h2>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => onVote(true)}
            className="flex min-h-14 items-center justify-center gap-2 rounded-full bg-gold px-3 font-extrabold text-on-gold active:scale-95"
          >
            <Emoji name="clap" size={22} />
            {t.roomGame.voteOk}
          </button>
          <button
            type="button"
            onClick={() => onVote(false)}
            className="flex min-h-14 items-center justify-center gap-2 rounded-full border-[1.5px] border-line px-3 font-extrabold active:scale-95"
          >
            <Emoji name="thinking" size={22} />
            {t.roomGame.voteNo}
          </button>
        </div>
      </div>
    </motion.section>
  )
  return (
    <>
      <div aria-hidden="true" className="h-36 w-full" />
      {slot ? createPortal(panel, slot) : panel}
    </>
  )
}
