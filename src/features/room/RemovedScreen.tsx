import { Link } from 'react-router'
import { Emoji, Screen } from '@/design-system'
import { useT } from '@/i18n/useT'

/** Shown to a player the host took out of the game. */
export function RemovedScreen() {
  const t = useT()
  return (
    <Screen>
      <div className="m-auto flex max-w-sm flex-col items-center gap-4 text-center">
        <Emoji name="seeNoEvil" size={64} />
        <p role="alert" className="text-xl font-extrabold">
          {t.roomGame.removedTitle}
        </p>
        <p className="text-muted">{t.roomGame.removedHint}</p>
        <Link to="/" replace className="font-bold text-gold-text underline underline-offset-4">
          {t.roomGame.home}
        </Link>
      </div>
    </Screen>
  )
}
