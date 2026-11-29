import {
  defaultPeer,
  type PeerFactory,
  type Signal,
  type SignalTransport,
} from '@/features/live/types'

/** One audio connection per pair of players where at least one talks. */
interface Link {
  pc: RTCPeerConnection
  /** Remote candidates waiting for the remote description. */
  pending: RTCIceCandidateInit[]
  ready: boolean
  createdAt: number
}

export interface VoiceMesh {
  /**
   * Who has their mic on (`talking`) and who is in the room (`present`). This phone connects
   * with every present player when it talks, and with every player who talks when it listens.
   */
  update(talking: readonly string[], present: readonly string[]): void
  stop(): void
}

/** An offer not answered after this long is made again (the other phone may have missed it). */
const OFFER_TIMEOUT_MS = 4000

/**
 * Live voice between players. In each pair, the player with the smaller id makes the offer;
 * the other says hello until it gets one (so nobody misses the start). A phone without a mic
 * stream (`stream: null`) only listens: it asks to receive audio and sends nothing.
 */
export function createVoiceMesh(input: {
  code: string
  selfId: string
  stream: MediaStream | null
  transport: SignalTransport
  createPeer?: PeerFactory
  onStream(from: string, stream: MediaStream | null): void
  retryMs?: number
  /** An offer not answered after this long is made again. */
  offerTimeoutMs?: number
}): VoiceMesh {
  const { code, selfId, stream, transport, createPeer = defaultPeer, onStream } = input
  const offerTimeout = input.offerTimeoutMs ?? OFFER_TIMEOUT_MS
  const links = new Map<string, Link>()
  let wanted = new Set<string>()
  let present = new Set<string>()
  const send = (to: string, body: Signal['body']) =>
    transport.send(code, { from: selfId, to, body, channel: 'voice' })

  function close(peer: string) {
    const link = links.get(peer)
    if (!link) return
    link.pc.close()
    links.delete(peer)
    onStream(peer, null)
  }

  function open(peer: string, offering: boolean): Link {
    close(peer)
    const pc = createPeer()
    const link: Link = { pc, pending: [], ready: false, createdAt: Date.now() }
    links.set(peer, link)
    pc.onicecandidate = (e) => {
      if (e.candidate) send(peer, { type: 'ice', candidate: e.candidate.toJSON?.() ?? e.candidate })
    }
    pc.ontrack = (e) => {
      if (e.streams[0]) onStream(peer, e.streams[0])
    }
    if (stream) for (const track of stream.getTracks()) pc.addTrack(track, stream)
    // Listening only: the offer must still ask for the other's audio.
    else if (offering) pc.addTransceiver('audio', { direction: 'recvonly' })
    return link
  }

  function remoteReady(link: Link) {
    link.ready = true
    for (const c of link.pending.splice(0)) void link.pc.addIceCandidate(c).catch(() => {})
  }

  async function offer(peer: string) {
    const link = open(peer, true)
    const description = await link.pc.createOffer()
    await link.pc.setLocalDescription(description)
    send(peer, { type: 'offer', sdp: description.sdp ?? '' })
  }

  const off = transport.onSignal(code, selfId, (signal) => {
    if (signal.channel !== 'voice') return
    const { from, body } = signal
    // From someone this phone does not connect with (yet): ignored. A missed offer is made again.
    if (!wanted.has(from)) return
    if (body.type === 'hello' && selfId < from) {
      // An offer already on its way (or answered) needs no second one.
      const link = links.get(from)
      if (link && (link.ready || Date.now() - link.createdAt < offerTimeout)) return
      void offer(from).catch(() => close(from))
    } else if (body.type === 'offer') {
      const link = open(from, false)
      void (async () => {
        await link.pc.setRemoteDescription({ type: 'offer', sdp: body.sdp })
        remoteReady(link)
        const answer = await link.pc.createAnswer()
        await link.pc.setLocalDescription(answer)
        send(from, { type: 'answer', sdp: answer.sdp ?? '' })
      })().catch(() => close(from))
    } else if (body.type === 'answer') {
      const link = links.get(from)
      if (link) {
        void link.pc
          .setRemoteDescription({ type: 'answer', sdp: body.sdp })
          .then(() => remoteReady(link))
          .catch(() => close(from))
      }
    } else if (body.type === 'ice') {
      const link = links.get(from)
      if (link?.ready) void link.pc.addIceCandidate(body.candidate).catch(() => {})
      else link?.pending.push(body.candidate)
    } else if (body.type === 'bye') close(from)
  })

  // Until connected: the larger id keeps asking for an offer, the smaller one offers again.
  const retry = setInterval(() => {
    for (const peer of wanted) {
      const link = links.get(peer)
      if (link?.ready) continue
      if (selfId > peer) {
        if (!link) send(peer, { type: 'hello' })
      } else if (!link || Date.now() - link.createdAt >= offerTimeout) {
        void offer(peer).catch(() => close(peer))
      }
    }
  }, input.retryMs ?? 2000)

  return {
    update(talking, members) {
      present = new Set(members.filter((id) => id !== selfId))
      const selfTalks = talking.includes(selfId)
      const next = new Set([...present].filter((id) => selfTalks || talking.includes(id)))
      for (const peer of [...links.keys()]) {
        if (next.has(peer)) continue
        send(peer, { type: 'bye' })
        close(peer)
      }
      const added = [...next].filter((p) => !wanted.has(p))
      wanted = next
      for (const peer of added) {
        if (links.has(peer)) continue
        if (selfId < peer) void offer(peer).catch(() => close(peer))
        else send(peer, { type: 'hello' })
      }
    },
    stop() {
      clearInterval(retry)
      off()
      for (const peer of [...links.keys()]) {
        send(peer, { type: 'bye' })
        close(peer)
      }
      wanted = new Set()
      stream?.getTracks().forEach((t) => t.stop())
    },
  }
}
