import { Button, Emoji } from '@/design-system'
import type { GameState } from '@/engine'
import { CountdownRing } from '@/features/game/CountdownRing'
import { KindChooser } from '@/features/game/KindChooser'
import { WrittenDareForm } from '@/features/game/WrittenDareForm'
import { format } from '@/i18n/format'
import { useT } from '@/i18n/useT'
import type { RoomStoreState } from '../roomStore'
import { ChallengeStage } from './ChallengeStage'
import { FaceDownCards } from './FaceDownCards'
import { KickButton } from './KickButton'
import { ProposalComposer } from './ProposalComposer'

export interface TurnStageProps {
  state: RoomStoreState
  game: GameState
}

/** What this phone shows for the current step of the turn, depending on its player's role. */
export function TurnStage({ state, game }: TurnStageProps) {
  const t = useT()
  const turn = game.turn
  const selfId = state.self.id
  const nameOf = (id: string) => game.players.find((p) => p.id === id)?.name ?? ''
  if (!turn) return null
  const isAnswerer = turn.answererId === selfId
  const answererAway = state.role === 'host' && !isAnswerer && !state.online.has(turn.answererId)
  const answerer = nameOf(turn.answererId)
  const others = game.players.length - 1
  const away = answererAway ? (
    <section
      aria-label={format(t.roomGame.awayTitle, { name: answerer })}
      className="mb-4 flex flex-col gap-2 rounded-[20px] border-[1.5px] border-dare bg-seat p-4"
    >
      <p className="font-extrabold">{format(t.roomGame.awayTitle, { name: answerer })}</p>
      <p className="text-sm text-muted">{t.roomGame.awayHint}</p>
      <div className="flex flex-wrap items-center gap-2">
        {game.phase === 'challenge' || game.phase === 'asking' ? (
          <Button
            variant="ghost"
            className="normal-case tracking-normal"
            onClick={() => state.act({ type: 'SKIP' })}
          >
            {format(t.roomGame.skipFor, { name: answerer })}
          </Button>
        ) : null}
        <KickButton name={answerer} onKick={() => state.kick(turn.answererId)} />
      </div>
    </section>
  ) : null
  const waiting = (emoji: 'thinking' | 'eyes' | 'hourglass', text: string) => (
    <div className="flex flex-col items-center gap-3 py-6 text-center">
      <Emoji name={emoji} size={64} className="motion-safe:animate-bounce" />
      <p className="text-xl font-extrabold">{text}</p>
    </div>
  )

  const stage = () => {
    switch (game.phase) {
      case 'choosing':
        return isAnswerer ? (
          <KindChooser
            answerer={answerer}
            subtitle={t.roomGame.othersWillAsk}
            onChoose={(kind) => state.act({ type: 'CHOOSE_KIND', kind })}
          />
        ) : (
          waiting('thinking', format(t.roomGame.chooses, { name: answerer }))
        )
      case 'proposing':
        return isAnswerer ? (
          <div className="flex flex-col items-center gap-4 text-center">
            {waiting('hourglass', t.roomGame.preparing)}
            <p className="text-3xl font-extrabold tabular-nums">
              {turn.proposals?.length ?? 0} / {others}
            </p>
            <CountdownRing
              key={`${game.round}-${turn.answererId}`}
              seconds={game.settings.proposeSeconds ?? 60}
            />
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <div className="self-end">
              <CountdownRing
                key={`${game.round}-${turn.answererId}`}
                seconds={game.settings.proposeSeconds ?? 60}
              />
            </div>
            <ProposalComposer
              game={game}
              turn={turn}
              selfId={selfId}
              ownDares={state.self.customDares}
              onPropose={(dare) => state.act({ type: 'PROPOSE', playerId: selfId, dare })}
            />
          </div>
        )
      case 'picking':
        return (
          <div className="flex flex-col items-center gap-2 text-center">
            <h2 className="font-display text-[34px] leading-none">
              {isAnswerer ? t.roomGame.pickTitle : format(t.roomGame.picking, { name: answerer })}
            </h2>
            {isAnswerer ? <p className="text-muted">{t.roomGame.pickHint}</p> : null}
            <FaceDownCards
              count={turn.proposals?.length ?? 0}
              faces={isAnswerer ? turn.proposals?.map((p) => p.dare.text) : undefined}
              onPick={
                isAnswerer ? (index) => state.act({ type: 'PICK_PROPOSAL', index }) : undefined
              }
            />
          </div>
        )
      case 'asking':
        return isAnswerer ? (
          <div className="flex flex-col gap-4 text-center">
            <p className="font-bold">{t.game.noDare}</p>
            <Button variant="ghost" onClick={() => state.act({ type: 'SKIP' })}>
              {t.game.skipFree}
            </Button>
          </div>
        ) : (
          <WrittenDareForm
            answerer={answerer}
            onSubmit={(text) => state.act({ type: 'PICK_WRITTEN', text })}
          />
        )
      case 'challenge':
        return turn.dare ? (
          <ChallengeStage
            state={state}
            game={game}
            turn={{ ...turn, dare: turn.dare }}
            nameOf={nameOf}
          />
        ) : null
      default:
        return null
    }
  }
  return (
    <>
      {away}
      {stage()}
    </>
  )
}
