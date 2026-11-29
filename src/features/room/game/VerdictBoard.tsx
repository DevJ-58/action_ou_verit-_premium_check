import { AnimatePresence, motion } from 'motion/react'
import { Avatar, Emoji, springs } from '@/design-system'
import { useT } from '@/i18n/useT'
import { cn } from '@/lib/cn'
import type { Member } from '../types'

/** Each verdict, big and by name, as soon as it arrives. */
export function VerdictBoard({
  votes,
  members,
}: {
  votes: Record<string, boolean>
  members: readonly Member[]
}) {
  const t = useT()
  return (
    <ul
      data-tour="vote"
      aria-label={t.roomGame.verdicts}
      className="flex w-full max-w-sm flex-col gap-2"
    >
      <AnimatePresence initial={false}>
        {Object.entries(votes).map(([id, ok]) => {
          const m = members.find((x) => x.id === id)
          return (
            <motion.li
              key={id}
              layout
              initial={{ opacity: 0, y: -12, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={springs.bouncy}
              className={cn(
                'flex items-center gap-3 rounded-[20px] border-[1.5px] px-3 py-2.5',
                ok ? 'border-gold bg-gold/15' : 'border-line bg-seat',
              )}
            >
              <Avatar name={m?.pseudo ?? '?'} avatarId={m?.avatarId} size="sm" />
              <span className="min-w-0 flex-1 truncate font-bold">{m?.pseudo ?? '?'}</span>
              <span className="flex shrink-0 items-center gap-1.5 font-extrabold">
                <Emoji name={ok ? 'clap' : 'thinking'} size={22} />
                {ok ? t.roomGame.voteOk : t.roomGame.voteNo}
              </span>
            </motion.li>
          )
        })}
      </AnimatePresence>
    </ul>
  )
}
