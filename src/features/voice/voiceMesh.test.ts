import { createInMemoryBus } from '@/features/room/bus'
import { FakePeer } from '@/features/live/fakePeer'
import { createLocalSignals } from '@/features/live/localSignals'
import { createVoiceMesh } from './voiceMesh'

const flush = async () => {
  for (let i = 0; i < 16; i++) await new Promise((r) => setTimeout(r, 0))
}
const peer = () => new FakePeer() as unknown as RTCPeerConnection
const meshes: { stop(): void }[] = []
beforeEach(() => (FakePeer.all = []))
// Meshes keep retrying: stop them so they never leak into the next test.
afterEach(() => meshes.splice(0).forEach((m) => m.stop()))

function phone(bus: ReturnType<typeof createInMemoryBus>, id: string, talking = true) {
  const track = { id: `${id}-voice`, kind: 'audio', stop: vi.fn() } as unknown as MediaStreamTrack
  const heard = new Map<string, MediaStream | null>()
  const mesh = createVoiceMesh({
    code: 'ABCDEF',
    selfId: id,
    stream: talking ? ({ getTracks: () => [track] } as unknown as MediaStream) : null,
    transport: createLocalSignals(bus),
    createPeer: peer,
    onStream: (from, stream) => heard.set(from, stream),
    retryMs: 30,
    offerTimeoutMs: 100,
  })
  meshes.push(mesh)
  return { mesh, heard, track }
}

test('two players with their mic on hear each other', async () => {
  const bus = createInMemoryBus()
  const a = phone(bus, 'a')
  const b = phone(bus, 'b')
  a.mesh.update(['a', 'b'], ['a', 'b'])
  b.mesh.update(['a', 'b'], ['a', 'b'])
  await flush()
  expect(a.heard.get('b')).toBeTruthy()
  expect(b.heard.get('a')).toBeTruthy()
  expect(FakePeer.all).toHaveLength(2)
  expect(FakePeer.all.every((p) => p.tracks.length === 1)).toBe(true)
})

test('three players: everyone hears everyone (one connection per pair)', async () => {
  const bus = createInMemoryBus()
  const phones = ['a', 'b', 'c'].map((id) => phone(bus, id))
  for (const p of phones) p.mesh.update(['a', 'b', 'c'], ['a', 'b', 'c'])
  await flush()
  for (const [i, p] of phones.entries()) {
    const others = ['a', 'b', 'c'].filter((_, j) => j !== i)
    expect([...p.heard.keys()].sort()).toEqual(others)
  }
  expect(FakePeer.all).toHaveLength(6)
})

test('a player turning their mic off is no longer heard; stopping releases everything', async () => {
  const bus = createInMemoryBus()
  const a = phone(bus, 'a')
  const b = phone(bus, 'b')
  a.mesh.update(['a', 'b'], ['a', 'b'])
  b.mesh.update(['a', 'b'], ['a', 'b'])
  await flush()
  // a turns the mic off (its phone listens again without sending), b stays on.
  a.mesh.update(['b'], ['a', 'b'])
  b.mesh.update(['b'], ['a', 'b'])
  await flush()
  expect(a.heard.get('b')).toBeTruthy()
  // b turns the mic off too: every phone learns nobody talks any more.
  b.mesh.update([], ['a', 'b'])
  a.mesh.update([], ['a', 'b'])
  await flush()
  expect(b.heard.get('a')).toBeNull()
  expect(a.heard.get('b')).toBeNull()
  b.mesh.stop()
  expect(b.track.stop).toHaveBeenCalled()
  expect(FakePeer.all.every((p) => p.closed)).toBe(true)
})

test('voice signals never reach the live video, and the other way round', async () => {
  const bus = createInMemoryBus()
  const a = phone(bus, 'a')
  createLocalSignals(bus).send('ABCDEF', { from: 'b', to: 'a', body: { type: 'hello' } })
  await flush()
  expect(FakePeer.all).toHaveLength(0)
  a.mesh.stop()
})

test('a player who only listens hears whoever talks, without sending anything', async () => {
  for (const [talker, listener] of [
    ['a', 'b'],
    ['b', 'a'],
  ] as const) {
    FakePeer.all = []
    const bus = createInMemoryBus()
    const t = phone(bus, talker)
    const l = phone(bus, listener, false)
    t.mesh.update([talker], ['a', 'b'])
    l.mesh.update([talker], ['a', 'b'])
    await flush()
    expect(l.heard.get(talker)).toBeTruthy()
    const sent = FakePeer.all.flatMap((p) => p.tracks.map((tr) => tr.id))
    expect(sent).toEqual([`${talker}-voice`])
    if (listener === 'a') {
      // The listener makes the offer: it asks to receive audio only.
      expect(FakePeer.all[0]!.transceivers).toEqual([{ kind: 'audio', direction: 'recvonly' }])
    }
    t.mesh.stop()
    l.mesh.stop()
  }
})

test('nobody talking: no connection at all', async () => {
  const bus = createInMemoryBus()
  const a = phone(bus, 'a', false)
  const b = phone(bus, 'b', false)
  a.mesh.update([], ['a', 'b'])
  b.mesh.update([], ['a', 'b'])
  await flush()
  expect(FakePeer.all).toHaveLength(0)
})

test('an offer lost before the other phone knew someone talks is offered again', async () => {
  const bus = createInMemoryBus()
  const a = phone(bus, 'a')
  const b = phone(bus, 'b', false)
  a.mesh.update(['a'], ['a', 'b']) // b does not know yet that a talks
  await flush()
  b.mesh.update(['a'], ['a', 'b'])
  await new Promise((r) => setTimeout(r, 200))
  await flush()
  expect(b.heard.get('a')).toBeTruthy()
})
