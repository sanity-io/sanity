import {
  ChannelError,
  ClientError,
  ConnectionFailedError,
  createClient,
  DisconnectError,
} from '@sanity/client'
import {defer, EMPTY, NEVER, of, Subject, throwError} from 'rxjs'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

import {registerListenerErrorHandler} from '../listenerErrorHandlers'
import {
  reconnectDelay,
  reconnectListener,
  type ReconnectListenerOptions,
} from '../reconnectListener'

type ListenerEvent = {type: 'welcome' | 'welcomeback' | 'reset' | 'reconnect' | 'mutation'}

/**
 * A listener whose connections can each be driven separately: every subscription opens a new
 * connection, as `client.listen()` does.
 */
function createListener() {
  const connections: Subject<ListenerEvent>[] = []
  const listener$ = defer(() => {
    const connection = new Subject<ListenerEvent>()
    connections.push(connection)
    return connection
  })
  return {connections, listener$, current: () => connections[connections.length - 1]}
}

function internalError() {
  return new ChannelError('Internal error', {error: {description: 'Internal error'}})
}

// No jitter: every delay is its full ceiling.
const noJitter = {random: () => 1}

function subscribe(options: ReconnectListenerOptions = noJitter) {
  const listener = createListener()
  const events: ListenerEvent[] = []
  const errors: unknown[] = []
  const subscription = listener.listener$.pipe(reconnectListener(options)).subscribe({
    next: (event) => events.push(event as ListenerEvent),
    error: (error) => errors.push(error),
  })
  return {...listener, events, errors, subscription}
}

describe('reconnectListener', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('passes listener events through', () => {
    const {current, events} = subscribe()
    current().next({type: 'welcome'})
    current().next({type: 'mutation'})
    expect(events).toEqual([{type: 'welcome'}, {type: 'mutation'}])
  })

  it('emits reconnect and opens a new connection after a transient error', async () => {
    const {connections, current, events, errors} = subscribe()
    current().next({type: 'welcome'})
    current().error(internalError())

    expect(events).toEqual([{type: 'welcome'}, {type: 'reconnect'}])
    expect(connections).toHaveLength(1)

    await vi.advanceTimersByTimeAsync(1_000)
    expect(connections).toHaveLength(2)

    current().next({type: 'welcome'})
    expect(events).toEqual([{type: 'welcome'}, {type: 'reconnect'}, {type: 'welcome'}])
    expect(errors).toEqual([])
  })

  it('reconnects a listener that fails before it welcomes', async () => {
    const {connections, current, events} = subscribe()
    current().error(internalError())

    expect(events).toEqual([{type: 'reconnect'}])
    await vi.advanceTimersByTimeAsync(1_000)
    expect(connections).toHaveLength(2)
  })

  it('backs off exponentially and emits a single reconnect for the whole outage', async () => {
    const {connections, current, events} = subscribe()
    current().next({type: 'welcome'})

    async function failAndExpectReconnectAfter(delayMs: number) {
      const connectionCount = connections.length
      current().error(internalError())
      await vi.advanceTimersByTimeAsync(delayMs - 1)
      expect(connections).toHaveLength(connectionCount)
      await vi.advanceTimersByTimeAsync(1)
      expect(connections).toHaveLength(connectionCount + 1)
    }

    await failAndExpectReconnectAfter(1_000)
    await failAndExpectReconnectAfter(2_000)
    await failAndExpectReconnectAfter(4_000)
    await failAndExpectReconnectAfter(8_000)

    expect(events).toEqual([{type: 'welcome'}, {type: 'reconnect'}])
  })

  it('caps the delay', async () => {
    const {connections, current} = subscribe({...noJitter, maxDelayMs: 3_000})
    current().error(internalError())
    await vi.advanceTimersByTimeAsync(1_000)
    current().error(internalError())
    await vi.advanceTimersByTimeAsync(2_000)
    current().error(internalError())
    await vi.advanceTimersByTimeAsync(2_999)
    expect(connections).toHaveLength(3)
    await vi.advanceTimersByTimeAsync(1)
    expect(connections).toHaveLength(4)
  })

  it.each(['welcome', 'welcomeback', 'reset'] as const)(
    'starts the backoff over once a connection opens with %s',
    async (type) => {
      const {connections, current, events} = subscribe()
      current().error(internalError())
      await vi.advanceTimersByTimeAsync(1_000)
      current().error(internalError())
      await vi.advanceTimersByTimeAsync(2_000)
      current().next({type})

      current().error(internalError())
      await vi.advanceTimersByTimeAsync(1_000)

      expect(connections).toHaveLength(4)
      // The second outage is announced too.
      expect(events).toEqual([{type: 'reconnect'}, {type}, {type: 'reconnect'}])
    },
  )

  // A resumed connection opens with `welcomeback`, and the API replays the events the listener
  // missed. When the replay cannot finish, the API sends `reset` on the same connection, after
  // any number of replayed events.
  describe('when a resumed connection is reset', () => {
    it('passes the reset on in order, without an outage', () => {
      const {connections, current, events} = subscribe()
      current().next({type: 'welcomeback'})
      current().next({type: 'mutation'})
      current().next({type: 'mutation'})
      current().next({type: 'reset'})
      current().next({type: 'mutation'})

      expect(events).toEqual([
        {type: 'welcomeback'},
        {type: 'mutation'},
        {type: 'mutation'},
        {type: 'reset'},
        {type: 'mutation'},
      ])
      expect(connections).toHaveLength(1)
    })

    it('announces the next outage and starts its backoff over', async () => {
      const {connections, current, events} = subscribe()
      current().error(internalError())
      await vi.advanceTimersByTimeAsync(1_000)
      current().next({type: 'welcomeback'})
      current().next({type: 'mutation'})
      current().next({type: 'reset'})

      current().error(internalError())
      await vi.advanceTimersByTimeAsync(1_000)

      expect(connections).toHaveLength(3)
      expect(events).toEqual([
        {type: 'reconnect'},
        {type: 'welcomeback'},
        {type: 'mutation'},
        {type: 'reset'},
        {type: 'reconnect'},
      ])
    })

    it('passes on a reset that follows the client reconnecting on its own during the replay', () => {
      const {connections, current, events} = subscribe()
      current().next({type: 'welcomeback'})
      current().next({type: 'mutation'})
      current().next({type: 'reconnect'})
      current().next({type: 'welcomeback'})
      current().next({type: 'reset'})

      expect(events).toEqual([
        {type: 'welcomeback'},
        {type: 'mutation'},
        {type: 'reconnect'},
        {type: 'welcomeback'},
        {type: 'reset'},
      ])
      expect(connections).toHaveLength(1)
    })
  })

  it('does not announce an outage the listener already announced', async () => {
    const {connections, current, events} = subscribe()
    current().next({type: 'welcome'})
    current().next({type: 'reconnect'})
    current().error(new ConnectionFailedError('EventSource connection failed', {status: 503}))

    expect(events).toEqual([{type: 'welcome'}, {type: 'reconnect'}])
    await vi.advanceTimersByTimeAsync(1_000)
    expect(connections).toHaveLength(2)
  })

  it.each([
    ['a query parse error', new ChannelError('Bad query', {error: {type: 'queryParseError'}})],
    ['a disconnect', new DisconnectError('Server disconnected client')],
    ['a rejected session', new ConnectionFailedError('Rejected', {status: 401})],
  ])('passes on %s without reconnecting', async (_, error) => {
    const {connections, current, events, errors} = subscribe()
    current().next({type: 'welcome'})
    current().error(error)

    expect(errors).toEqual([error])
    expect(events).toEqual([{type: 'welcome'}])
    await vi.advanceTimersByTimeAsync(60_000)
    expect(connections).toHaveLength(1)
  })

  it('stops reconnecting when unsubscribed', async () => {
    const {connections, current, subscription} = subscribe()
    current().error(internalError())
    subscription.unsubscribe()

    await vi.advanceTimersByTimeAsync(60_000)
    expect(connections).toHaveLength(1)
  })

  describe('when the client keeps failing to reconnect on its own', () => {
    it('leaves a single failed attempt to the client', async () => {
      const {connections, current, events} = subscribe()
      current().next({type: 'welcome'})
      current().next({type: 'reconnect'})
      current().next({type: 'welcome'})
      current().next({type: 'reconnect'})

      await vi.advanceTimersByTimeAsync(60_000)
      expect(connections).toHaveLength(1)
      expect(connections[0].observed).toBe(true)
      expect(events).toEqual([
        {type: 'welcome'},
        {type: 'reconnect'},
        {type: 'welcome'},
        {type: 'reconnect'},
      ])
    })

    it('replaces the connection with one opened with backoff after the second failed attempt', async () => {
      const {connections, current, events} = subscribe()
      current().next({type: 'welcome'})
      current().next({type: 'reconnect'})
      current().next({type: 'reconnect'})

      // The client's own connection is closed, so its fixed-interval retries stop.
      expect(connections[0].observed).toBe(false)
      await vi.advanceTimersByTimeAsync(999)
      expect(connections).toHaveLength(1)
      await vi.advanceTimersByTimeAsync(1)
      expect(connections).toHaveLength(2)
      expect(events).toEqual([{type: 'welcome'}, {type: 'reconnect'}])
    })

    it('replaces connections opened with backoff after their first failed attempt', async () => {
      const {connections, current, events} = subscribe()
      current().next({type: 'reconnect'})
      current().next({type: 'reconnect'})
      await vi.advanceTimersByTimeAsync(1_000)

      current().next({type: 'reconnect'})
      await vi.advanceTimersByTimeAsync(1_999)
      expect(connections).toHaveLength(2)
      await vi.advanceTimersByTimeAsync(1)
      expect(connections).toHaveLength(3)

      current().next({type: 'welcome'})
      expect(events).toEqual([{type: 'reconnect'}, {type: 'welcome'}])
    })

    it('leaves failed attempts to the client again once a connection opens', async () => {
      const {connections, current} = subscribe()
      current().next({type: 'reconnect'})
      current().next({type: 'reconnect'})
      await vi.advanceTimersByTimeAsync(1_000)
      current().next({type: 'welcome'})

      current().next({type: 'reconnect'})
      await vi.advanceTimersByTimeAsync(60_000)
      expect(connections).toHaveLength(2)
      expect(connections[1].observed).toBe(true)
    })

    it('honours maxClientReconnects', async () => {
      const {connections, current} = subscribe({...noJitter, maxClientReconnects: 3})
      current().next({type: 'reconnect'})
      current().next({type: 'reconnect'})
      expect(connections[0].observed).toBe(true)
      current().next({type: 'reconnect'})
      expect(connections[0].observed).toBe(false)
    })

    it('announces the outage when the first failed attempt replaces the connection', () => {
      const {connections, current, events} = subscribe({...noJitter, maxClientReconnects: 1})
      current().next({type: 'welcome'})
      current().next({type: 'reconnect'})

      expect(connections[0].observed).toBe(false)
      expect(events).toEqual([{type: 'welcome'}, {type: 'reconnect'}])
    })
  })

  describe('when a connection does not open', () => {
    it('starts an outage after 10s and keeps the connection', async () => {
      const {connections, current, events} = subscribe()
      await vi.advanceTimersByTimeAsync(9_999)
      expect(events).toEqual([])
      await vi.advanceTimersByTimeAsync(1)
      expect(events).toEqual([{type: 'reconnect'}])
      expect(connections).toHaveLength(1)
      expect(connections[0].observed).toBe(true)

      // Opening late ends the outage.
      current().next({type: 'welcome'})
      current().error(internalError())
      expect(events).toEqual([{type: 'reconnect'}, {type: 'welcome'}, {type: 'reconnect'}])
    })

    it('does not announce the outage again when the client then fails to reconnect', async () => {
      const {connections, current, events} = subscribe({...noJitter, maxClientReconnects: 3})
      await vi.advanceTimersByTimeAsync(10_000)
      current().next({type: 'reconnect'})
      current().next({type: 'reconnect'})

      expect(events).toEqual([{type: 'reconnect'}])
      expect(connections[0].observed).toBe(true)

      current().next({type: 'welcome'})
      expect(events).toEqual([{type: 'reconnect'}, {type: 'welcome'}])
    })

    it.each(['welcome', 'welcomeback', 'reset'] as const)(
      'does not start an outage when the connection opens with %s in time',
      async (type) => {
        const {current, events} = subscribe()
        await vi.advanceTimersByTimeAsync(9_999)
        current().next({type})
        await vi.advanceTimersByTimeAsync(60_000)
        expect(events).toEqual([{type}])
      },
    )

    it('honours welcomeTimeoutMs', async () => {
      const {events} = subscribe({...noJitter, welcomeTimeoutMs: 2_000})
      await vi.advanceTimersByTimeAsync(2_000)
      expect(events).toEqual([{type: 'reconnect'}])
    })

    it.each([
      ['after it welcomes', of<ListenerEvent>({type: 'welcome'})],
      ['before it welcomes', EMPTY],
    ])('completes as soon as the listener completes %s', (_, listener$) => {
      const events: unknown[] = []
      let completed = false
      listener$.pipe(reconnectListener(noJitter)).subscribe({
        next: (event) => events.push(event),
        complete: () => {
          completed = true
        },
      })
      expect(completed).toBe(true)
      expect(events).toEqual(listener$ === EMPTY ? [] : [{type: 'welcome'}])
    })

    it('times each connection separately', async () => {
      const {current, events} = subscribe()
      await vi.advanceTimersByTimeAsync(5_000)
      current().error(internalError())
      await vi.advanceTimersByTimeAsync(1_000)
      current().next({type: 'welcome'})

      // The closed connection's timeout would have ended now.
      await vi.advanceTimersByTimeAsync(60_000)
      expect(events).toEqual([{type: 'reconnect'}, {type: 'welcome'}])
    })
  })

  describe('with an error handler', () => {
    // Takes every error over, as the studio's error handler does for the errors it shows a dialog for.
    function claimingHandler() {
      return {handle: vi.fn((): Promise<never> => new Promise(() => {}))}
    }

    function denied() {
      return new ChannelError('Denied', {error: {type: 'permissionDeniedError'}})
    }

    it('hands a listener that fails irrecoverably to the handler, and stays down without reconnecting', async () => {
      const errorHandler = claimingHandler()
      const {connections, current, events, errors} = subscribe({...noJitter, errorHandler})
      current().next({type: 'welcome'})
      const error = new DisconnectError('Server disconnected client: forced by provider')
      current().error(error)

      expect(errorHandler.handle).toHaveBeenCalledWith(error)
      expect(events).toEqual([{type: 'welcome'}, {type: 'reconnect'}])
      await vi.advanceTimersByTimeAsync(60_000)
      expect(connections).toHaveLength(1)
      expect(errors).toEqual([])
    })

    it('starts the outage of a listener that fails irrecoverably before it welcomes', () => {
      const errorHandler = claimingHandler()
      const {current, events, errors} = subscribe({...noJitter, errorHandler})
      current().error(denied())

      expect(events).toEqual([{type: 'reconnect'}])
      expect(errors).toEqual([])
    })

    it('passes on an error the handler does not take over', async () => {
      const error = denied()
      const errorHandler = {
        handle: vi.fn(async (err: unknown): Promise<never> => {
          throw err
        }),
      }
      const {current, errors} = subscribe({...noJitter, errorHandler})
      current().error(error)

      await vi.advanceTimersByTimeAsync(0)
      expect(errors).toEqual([error])
    })

    it.each([
      ['an error in the query', new ChannelError('Bad query', {error: {type: 'queryParseError'}})],
      ['a rejected session', new ConnectionFailedError('Rejected', {status: 401})],
    ])('passes on %s without handing it to the handler', (_, error) => {
      const errorHandler = claimingHandler()
      const {current, events, errors} = subscribe({...noJitter, errorHandler})
      current().error(error)

      expect(errorHandler.handle).not.toHaveBeenCalled()
      expect(events).toEqual([])
      expect(errors).toEqual([error])
    })

    it('keeps reconnecting after a transient error without involving the handler', async () => {
      const errorHandler = claimingHandler()
      const {connections, current} = subscribe({...noJitter, errorHandler})
      current().error(internalError())
      await vi.advanceTimersByTimeAsync(1_000)

      expect(connections).toHaveLength(2)
      expect(errorHandler.handle).not.toHaveBeenCalled()
    })
  })

  describe('with a registered error handler', () => {
    const denied = () => new ChannelError('Denied', {error: {type: 'permissionDeniedError'}})
    const claimingHandler = () => ({
      handle: vi.fn((_err: unknown): Promise<never> => new Promise(() => {})),
    })

    it('hands a listener that fails irrecoverably to the handler registered when it fails', () => {
      const {current, events, errors} = subscribe({random: () => 1})
      current().next({type: 'welcome'})

      // Registered after the listener was set up, as the studio registers its handler in an
      // effect that runs after the effects of the components below it.
      const errorHandler = claimingHandler()
      const unregister = registerListenerErrorHandler(errorHandler)
      const error = denied()
      current().error(error)
      unregister()

      expect(errorHandler.handle).toHaveBeenCalledWith(error)
      expect(events).toEqual([{type: 'welcome'}, {type: 'reconnect'}])
      expect(errors).toEqual([])
    })

    it('hands a listener that fails irrecoverably to every registered handler', () => {
      const first = claimingHandler()
      const second = claimingHandler()
      const unregister = [first, second].map((handler) => registerListenerErrorHandler(handler))
      const {current, errors} = subscribe({random: () => 1})
      const error = denied()
      current().error(error)
      unregister.forEach((remove) => remove())

      expect(first.handle).toHaveBeenCalledWith(error)
      expect(second.handle).toHaveBeenCalledWith(error)
      expect(errors).toEqual([])
    })

    it('passes the error on without a registered handler', () => {
      const {current, errors} = subscribe({random: () => 1})
      const error = denied()
      current().error(error)

      expect(errors).toEqual([error])
    })

    it('prefers the error handler it was given', () => {
      const registered = claimingHandler()
      const unregister = registerListenerErrorHandler(registered)
      const given = claimingHandler()
      const {current} = subscribe({random: () => 1, errorHandler: given})
      current().error(denied())
      unregister()

      expect(given.handle).toHaveBeenCalled()
      expect(registered.handle).not.toHaveBeenCalled()
    })
  })

  it('keeps the backoff of each subscription separate', async () => {
    const listener = createListener()
    const recovered$ = listener.listener$.pipe(reconnectListener(noJitter))
    recovered$.subscribe()
    listener.current().error(internalError())
    await vi.advanceTimersByTimeAsync(1_000)
    listener.current().error(internalError())

    // A new subscriber starts at the first delay, not the first subscriber's third.
    recovered$.subscribe()
    listener.current().error(internalError())
    await vi.advanceTimersByTimeAsync(1_000)
    expect(listener.connections).toHaveLength(4)
  })

  describe('401 session errors with a client', () => {
    function createTestClient() {
      return createClient({
        projectId: 'abc',
        dataset: 'production',
        apiVersion: '2024-08-27',
        useCdn: false,
      })
    }

    it('reauthorizes via /users/me and parks when the request handler claims an expired session', () => {
      const client = createTestClient()
      const request = vi.spyOn(client.observable, 'request').mockReturnValue(NEVER)

      const {current, events, errors, connections} = subscribe({...noJitter, client})
      current().next({type: 'welcome'})
      current().error(new ConnectionFailedError('Unauthorized', {status: 401}))

      expect(request).toHaveBeenCalledWith({url: '/users/me', tag: 'listener.reauthorize'})
      expect(events).toEqual([{type: 'welcome'}, {type: 'reconnect'}])
      expect(errors).toEqual([])
      expect(connections).toHaveLength(1)
    })

    it('reconnects after /users/me succeeds and stops if the listener keeps rejecting with 401', () => {
      const client = createTestClient()
      const request = vi.spyOn(client.observable, 'request').mockReturnValue(of({id: 'user-1'}))

      let completed = false
      const listener = createListener()
      const events: ListenerEvent[] = []
      const errors: unknown[] = []
      listener.listener$.pipe(reconnectListener({...noJitter, client})).subscribe({
        next: (event) => events.push(event),
        error: (err) => errors.push(err),
        complete: () => {
          completed = true
        },
      })

      listener.current().error(new ConnectionFailedError('Unauthorized', {status: 401}))
      expect(request).toHaveBeenCalledTimes(1)
      expect(listener.connections).toHaveLength(2)

      listener.current().error(new ConnectionFailedError('Unauthorized', {status: 401}))
      expect(request).toHaveBeenCalledTimes(2)
      expect(listener.connections).toHaveLength(3)

      // Third 401 without an open connection exceeds the credential check limit and terminates
      listener.current().error(new ConnectionFailedError('Unauthorized', {status: 401}))
      expect(request).toHaveBeenCalledTimes(2)
      expect(completed).toBe(true)
      expect(errors).toEqual([])
      expect(events).toEqual([{type: 'reconnect'}])
    })

    it('completes without error when /users/me itself rejects with 401', () => {
      const client = createTestClient()
      const unauthorized = new ClientError({
        statusCode: 401,
        headers: {},
        body: {error: 'Unauthorized', errorCode: 'SIO-401-AEX'},
        url: 'https://abc.api.sanity.io/v2024-08-27/users/me',
        method: 'GET',
      } as never)
      vi.spyOn(client.observable, 'request').mockReturnValue(throwError(() => unauthorized))

      let completed = false
      const listener = createListener()
      const errors: unknown[] = []
      listener.listener$.pipe(reconnectListener({...noJitter, client})).subscribe({
        error: (err) => errors.push(err),
        complete: () => {
          completed = true
        },
      })

      listener.current().error(new ConnectionFailedError('Unauthorized', {status: 401}))
      expect(completed).toBe(true)
      expect(errors).toEqual([])
    })
  })
})

describe('reconnectDelay', () => {
  it('doubles the ceiling for every attempt, up to the maximum', () => {
    const delays = [0, 1, 2, 3, 4, 5, 6].map((attempt) => reconnectDelay(attempt, noJitter))
    expect(delays).toEqual([1_000, 2_000, 4_000, 8_000, 16_000, 30_000, 30_000])
  })

  it('picks a delay in the upper half of the ceiling', () => {
    expect(reconnectDelay(2, {random: () => 0})).toBe(2_000)
    expect(reconnectDelay(2, {random: () => 0.5})).toBe(3_000)
    expect(reconnectDelay(2, {random: () => 1})).toBe(4_000)
  })
})
