import { createStore, type StoreApi } from 'zustand/vanilla'
import type { EmojiName } from '@/content/emoji'
import type { GameAction, Rng } from '@/engine'
import { newId } from '@/lib/id'
import { isBot, type AxisMood } from '@/content/axis'
import { applyIntent, roomCapacity, withoutMember } from './applyIntent'
import type { RoomTransport } from './localTransport'
import { generateRoomCode } from './roomCode'
import {
  type Intent,
  type IntentBody,
  type Member,
  type RoomError,
  type RoomSetup,
  type RoomState,
} from './types'

export interface RoomTiming {
  /** How long the host may be offline before the next present member takes over. */
  hostAbsentMs: number
  /** How long a guest waits for the host to accept them. */
  joinTimeoutMs: number
  /** Guests re-read the room this often, in case they missed an update. */
  resyncMs: number
  /** The host re-reads recent intents this often, in case it missed one. */
  pullIntentsMs: number
}

export const DEFAULT_TIMING: RoomTiming = {
  hostAbsentMs: 8000,
  joinTimeoutMs: 8000,
  resyncMs: 4000,
  pullIntentsMs: 3000,
}

/** Chat lines of built-in players kept in the room state. */
const BOT_CHAT_KEPT = 20

export interface RoomStoreState {
  self: Member
  room: RoomState | null
  role: 'host' | 'guest' | null
  /** Ids of the members currently online. */
  online: ReadonlySet<string>
  createRoom(): Promise<string>
  joinRoom(code: string): Promise<RoomError | null>
  start(setup: RoomSetup): Promise<void>
  act(action: GameAction): void
  react(emoji: EmojiName): void
  /** Starts or stops the live video of the challenge. */
  setLive(on: boolean): void
  /** Joins or leaves the live voice (mic). */
  setVoice(on: boolean): void
  /** This phone was taken out of its room by the host. */
  removed: boolean
  /** Host: takes a player out of the room and of the game. */
  kick(memberId: string): void
  /** Host: seats Axis (the built-in player) at the table, or takes him away. */
  setBot(on: boolean): void
  /** Host: plays a move for a built-in player of the room. */
  actAs(botId: string, intent: IntentBody): void
  /** Host: a chat line from a built-in player. */
  say(botId: string, text: string, mood: AxisMood): void
  /** Leaves for good (others are told). */
  leave(): void
  /** Stops talking to the room without leaving (app closed, phone locked). */
  disconnect(): void
}

export type RoomStore = StoreApi<RoomStoreState>

export function createRoomStore(deps: {
  transport: RoomTransport
  self: Member
  rng: Rng
  timing?: Partial<RoomTiming>
}): RoomStore {
  const { transport, self, rng } = deps
  const timing = { ...DEFAULT_TIMING, ...deps.timing }
  const seen = new Set<string>()
  let cleanup: (() => void) | null = null
  let stopTracking: ((silent?: boolean) => void) | null = null
  let hostWatch: ReturnType<typeof setTimeout> | null = null
  // When this phone became host: older intents were handled by the previous host.
  let hostSince = Date.now()

  return createStore<RoomStoreState>()((set, get, storeApi) => {
    const roleFor = (room: RoomState) => (room.hostId === self.id ? 'host' : 'guest')
    // Who the presence channel sees; built-in players are added on top: they are always here.
    let present: ReadonlySet<string> = new Set()
    const onlineIn = (room: RoomState | null): ReadonlySet<string> => {
      const bots = room?.members.filter((m) => isBot(m.id)) ?? []
      return bots.length ? new Set([...present, ...bots.map((m) => m.id)]) : present
    }

    /** Takes a newer room state (live, or re-read after a missed update). */
    function receive(state: RoomState) {
      const current = get().room
      if (current && state.version <= current.version) return
      // Taken out by the host: stop following the room (quietly: no goodbye to send).
      const wasIn = current?.members.some((m) => m.id === self.id) ?? false
      if (wasIn && !state.members.some((m) => m.id === self.id)) {
        stop(false)
        set({ removed: true })
        return
      }
      if (state.hostId === self.id && current?.hostId !== self.id) hostSince = Date.now()
      set({ room: state, role: roleFor(state), online: onlineIn(state) })
      watchHost()
    }

    function commit(next: RoomState) {
      const room = { ...next, version: next.version + 1 }
      set({ room, role: roleFor(room), online: onlineIn(room) })
      transport.publishState(room)
    }

    function handle(intent: Intent) {
      const { room, role } = get()
      if (!room || role !== 'host' || seen.has(intent.id)) return
      seen.add(intent.id)
      const next = applyIntent(room, intent, rng)
      if (next) commit(next)
    }

    /** If the host has gone quiet, the first present member (in join order) takes over. */
    function watchHost() {
      if (hostWatch) clearTimeout(hostWatch)
      hostWatch = null
      const { room, online } = get()
      if (!room || online.has(room.hostId)) return
      hostWatch = setTimeout(() => {
        const current = get()
        const r = current.room
        if (!r || current.online.has(r.hostId)) return
        const successor = r.members.find(
          (m) => m.id !== r.hostId && !isBot(m.id) && current.online.has(m.id),
        )
        if (successor?.id !== self.id) return
        // Jump the version so no late state from the old host can win.
        const taken = { ...r, hostId: self.id, version: r.version + 10 }
        // Only the server knows whether the host is really gone (it refuses while the host is
        // still saving): taking over alone would start a second game on this phone.
        void transport
          .claimHost(taken)
          .then((ok) => {
            const now = get().room
            if (!ok || !now || now.version > r.version) {
              watchHost()
              return
            }
            hostSince = Date.now()
            set({ room: taken, role: 'host' })
          })
          .catch(() => watchHost())
      }, timing.hostAbsentMs)
    }

    function listen(code: string) {
      cleanup?.()
      const offState = transport.onState(code, receive)
      const offIntent = transport.onIntent(code, handle)
      const offPresence = transport.onPresence(code, (online) => {
        present = online
        set({ online: onlineIn(get().room) })
        watchHost()
      })
      stopTracking = transport.track(code, self.id)
      const heartbeat = setInterval(() => {
        if (get().role === 'host') transport.touch(code)
      }, 5000)
      // Safety nets: live messages can be lost (phone asleep, network blink).
      const resync = () => {
        if (get().role !== 'guest') return
        void transport
          .readSnapshot(code)
          .then((state) => state && receive(state))
          .catch(() => {})
      }
      const pull = () => {
        if (get().role !== 'host') return
        void transport
          .recentIntents(code, hostSince - 2000)
          .then((intents) => intents.forEach(handle))
          .catch(() => {})
      }
      const resyncTimer = setInterval(resync, timing.resyncMs)
      const pullTimer = setInterval(pull, timing.pullIntentsMs)
      const onVisible = () => {
        if (document.visibilityState === 'visible') {
          resync()
          pull()
        }
      }
      if (typeof document !== 'undefined') document.addEventListener('visibilitychange', onVisible)
      cleanup = () => {
        clearInterval(heartbeat)
        clearInterval(resyncTimer)
        clearInterval(pullTimer)
        if (typeof document !== 'undefined')
          document.removeEventListener('visibilitychange', onVisible)
        offState()
        offIntent()
        offPresence()
        if (hostWatch) clearTimeout(hostWatch)
      }
    }

    function stop(sayGoodbye: boolean) {
      cleanup?.()
      cleanup = null
      stopTracking?.(!sayGoodbye)
      stopTracking = null
      present = new Set()
      set({ room: null, role: null, online: new Set() })
    }

    function send(intent: IntentBody) {
      const full = { ...intent, id: newId('intent'), from: self.id } as Intent
      const { room, role } = get()
      if (!room) return
      if (role === 'host') handle(full)
      else transport.sendIntent(room.code, full)
    }

    function waitUntilMember(): Promise<boolean> {
      return new Promise((resolve) => {
        const deadline = setTimeout(() => {
          off()
          resolve(false)
        }, timing.joinTimeoutMs)
        const isIn = () => get().room?.members.some((m) => m.id === self.id) ?? false
        const off = storeApi.subscribe(() => {
          if (!isIn()) return
          clearTimeout(deadline)
          off()
          resolve(true)
        })
      })
    }

    return {
      self,
      room: null,
      role: null,
      online: new Set(),
      createRoom: async () => {
        let code = generateRoomCode(rng)
        while (await transport.readSnapshot(code)) code = generateRoomCode(rng)
        hostSince = Date.now()
        listen(code)
        commit({
          code,
          version: 0,
          hostId: self.id,
          status: 'lobby',
          members: [self],
          game: null,
          reactions: [],
        })
        return code
      },
      joinRoom: async (code) => {
        const snapshot = await transport.readSnapshot(code)
        if (!snapshot) return 'roomNotFound'
        const already = snapshot.members.some((m) => m.id === self.id)
        if (!already && snapshot.status !== 'lobby') return 'roomStarted'
        if (!already && snapshot.members.length >= roomCapacity(snapshot)) return 'roomFull'
        listen(code)
        set({ room: snapshot, role: roleFor(snapshot) })
        if (already) return null
        const accepted = waitUntilMember()
        send({ type: 'join', member: self })
        if (await accepted) return null
        stop(true)
        return 'joinTimeout'
      },
      start: async (setup) => send({ type: 'start', setup }),
      act: (action) => send({ type: 'action', action }),
      react: (emoji) => send({ type: 'react', emoji }),
      setLive: (on) => send({ type: 'live', on }),
      setVoice: (on) => send({ type: 'voice', on }),
      setBot: (on) => send({ type: 'bot', on }),
      kick: (memberId) => send({ type: 'kick', memberId }),
      removed: false,
      actAs: (botId, intent) => {
        const { room, role } = get()
        if (!room || role !== 'host' || !isBot(botId)) return
        if (!room.members.some((m) => m.id === botId)) return
        handle({ ...intent, id: newId('intent'), from: botId } as Intent)
      },
      say: (botId, text, mood) => {
        const { room, role } = get()
        if (!room || role !== 'host' || !room.members.some((m) => m.id === botId)) return
        const line = { id: newId('msg'), from: botId, text, at: Date.now(), mood }
        commit({ ...room, botChat: [...(room.botChat ?? []), line].slice(-BOT_CHAT_KEPT) })
      },
      leave: () => {
        const { room, role } = get()
        if (room && role === 'host') {
          const next = room.members.find((m) => m.id !== self.id && !isBot(m.id))
          if (next) commit({ ...withoutMember(room, self.id, rng), hostId: next.id })
        } else if (room) {
          send({ type: 'leave' })
        }
        stop(true)
      },
      disconnect: () => stop(false),
    }
  })
}
