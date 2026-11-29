import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { GameState } from '@/engine'
import { inChallenge, notAnswerer, show, stateFor } from '../roomTestKit'

const withTurn = (g: GameState, over: Partial<NonNullable<GameState['turn']>>): GameState => ({
  ...g,
  turn: { ...g.turn!, ...over },
})

test('everyone sees who is answering and that no answer came yet', () => {
  const g = inChallenge('truth')
  show(stateFor(notAnswerer(g), g))
  const name = g.players.find((p) => p.id === g.turn!.answererId)!.name
  expect(screen.getByText(new RegExp(`${name} réfléchit`, 'i'))).toBeInTheDocument()
})

test('the answerer writes an answer and sends it to the room', async () => {
  const g = inChallenge('truth')
  const s = show(stateFor(g.turn!.answererId, g))
  await userEvent.type(screen.getByLabelText(/ta réponse/i), 'Oui, une fois')
  await userEvent.click(screen.getByRole('button', { name: /envoyer ma réponse/i }))
  expect(s.act).toHaveBeenCalledWith({
    type: 'ANSWER',
    playerId: g.turn!.answererId,
    text: 'Oui, une fois',
  })
})

test('once answered, everyone sees the answer and the status says so', () => {
  const g = withTurn(inChallenge('truth'), { answer: { text: 'Oui, une fois' } })
  show(stateFor(notAnswerer(g), g))
  expect(screen.getByText(/a répondu/i)).toBeInTheDocument()
  expect(screen.getByRole('blockquote')).toHaveTextContent('Oui, une fois')
})

test('the others vote on the answer; the answerer cannot vote', async () => {
  const g = withTurn(inChallenge('truth'), { answer: { text: 'Non' } })
  const voter = notAnswerer(g)
  const s = show(stateFor(voter, g))
  await userEvent.click(screen.getByRole('button', { name: /validé/i }))
  expect(s.act).toHaveBeenCalledWith({ type: 'VOTE', playerId: voter, ok: true })
})

test('the answerer sees the verdicts but has no vote buttons', () => {
  const g = inChallenge('truth')
  const voters = g.players.filter((p) => p.id !== g.turn!.answererId).map((p) => p.id)
  const answered = withTurn(g, {
    answer: { text: 'Non' },
    votes: { [voters[0]!]: true, [voters[1]!]: false },
  })
  show(stateFor(g.turn!.answererId, answered))
  expect(screen.queryByRole('button', { name: /validé/i })).not.toBeInTheDocument()
  expect(screen.getByText(/1 validé · 1 pas convaincu/i)).toBeInTheDocument()
})

test('for a dare, the answerer can describe how it went before finishing', async () => {
  const g = inChallenge('dare')
  show(stateFor(g.turn!.answererId, g))
  expect(screen.getByLabelText(/raconte|preuve/i)).toBeInTheDocument()
})

test('the answerer can answer with a voice note, and everyone can play it', async () => {
  const g = inChallenge('truth')
  show(stateFor(g.turn!.answererId, g))
  expect(screen.getByRole('button', { name: /message vocal/i })).toBeInTheDocument()

  const answered = withTurn(g, { answer: { voiceId: 'ABCDEF/v.webm', voiceMs: 5000 } })
  show(stateFor(notAnswerer(g), answered))
  expect(screen.getByRole('button', { name: /écouter le vocal.*\(5 s\)/i })).toBeInTheDocument()
})

const withLive = (g: GameState, seconds: 0 | 30 | 60 | 120 = 60): GameState => ({
  ...g,
  settings: { ...g.settings, liveSeconds: seconds },
})

test('the answerer can go live when the host allowed video; not otherwise', async () => {
  const g = withLive(inChallenge('dare'))
  const s = show(stateFor(g.turn!.answererId, g))
  await userEvent.click(screen.getByRole('button', { name: /filmer en direct · 1 min/i }))
  expect(s.setLive).toHaveBeenCalledWith(true)
})

test('no live button when the host turned video off, nor for the others', () => {
  const off = withLive(inChallenge('dare'), 0)
  show(stateFor(off.turn!.answererId, off))
  expect(screen.queryByRole('button', { name: /filmer en direct/i })).not.toBeInTheDocument()
  const on = withLive(inChallenge('dare'))
  show(stateFor(notAnswerer(on), on))
  expect(screen.queryByRole('button', { name: /filmer en direct/i })).not.toBeInTheDocument()
})

test('while live, the others watch and the one filming can stop', async () => {
  const g = withLive(inChallenge('dare'))
  const by = g.turn!.answererId
  const live = { by, turnKey: 'k', seconds: 60, startedAt: Date.now() }
  const name = g.players.find((p) => p.id === by)!.name
  const viewer = stateFor(notAnswerer(g), g)
  show({ ...viewer, room: { ...viewer.room!, live } })
  expect(
    screen.getByRole('region', { name: new RegExp(`vidéo de ${name}, en direct`, 'i') }),
  ).toBeInTheDocument()

  const filming = stateFor(by, g)
  const s = show({ ...filming, room: { ...filming.room!, live } })
  await userEvent.click(await screen.findByRole('button', { name: /arrêter la vidéo/i }))
  expect(s.setLive).toHaveBeenCalledWith(false)
})

test('voice answers need a Premium host: otherwise the mic explains why', async () => {
  const g = inChallenge('truth')
  show(stateFor(g.turn!.answererId, g))
  await userEvent.click(screen.getByRole('button', { name: /message vocal/i }))
  expect(await screen.findByRole('dialog')).toHaveTextContent(/l’hôte du salon soit premium/i)
})

test('“done” waits for a verdict from the others; skipping does not', async () => {
  const g = inChallenge('dare')
  const s = show(stateFor(g.turn!.answererId, g))
  expect(screen.getByRole('button', { name: /c’est fait/i })).toBeDisabled()
  expect(screen.getByText(/en attente du verdict/i)).toBeInTheDocument()
  expect(screen.getByRole('button', { name: /passer/i })).toBeEnabled()
  void s
})

test('before the answer, the others cannot judge: they see who they are waiting for', () => {
  const g = inChallenge('dare')
  show(stateFor(notAnswerer(g), g))
  const name = g.players.find((p) => p.id === g.turn!.answererId)!.name
  expect(screen.queryByRole('button', { name: /validé|pas convaincu/i })).not.toBeInTheDocument()
  expect(
    screen.getByText(new RegExp(`en attente de la réponse de ${name}`, 'i')),
  ).toBeInTheDocument()
})

test('once the answer is in, a clear verdict panel asks each other player for their verdict', async () => {
  const g = withTurn(inChallenge('dare'), { answer: { text: 'Fait !' } })
  const voter = notAnswerer(g)
  const s = show(stateFor(voter, g))
  const name = g.players.find((p) => p.id === g.turn!.answererId)!.name
  const panel = screen.getByRole('region', {
    name: new RegExp(`ton verdict sur la réponse de ${name}`, 'i'),
  })
  await userEvent.click(within(panel).getByRole('button', { name: /pas convaincu/i }))
  expect(s.act).toHaveBeenCalledWith({ type: 'VOTE', playerId: voter, ok: false })
})

test('after voting, the panel goes away and the player sees their verdict (they may change it)', () => {
  const g0 = inChallenge('dare')
  const voter = notAnswerer(g0)
  const g = withTurn(g0, { answer: { text: 'Fait !' }, votes: { [voter]: true } })
  show(stateFor(voter, g))
  expect(screen.queryByRole('region', { name: /ton verdict sur/i })).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: /validé/i })).toHaveAttribute('aria-pressed', 'true')
})

test('the answer shows above the card, where everyone sees it at once', () => {
  const g = withTurn(inChallenge('truth'), { answer: { text: 'Oui, une fois' } })
  show(stateFor(notAnswerer(g), g))
  const answer = screen.getByRole('blockquote')
  const card = screen.getByRole('article')
  expect(answer.compareDocumentPosition(card) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
})

test('each verdict is shown big, by name, above the card', () => {
  const g0 = inChallenge('truth')
  const [first, second] = g0.players.filter((p) => p.id !== g0.turn!.answererId)
  const g = withTurn(g0, {
    answer: { text: 'Non' },
    votes: { [first!.id]: true, [second!.id]: false },
  })
  show(stateFor(first!.id, g))
  const board = screen.getByRole('list', { name: /verdicts/i })
  expect(within(board).getByText(first!.name).closest('li')).toHaveTextContent(/validé/i)
  expect(within(board).getByText(second!.name).closest('li')).toHaveTextContent(/pas convaincu/i)
  expect(
    board.compareDocumentPosition(screen.getByRole('article')) & Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy()
})

test('the answerer gets the verdicts in a panel above the dock, with « C’est fait » right there', async () => {
  const g0 = inChallenge('dare')
  const voter = notAnswerer(g0)
  const g = withTurn(g0, { answer: { text: 'Fait' }, votes: { [voter]: true } })
  const s = show(stateFor(g0.turn!.answererId, g))
  const panel = screen.getByRole('region', { name: /verdict reçu/i })
  expect(panel).toHaveTextContent(/1 validé/i)
  const name = g0.players.find((p) => p.id === voter)!.name
  expect(within(panel).getByText(name).closest('li')).toHaveTextContent(/validé/i)
  await userEvent.click(within(panel).getByRole('button', { name: /c’est fait/i }))
  expect(s.act).toHaveBeenCalledWith({ type: 'COMPLETE' })
  expect(screen.getAllByRole('button', { name: /c’est fait/i })).toHaveLength(1)
})
