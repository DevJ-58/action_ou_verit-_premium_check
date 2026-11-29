import type { ReactNode } from 'react'
import { Video } from 'lucide-react'
import { Button, Emoji } from '@/design-system'
import { pointsFor, skipsLeft, type GameState, type Turn } from '@/engine'
import { ChallengeCard } from '@/features/game/ChallengeCard'
import { format } from '@/i18n/format'
import { useT } from '@/i18n/useT'
import { roomIsPremium } from '../applyIntent'
import type { RoomStoreState } from '../roomStore'
import { AnswerBubble } from './AnswerBubble'
import { getChatTransport } from '@/features/chat/getChatTransport'
import { LiveBroadcastView } from '@/features/live/LiveBroadcastView'
import { LiveViewerView } from '@/features/live/LiveViewerView'
import { PremiumMark } from '@/features/premium/PremiumMark'
import { AnswerForm } from './AnswerForm'
import { VerdictPanel } from './VerdictPanel'
import { VerdictBoard } from './VerdictBoard'
import { VerdictsReceived } from './VerdictsReceived'
import { VoteBar } from './VoteBar'

export interface ChallengeStageProps {
  state: RoomStoreState
  game: GameState
  turn: Turn & { dare: NonNullable<Turn['dare']> }
  nameOf(id: string): string
  extra?: ReactNode
}

/** The turned card on every phone: who answers, the answer, the verdicts, the end of the turn. */
export function ChallengeStage({ state, game, turn, nameOf, extra }: ChallengeStageProps) {
  const t = useT()
  const selfId = state.self.id
  const isAnswerer = turn.answererId === selfId
  const answerer = nameOf(turn.answererId)
  const kind = turn.kind ?? turn.dare.kind
  const live = state.room?.live ?? null
  const verdicts = Object.keys(turn.votes ?? {}).length
  const liveSeconds = game.settings.liveSeconds ?? 0
  const code = state.room?.code ?? ''
  const duration = liveSeconds >= 60 ? `${liveSeconds / 60} min` : `${liveSeconds} s`
  const status = live
    ? format(t.live.isLive, { name: nameOf(live.by) })
    : turn.answer
      ? format(t.roomGame.answered, { name: answerer })
      : format(kind === 'truth' ? t.roomGame.thinking : t.roomGame.doing, { name: answerer })

  return (
    <div className="grid w-full justify-items-center gap-5 min-[900px]:grid-cols-2 min-[900px]:items-start min-[900px]:gap-x-10">
      <div className="flex w-full flex-col items-center gap-4 min-[900px]:sticky min-[900px]:top-4">
        <p
          role="status"
          className="flex items-center gap-2 rounded-full bg-seat px-4 py-2 text-sm font-bold"
        >
          <Emoji
            name={turn.answer ? 'speech' : 'hourglass'}
            size={20}
            className={turn.answer ? undefined : 'motion-safe:animate-pulse'}
          />
          {status}
        </p>
        {live && live.by === selfId ? (
          <LiveBroadcastView
            code={code}
            selfId={selfId}
            live={live}
            onStop={() => state.setLive(false)}
          />
        ) : null}
        {live && live.by !== selfId ? (
          <LiveViewerView code={code} selfId={selfId} live={live} name={nameOf(live.by)} />
        ) : null}
        {/* What just came in goes first: the answer, then the verdicts, above the card. */}
        {turn.answer ? <AnswerBubble answer={turn.answer} name={answerer} /> : null}
        {verdicts > 0 ? (
          <VerdictBoard votes={turn.votes ?? {}} members={state.room?.members ?? []} />
        ) : null}
        <div data-tour="card" className="flex w-full justify-center">
          <ChallengeCard
            dare={turn.dare}
            rotation={0}
            compact
            byline={format(t.roomGame.by, { name: nameOf(turn.askerId) })}
          />
        </div>
      </div>
      <div className="flex w-full flex-col items-center gap-5 min-[900px]:pt-12">
        {isAnswerer ? null : !turn.answer ? (
          // Nothing to judge yet: the verdict comes once the player has answered.
          <p className="max-w-sm rounded-2xl bg-seat px-4 py-3 text-center text-sm font-semibold text-muted">
            {format(t.roomGame.awaitingAnswer, { name: answerer })}
          </p>
        ) : turn.votes?.[selfId] === undefined ? (
          <VerdictPanel
            name={answerer}
            onVote={(ok) => state.act({ type: 'VOTE', playerId: selfId, ok })}
          />
        ) : (
          <VoteBar
            votes={turn.votes}
            mine={turn.votes[selfId]}
            onVote={(ok) => state.act({ type: 'VOTE', playerId: selfId, ok })}
          />
        )}
        {isAnswerer && !live && liveSeconds > 0 ? (
          <div className="flex w-full max-w-sm flex-col gap-1.5">
            <Button
              variant="danger"
              className="normal-case tracking-normal"
              onClick={() => state.setLive(true)}
            >
              <Video aria-hidden="true" size={18} />
              {format(t.live.start, { duration })}
              <PremiumMark />
            </Button>
            <p className="text-center text-xs text-muted">{t.live.hint}</p>
          </div>
        ) : null}
        {isAnswerer ? (
          <div className="flex w-full max-w-sm flex-col gap-2.5">
            <AnswerForm
              kind={kind}
              answered={Boolean(turn.answer)}
              voiceLocked={!(state.room && roomIsPremium(state.room))}
              onAnswer={(text) => state.act({ type: 'ANSWER', playerId: selfId, text })}
              onVoice={(note) =>
                void getChatTransport()
                  .uploadVoice(state.room!.code, note.blob)
                  .then((voiceId) =>
                    state.act({ type: 'ANSWER', playerId: selfId, voiceId, voiceMs: note.ms }),
                  )
                  .catch(() => {})
              }
            />
            {verdicts === 0 ? (
              <>
                <p role="status" className="text-center text-sm font-semibold text-muted">
                  {t.roomGame.awaitingVerdict}
                </p>
                <Button data-tour="done" size="lg" disabled>
                  {format(t.game.done, { points: `+${pointsFor(kind, 'done')}` })}
                </Button>
              </>
            ) : (
              <VerdictsReceived
                votes={turn.votes ?? {}}
                members={state.room?.members ?? []}
                doneLabel={format(t.game.done, { points: `+${pointsFor(kind, 'done')}` })}
                onDone={() => state.act({ type: 'COMPLETE' })}
              />
            )}
            <Button
              variant="ghost"
              className="normal-case tracking-normal"
              disabled={skipsLeft(game, selfId) === 0}
              onClick={() => state.act({ type: 'SKIP' })}
            >
              {format(t.game.skip, { count: skipsLeft(game, selfId) })}
            </Button>
          </div>
        ) : null}
        {extra}
      </div>
    </div>
  )
}
