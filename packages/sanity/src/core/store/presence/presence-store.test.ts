import {type BifurClient, ERROR_CODES, RpcError, WebSocketError} from '@sanity/bifur-client'
import {type User} from '@sanity/types'
import {BehaviorSubject, defer, merge, mergeMap, of, Subject, take, throwError} from 'rxjs'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

import {type ConnectionStatus} from '../connection-status/connection-status-store'
import {type UserStore} from '../user/userStore'
import {createPresenceStore, getSessionId, type PresenceStore} from './presence-store'
import {type DocumentPresence, type GlobalPresence, type PresenceLocation} from './types'

// Own location announcements are audited at this interval
const ANNOUNCE_DELAY = 200

// How long document presence keeps running after the last document stops using it
const DOCUMENT_PRESENCE_GRACE = 5_000

const CONNECTED: ConnectionStatus = {type: 'connected', lastHeartbeat: new Date(0)}

type BifurRequest = {name: string; params: unknown}

interface Harness {
  store: PresenceStore
  /** Incoming presence events, in the shape the bifur transport receives them */
  incoming$: Subject<unknown>
  requests: BifurRequest[]
  connectionStatus$: BehaviorSubject<ConnectionStatus>
  getUsers: ReturnType<typeof vi.fn>
  /** Closes the socket: open subscriptions and new requests fail until `reconnect` */
  dropConnection: () => void
  reconnect: () => void
  /** Ends the presence subscription with a closed-socket error, without changing the status */
  closeSubscription: (code?: number) => void
  /** How many times presence subscribed to the `presence` channel */
  presenceSubscriptions: () => number
}

function createHarness({
  rejectedRequests = [],
  rejectListen = false,
}: {
  /** Requests the server answers with a JSON-RPC error */
  rejectedRequests?: string[]
  rejectListen?: boolean
} = {}): Harness {
  const incoming$ = new Subject<unknown>()
  const requests: BifurRequest[] = []
  const rejection = () => new RpcError('Unauthorized', ERROR_CODES.UNAUTHORIZED)
  const closed = (code = 1000) =>
    new WebSocketError('WebSocket connection closed', 'CONNECTION_CLOSED', code, 'closed')
  const drop$ = new Subject<number | undefined>()
  let connected = true
  let presenceSubscriptions = 0
  const listen = vi.fn(() =>
    defer(() => {
      presenceSubscriptions++
      return rejectListen
        ? throwError(rejection)
        : merge(
            incoming$,
            drop$.pipe(
              take(1),
              mergeMap((code) => throwError(() => closed(code))),
            ),
          )
    }),
  )
  const bifur = {
    listen,
    request: vi.fn((name: string, params: unknown) => {
      requests.push({name, params})
      if (!connected) return throwError(closed)
      return rejectedRequests.includes(name) ? throwError(rejection) : of(undefined)
    }),
  } as unknown as BifurClient

  const connectionStatus$ = new BehaviorSubject<ConnectionStatus>(CONNECTED)
  const dropConnection = () => {
    connected = false
    drop$.next(undefined)
    connectionStatus$.next({
      type: 'error',
      error: closed(),
      attemptNo: 1,
      isOffline: false,
      retryAt: new Date(),
    })
  }
  const reconnect = () => {
    connected = true
    connectionStatus$.next(CONNECTED)
  }

  // Users are resolved by id; the "unknown" user cannot be fetched (e.g. insufficient privileges)
  const getUsers = vi.fn(async (ids: string[]): Promise<User[]> =>
    ids.filter((id) => id !== 'unknown').map((id) => ({id, displayName: `User ${id}`})),
  )

  const store = createPresenceStore({
    bifur,
    connectionStatusStore: {connectionStatus$},
    userStore: {getUsers} as unknown as UserStore,
  })

  return {
    store,
    incoming$,
    requests,
    connectionStatus$,
    getUsers,
    dropConnection,
    reconnect,
    closeSubscription: (code) => drop$.next(code),
    presenceSubscriptions: () => presenceSubscriptions,
  }
}

function location(documentId: string, overrides: Partial<PresenceLocation> = {}): PresenceLocation {
  return {
    type: 'document',
    documentId,
    path: ['title'],
    lastActiveAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  }
}

/** A state announcement from another client, as delivered by bifur */
function stateEvent(userId: string, sessionId: string, locations: PresenceLocation[]) {
  return {type: 'state', i: userId, m: {sessionId, locations}}
}

function disconnectEvent(userId: string, sessionId: string) {
  return {type: 'disconnect', i: userId, m: {session: sessionId}}
}

function rollCallEvent(userId: string, sessionId: string) {
  return {type: 'rollCall', i: userId, session: sessionId}
}

/** Subscribes and collects every emission */
function collect<T>(observable: {
  subscribe: (next: (value: T) => void) => {unsubscribe: () => void}
}) {
  const values: T[] = []
  const subscription = observable.subscribe((value) => values.push(value))
  return {values, subscription, latest: () => values[values.length - 1]}
}

// Let promises (user lookups) and pending timers settle
const settle = () => vi.advanceTimersByTimeAsync(0)

describe('presence-store', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  describe('documentPresence', () => {
    it('turns another session in the document into presence with path, session and selection', async () => {
      const {store, incoming$} = createHarness()
      const {values, latest, subscription} = collect<DocumentPresence[]>(
        store.documentPresence('doc-1'),
      )

      const selection = {
        anchor: {path: [{_key: 'a'}, 'children', {_key: 'b'}], offset: 3},
        focus: {path: [{_key: 'a'}, 'children', {_key: 'b'}], offset: 3},
        backward: false,
      }
      incoming$.next(
        stateEvent('alice', 'session-alice', [
          location('doc-1', {path: ['body', {_key: 'a'}, 'children', {_key: 'b'}], selection}),
        ]),
      )
      await settle()

      expect(values.length).toBeGreaterThan(0)
      expect(latest()).toEqual([
        {
          user: {id: 'alice', displayName: 'User alice'},
          documentId: 'doc-1',
          path: ['body', {_key: 'a'}, 'children', {_key: 'b'}],
          selection,
          sessionId: 'session-alice',
          lastActiveAt: expect.any(String),
        },
      ])
      subscription.unsubscribe()
    })

    it('emits an empty list while no one else is in the document', async () => {
      const {store, incoming$} = createHarness()
      const {latest, subscription} = collect<DocumentPresence[]>(store.documentPresence('doc-1'))

      incoming$.next(stateEvent('alice', 'session-alice', [location('other-doc')]))
      await settle()

      expect(latest()).toEqual([])
      subscription.unsubscribe()
    })

    it('lists 10 users in the same field as 10 separate entries', async () => {
      const {store, incoming$} = createHarness()
      const {latest, subscription} = collect<DocumentPresence[]>(store.documentPresence('doc-1'))

      for (let i = 0; i < 10; i++) {
        incoming$.next(stateEvent(`user-${i}`, `session-${i}`, [location('doc-1')]))
      }
      await settle()

      expect(latest()).toHaveLength(10)
      expect(new Set(latest().map((p) => p.user.id)).size).toBe(10)
      expect(latest().every((p) => p.path.join('.') === 'title')).toBe(true)
      subscription.unsubscribe()
    })

    it('keeps users in different fields apart by path', async () => {
      const {store, incoming$} = createHarness()
      const {latest, subscription} = collect<DocumentPresence[]>(store.documentPresence('doc-1'))

      for (let i = 0; i < 10; i++) {
        incoming$.next(
          stateEvent(`user-${i}`, `session-${i}`, [location('doc-1', {path: [`field${i}`]})]),
        )
      }
      await settle()

      expect(latest().map((p) => p.path)).toEqual(Array.from({length: 10}, (_, i) => [`field${i}`]))
      subscription.unsubscribe()
    })

    it('removes the presence of a session that disconnects', async () => {
      const {store, incoming$} = createHarness()
      const {latest, subscription} = collect<DocumentPresence[]>(store.documentPresence('doc-1'))

      incoming$.next(stateEvent('alice', 'session-alice', [location('doc-1')]))
      incoming$.next(stateEvent('bob', 'session-bob', [location('doc-1')]))
      await settle()
      expect(latest()).toHaveLength(2)

      incoming$.next(disconnectEvent('alice', 'session-alice'))
      await settle()

      expect(latest().map((p) => p.user.id)).toEqual(['bob'])
      subscription.unsubscribe()
    })

    it('replaces the locations of a session that announces again', async () => {
      const {store, incoming$} = createHarness()
      const {latest, subscription} = collect<DocumentPresence[]>(store.documentPresence('doc-1'))

      incoming$.next(stateEvent('alice', 'session-alice', [location('doc-1', {path: ['title']})]))
      await settle()
      incoming$.next(stateEvent('alice', 'session-alice', [location('doc-1', {path: ['body']})]))
      await settle()

      expect(latest()).toHaveLength(1)
      expect(latest()[0].path).toEqual(['body'])
      subscription.unsubscribe()
    })

    it('hides the current session from its own document presence', async () => {
      const {store, incoming$} = createHarness()
      const {latest, subscription} = collect<DocumentPresence[]>(store.documentPresence('doc-1'))

      // Alone, the own session yields no presence at all
      incoming$.next(stateEvent('me', getSessionId(), [location('doc-1')]))
      await settle()
      expect(latest()).toEqual([])

      // ...and it stays hidden next to other sessions
      incoming$.next(stateEvent('alice', 'session-alice', [location('doc-1')]))
      await settle()
      expect(latest().map((p) => p.sessionId)).toEqual(['session-alice'])
      subscription.unsubscribe()
    })

    it('drops sessions whose user profile cannot be fetched', async () => {
      const {store, incoming$} = createHarness()
      const {latest, subscription} = collect<DocumentPresence[]>(store.documentPresence('doc-1'))

      // Alone, a session without a resolvable profile yields no presence at all
      incoming$.next(stateEvent('unknown', 'session-unknown', [location('doc-1')]))
      await settle()
      expect(latest()).toEqual([])

      // ...and it stays dropped next to sessions that do resolve
      incoming$.next(stateEvent('alice', 'session-alice', [location('doc-1')]))
      await settle()
      expect(latest().map((p) => p.user.id)).toEqual(['alice'])
      subscription.unsubscribe()
    })

    it('matches drafts and versions of the document too, or only the exact id with excludeVersions', async () => {
      const {store, incoming$} = createHarness()
      const all = collect<DocumentPresence[]>(store.documentPresence('doc-1'))
      const excludingVersions = collect<DocumentPresence[]>(
        store.documentPresence('doc-1', {excludeVersions: true}),
      )

      incoming$.next(
        stateEvent('alice', 'session-alice', [
          location('doc-1'),
          location('drafts.doc-1'),
          location('versions.rSummer.doc-1'),
          location('doc-2'),
        ]),
      )
      await settle()

      expect(all.latest().map((p) => p.documentId)).toEqual([
        'doc-1',
        'drafts.doc-1',
        'versions.rSummer.doc-1',
      ])
      expect(excludingVersions.latest().map((p) => p.documentId)).toEqual(['doc-1'])

      all.subscription.unsubscribe()
      excludingVersions.subscription.unsubscribe()
    })

    it('does not re-emit when the presence of the document is unchanged', async () => {
      const {store, incoming$} = createHarness()
      const {values, subscription} = collect<DocumentPresence[]>(store.documentPresence('doc-1'))

      incoming$.next(stateEvent('alice', 'session-alice', [location('doc-1')]))
      await settle()
      const emissionsAfterFirst = values.length

      // Someone joins another document: the sessions change, this document's presence does not
      incoming$.next(stateEvent('bob', 'session-bob', [location('doc-2')]))
      await settle()

      expect(values.length).toBe(emissionsAfterFirst)
      subscription.unsubscribe()
    })

    it('looks users up again only when the set of users changes', async () => {
      const {store, incoming$, getUsers} = createHarness()
      const {latest, subscription} = collect<DocumentPresence[]>(store.documentPresence('doc-1'))
      incoming$.next(stateEvent('alice', 'session-alice', [location('doc-1')]))
      await settle()
      getUsers.mockClear()

      // The 30-second heartbeat of a session already known
      incoming$.next(stateEvent('alice', 'session-alice', [location('doc-1', {path: ['body']})]))
      await settle()
      expect(getUsers).not.toHaveBeenCalled()
      expect(latest()[0].path).toEqual(['body'])

      incoming$.next(stateEvent('bob', 'session-bob', [location('doc-1')]))
      await settle()
      expect(getUsers).toHaveBeenCalledExactlyOnceWith(['alice', 'bob'])
      expect(latest()).toHaveLength(2)
      subscription.unsubscribe()
    })

    it('stops listening and looking up users once no document presence is subscribed', async () => {
      // When the last form unmounts (the login screen replacing the studio after a session
      // ends), nothing may keep presence running: every update from another session looks up
      // users, and with a dead credential each lookup is a 401.
      const {store, incoming$, getUsers} = createHarness()
      const {subscription} = collect<DocumentPresence[]>(store.documentPresence('doc-1'))
      incoming$.next(stateEvent('alice', 'session-alice', [location('doc-1')]))
      await settle()
      expect(getUsers).toHaveBeenCalled()

      subscription.unsubscribe()
      getUsers.mockClear()
      await vi.advanceTimersByTimeAsync(DOCUMENT_PRESENCE_GRACE)

      expect(incoming$.observed).toBe(false)
      incoming$.next(stateEvent('bob', 'session-bob', [location('doc-1')]))
      await settle()
      expect(getUsers).not.toHaveBeenCalled()
    })

    it('keeps presence running while switching from one document to another', async () => {
      // The pane of the previous document unmounts before the next one mounts, so for a moment
      // no document uses presence. Starting over would listen and request a roll call again, and
      // show no one in the next document until the other sessions answer.
      const {store, incoming$, requests} = createHarness()
      const previous = collect<DocumentPresence[]>(store.documentPresence('doc-1'))
      incoming$.next(stateEvent('alice', 'session-alice', [location('doc-2')]))
      await settle()

      previous.subscription.unsubscribe()
      await settle()
      const next = collect<DocumentPresence[]>(store.documentPresence('doc-2'))
      await settle()

      expect(requests.filter((r) => r.name === 'presence_rollcall')).toHaveLength(1)
      expect(next.latest().map((p) => p.user.id)).toEqual(['alice'])
      next.subscription.unsubscribe()
    })
  })

  describe('globalPresence$', () => {
    it('groups the sessions of a user and lists all their locations', async () => {
      const {store, incoming$} = createHarness()
      const {latest, subscription} = collect<GlobalPresence[]>(store.globalPresence$)

      incoming$.next(stateEvent('alice', 'session-a', [location('doc-1')]))
      incoming$.next(stateEvent('alice', 'session-b', [location('doc-2', {path: ['body']})]))
      incoming$.next(stateEvent('bob', 'session-bob', [location('doc-1')]))
      await settle()

      expect(latest()).toHaveLength(2)
      const alice = latest().find((p) => p.user.id === 'alice')!
      expect(alice.status).toBe('online')
      expect(alice.locations.map((l) => [l.documentId, l.path])).toEqual([
        ['doc-1', ['title']],
        ['doc-2', ['body']],
      ])
      subscription.unsubscribe()
    })

    it('hides the current user from global presence', async () => {
      const {store, incoming$} = createHarness()
      const {latest, subscription} = collect<GlobalPresence[]>(store.globalPresence$)

      incoming$.next(stateEvent('me', getSessionId(), [location('doc-1')]))
      await settle()
      expect(latest()).toEqual([])

      incoming$.next(stateEvent('alice', 'session-alice', [location('doc-1')]))
      await settle()
      expect(latest().map((p) => p.user.id)).toEqual(['alice'])
      subscription.unsubscribe()
    })
  })

  describe('announcing the own location', () => {
    it('requests a roll call and announces the current location once connected', async () => {
      const {store, requests} = createHarness()
      const {subscription} = collect<DocumentPresence[]>(store.documentPresence('doc-1'))

      await settle()
      expect(requests.map((r) => r.name)).toContain('presence_rollcall')

      await vi.advanceTimersByTimeAsync(ANNOUNCE_DELAY)
      expect(requests.at(-1)).toEqual({
        name: 'presence_announce',
        params: {data: {locations: [], sessionId: getSessionId()}},
      })
      subscription.unsubscribe()
    })

    it('announces a new location set through setLocation', async () => {
      const {store, requests} = createHarness()
      const {subscription} = collect<DocumentPresence[]>(store.documentPresence('doc-1'))
      await vi.advanceTimersByTimeAsync(ANNOUNCE_DELAY)

      const locations = [location('doc-1', {path: ['title']})]
      store.setLocation(locations)
      await vi.advanceTimersByTimeAsync(ANNOUNCE_DELAY)

      expect(requests.at(-1)).toEqual({
        name: 'presence_announce',
        params: {data: {locations, sessionId: getSessionId()}},
      })
      subscription.unsubscribe()
    })

    it('re-announces when another client requests a roll call', async () => {
      const {store, requests, incoming$} = createHarness()
      const {subscription} = collect<DocumentPresence[]>(store.documentPresence('doc-1'))
      await vi.advanceTimersByTimeAsync(ANNOUNCE_DELAY)
      const announcementsBefore = requests.filter((r) => r.name === 'presence_announce').length

      incoming$.next(rollCallEvent('alice', 'session-alice'))
      await vi.advanceTimersByTimeAsync(ANNOUNCE_DELAY)

      expect(requests.filter((r) => r.name === 'presence_announce').length).toBe(
        announcementsBefore + 1,
      )
      subscription.unsubscribe()
    })

    it('ignores its own roll call requests', async () => {
      const {store, requests, incoming$} = createHarness()
      const {subscription} = collect<DocumentPresence[]>(store.documentPresence('doc-1'))
      await vi.advanceTimersByTimeAsync(ANNOUNCE_DELAY)
      const announcementsBefore = requests.filter((r) => r.name === 'presence_announce').length

      incoming$.next(rollCallEvent('me', getSessionId()))
      await vi.advanceTimersByTimeAsync(ANNOUNCE_DELAY)

      expect(requests.filter((r) => r.name === 'presence_announce').length).toBe(
        announcementsBefore,
      )
      subscription.unsubscribe()
    })
  })

  describe('debug: faking presence explicitly', () => {
    it('shows a faked user at the given location and moves them when faked again', async () => {
      const {store} = createHarness()
      const {latest, subscription} = collect<DocumentPresence[]>(store.documentPresence('doc-1'))

      store.debug.fakePresence('alice', [location('doc-1', {path: ['title']})])
      await settle()
      expect(latest()).toMatchObject([
        {user: {id: 'alice'}, sessionId: 'fake-alice', path: ['title']},
      ])

      store.debug.fakePresence('alice', [location('doc-1', {path: ['body']})])
      await settle()
      expect(latest()).toMatchObject([{user: {id: 'alice'}, path: ['body']}])
      subscription.unsubscribe()
    })

    it('carries an editor selection through, so a fake user can be placed at a cursor', async () => {
      const {store} = createHarness()
      const {latest, subscription} = collect<DocumentPresence[]>(store.documentPresence('doc-1'))

      const selection = {
        anchor: {path: [{_key: 'a'}, 'children', {_key: 'b'}], offset: 3},
        focus: {path: [{_key: 'a'}, 'children', {_key: 'b'}], offset: 3},
        backward: false,
      }
      store.debug.fakePresence('alice', [
        location('doc-1', {path: ['body', {_key: 'a'}, 'children', {_key: 'b'}], selection}),
      ])
      await settle()

      expect(latest()).toMatchObject([
        {
          user: {id: 'alice'},
          sessionId: 'fake-alice',
          path: ['body', {_key: 'a'}, 'children', {_key: 'b'}],
          selection,
        },
      ])
      subscription.unsubscribe()
    })

    it('keeps fake sessions apart from real ones of the same user', async () => {
      const {store, incoming$} = createHarness()
      const {latest, subscription} = collect<DocumentPresence[]>(store.documentPresence('doc-1'))

      incoming$.next(stateEvent('alice', 'session-alice', [location('doc-1', {path: ['title']})]))
      store.debug.fakePresence('alice', [location('doc-1', {path: ['body']})])
      await settle()

      expect(latest().map((p) => [p.sessionId, p.path])).toEqual([
        ['session-alice', ['title']],
        ['fake-alice', ['body']],
      ])
      subscription.unsubscribe()
    })

    it('removes one or all faked users', async () => {
      const {store} = createHarness()
      const {latest, subscription} = collect<DocumentPresence[]>(store.documentPresence('doc-1'))

      store.debug.fakePresence('alice', [location('doc-1')])
      store.debug.fakePresence('bob', [location('doc-1')])
      store.debug.fakePresence('carol', [location('doc-1')])
      await settle()
      expect(latest().map((p) => p.user.id)).toEqual(['alice', 'bob', 'carol'])

      store.debug.removeFakePresence('bob')
      await settle()
      expect(latest().map((p) => p.user.id)).toEqual(['alice', 'carol'])

      store.debug.removeFakePresence()
      await settle()
      expect(latest()).toEqual([])
      subscription.unsubscribe()
    })

    it('exposes the own location as reported through setLocation', () => {
      const {store} = createHarness()
      const {latest, subscription} = collect<PresenceLocation[]>(store.debug.ownLocation$)

      expect(latest()).toEqual([])
      const locations = [location('doc-1', {path: ['title']})]
      store.setLocation(locations)
      expect(latest()).toBe(locations)
      subscription.unsubscribe()
    })
  })

  describe('requests the server rejects', () => {
    it('keeps presence running when the server rejects a roll call or an announcement', async () => {
      const {store, incoming$} = createHarness({
        rejectedRequests: ['presence_rollcall', 'presence_announce'],
      })
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      const errors: unknown[] = []
      const values: GlobalPresence[][] = []
      const subscription = store.globalPresence$.subscribe({
        next: (value) => values.push(value),
        error: (err) => errors.push(err),
      })
      await vi.advanceTimersByTimeAsync(ANNOUNCE_DELAY)

      incoming$.next(stateEvent('alice', 'session-alice', [location('doc-1')]))
      await settle()
      expect(errors).toEqual([])
      expect(values.at(-1)?.map((p) => p.user.id)).toEqual(['alice'])
      expect(warn).toHaveBeenCalledWith(
        'Presence: the server returned an error: %s',
        'Unauthorized',
      )
      subscription.unsubscribe()
      warn.mockRestore()
    })

    it('does not error presence, or retry, when the server rejects the presence subscription', async () => {
      const {store, presenceSubscriptions} = createHarness({rejectListen: true})
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      const errors: unknown[] = []
      const subscription = store.globalPresence$.subscribe({error: (err) => errors.push(err)})
      await vi.advanceTimersByTimeAsync(ANNOUNCE_DELAY)
      const subscribed = presenceSubscriptions()
      await vi.advanceTimersByTimeAsync(300_000)

      expect(errors).toEqual([])
      expect(presenceSubscriptions()).toBe(subscribed)
      expect(warn).toHaveBeenCalledWith(
        'Presence: the server returned an error: %s',
        'Unauthorized',
      )
      subscription.unsubscribe()
      warn.mockRestore()
    })
  })

  describe('leaving the page', () => {
    it('does not send a disconnect when the page is left', async () => {
      // A goodbye sent while the page goes away rarely reaches the server, and one sent after the
      // bifur socket was closed for the back/forward cache opens a new socket that the browser
      // then kills. Cleaning up after a session that left is up to the server.
      const {store, requests} = createHarness()
      const {subscription} = collect<GlobalPresence[]>(store.globalPresence$)
      await settle()

      window.dispatchEvent(new Event('beforeunload'))
      window.dispatchEvent(Object.assign(new Event('pagehide'), {persisted: true}))
      window.dispatchEvent(Object.assign(new Event('pagehide'), {persisted: false}))
      await settle()
      expect(requests.map((r) => r.name)).not.toContain('presence_disconnect')
      subscription.unsubscribe()
    })

    it('keeps presence running after beforeunload and pagehide, for a page restored from the back/forward cache', async () => {
      const {store, incoming$} = createHarness()
      const {latest, subscription} = collect<GlobalPresence[]>(store.globalPresence$)

      // Navigating away fires both, also when the page then enters the cache
      window.dispatchEvent(new Event('beforeunload'))
      window.dispatchEvent(Object.assign(new Event('pagehide'), {persisted: true}))
      await settle()

      incoming$.next(stateEvent('alice', 'session-alice', [location('doc-1')]))
      await settle()
      expect(latest().map((p) => p.user.id)).toEqual(['alice'])
      subscription.unsubscribe()
    })
  })

  describe('connection status', () => {
    it('only listens to presence while connected', async () => {
      const {store, incoming$, connectionStatus$} = createHarness()
      connectionStatus$.next({type: 'connecting'})
      const {values, subscription} = collect<DocumentPresence[]>(store.documentPresence('doc-1'))

      incoming$.next(stateEvent('alice', 'session-alice', [location('doc-1')]))
      await settle()
      expect(values).toEqual([])

      connectionStatus$.next(CONNECTED)
      incoming$.next(stateEvent('alice', 'session-alice', [location('doc-1')]))
      await settle()

      expect(values.at(-1)?.map((p) => p.user.id)).toEqual(['alice'])
      subscription.unsubscribe()
    })

    it('releases the transport once the last document presence subscriber is gone', async () => {
      const {store, incoming$, connectionStatus$, requests} = createHarness()
      const first = collect<DocumentPresence[]>(store.documentPresence('doc-1'))
      const second = collect<DocumentPresence[]>(store.documentPresence('doc-2'))
      await vi.advanceTimersByTimeAsync(ANNOUNCE_DELAY)
      expect(incoming$.observed).toBe(true)
      expect(connectionStatus$.observed).toBe(true)

      // One of two consumers leaving keeps the shared pipeline up
      first.subscription.unsubscribe()
      expect(incoming$.observed).toBe(true)

      // The grace keeps the socket through a document switch. Once it elapses
      // with nobody left, the listener, the heartbeat watcher and the location
      // announcements of a workspace that is gone all stop.
      second.subscription.unsubscribe()
      await vi.advanceTimersByTimeAsync(DOCUMENT_PRESENCE_GRACE - 1)
      expect(incoming$.observed).toBe(true)
      await vi.advanceTimersByTimeAsync(1)
      expect(incoming$.observed).toBe(false)
      expect(connectionStatus$.observed).toBe(false)
      const announcementsAtTeardown = requests.filter((r) => r.name === 'presence_announce').length
      await vi.advanceTimersByTimeAsync(60_000)
      expect(requests.filter((r) => r.name === 'presence_announce').length).toBe(
        announcementsAtTeardown,
      )
    })

    it('listens again when the presence subscription closes while the connection stays up', async () => {
      // bifur-client v3 takes the status through `error` on the same close, but presence doesn't
      // depend on that
      const {store, incoming$, closeSubscription} = createHarness()
      const errors: unknown[] = []
      const values: GlobalPresence[][] = []
      const subscription = store.globalPresence$.subscribe({
        next: (value) => values.push(value),
        error: (err) => errors.push(err),
      })
      await settle()

      closeSubscription()
      await vi.advanceTimersByTimeAsync(1000)
      incoming$.next(stateEvent('alice', 'session-alice', [location('doc-1')]))
      await settle()
      expect(errors).toEqual([])
      expect(values.at(-1)?.map((p) => p.user.id)).toEqual(['alice'])
      subscription.unsubscribe()
    })

    it('does not listen again when the socket is closed for a rejected token', async () => {
      const {store, closeSubscription, presenceSubscriptions} = createHarness()
      const errors: unknown[] = []
      const subscription = store.globalPresence$.subscribe({error: (err) => errors.push(err)})
      await settle()
      const subscribed = presenceSubscriptions()

      closeSubscription(4001)
      await vi.advanceTimersByTimeAsync(300_000)
      expect(errors).toEqual([])
      expect(presenceSubscriptions()).toBe(subscribed)
      subscription.unsubscribe()
    })

    it('keeps presence running when the connection closes, and resumes it on reconnect', async () => {
      const {store, incoming$, dropConnection, reconnect} = createHarness()
      const errors: unknown[] = []
      const values: GlobalPresence[][] = []
      const subscription = store.globalPresence$.subscribe({
        next: (value) => values.push(value),
        error: (err) => errors.push(err),
      })
      await settle()

      dropConnection()
      store.setLocation([location('doc-1')])
      await vi.advanceTimersByTimeAsync(ANNOUNCE_DELAY)
      expect(errors).toEqual([])

      reconnect()
      incoming$.next(stateEvent('alice', 'session-alice', [location('doc-1')]))
      await settle()
      expect(errors).toEqual([])
      expect(values.at(-1)?.map((p) => p.user.id)).toEqual(['alice'])
      subscription.unsubscribe()
    })
  })
})
