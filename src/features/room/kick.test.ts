import { createSeededRng } from '@/engine'
import { applyIntent } from './applyIntent'
import { createInMemoryBus } from './bus'
import { createLocalTransport } from './localTransport'
import { createRoomStore } from './roomStore'
import { members, proposing } from './roomTestKit'
import type { Intent, Member, RoomState } from './types'

const rng = createSeededRng(4)
const room = (): RoomState => ({
  code: 'ABCDEF',
  version: 1,
  hostId: 'a',
  status: 'playing',
  members,
  game: proposing(),
  reactions: [],
})
const kick = (from: string, memberId: string): Intent => ({
  id: `k-${from}-${memberId}`,
  from,
  type: 'kick',
  memberId,
})

test('the host takes a player out of the room and of the game', () => {
  const r = room()
  const gone = members.find((m) => m.id !== 'a' && m.id !== r.game!.turn!.answererId)!.id
  const next = applyIntent(r, kick('a', gone), rng)!
  expect(next.members.map((m) => m.id)).not.toContain(gone)
  expect(next.game!.players.map((p) => p.id)).not.toContain(gone)
})

test('only the host can, and never on themselves', () => {
  const r = room()
  const other = members.find((m) => m.id !== 'a')!.id
  expect(applyIntent(r, kick(other, 'a'), rng)).toBeNull()
  expect(applyIntent(r, kick('a', 'a'), rng)).toBeNull()
  expect(applyIntent(r, kick('a', 'nobody'), rng)).toBeNull()
})

test('the phone of a player taken out knows it, and stops following the room', async () => {
  const bus = createInMemoryBus()
  const member = (id: string): Member => ({
    id,
    pseudo: id,
    avatarId: '1f981',
    limits: { excludedCategories: [], maxIntensity: 4 },
    customDares: [],
  })
  const host = createRoomStore({ transport: createLocalTransport(bus), self: member('a'), rng })
  const code = await host.getState().createRoom()
  const guest = createRoomStore({ transport: createLocalTransport(bus), self: member('b'), rng })
  await guest.getState().joinRoom(code)
  host.getState().kick('b')
  for (let i = 0; i < 8; i++) await new Promise((r) => setTimeout(r, 0))
  expect(guest.getState().removed).toBe(true)
  expect(guest.getState().room).toBeNull()
})
