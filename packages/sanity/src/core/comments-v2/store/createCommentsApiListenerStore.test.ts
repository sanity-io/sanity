import {
  ChannelError,
  type CollaborationCommentDocument,
  ConnectionFailedError,
  createClient,
  type ListenEvent,
  MessageError,
  type WelcomeEvent,
} from '@sanity/client'
import {defer, Observable, Subject} from 'rxjs'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

import {stubDocumentVisibility} from '../../../../test/testUtils/documentVisibility'
import {LISTENER_RESET_DELAY} from '../../preview/constants'
import {LISTENER_PAUSE_GRACE_PERIOD, listenerGate} from '../../store/listenerGate/listenerGate'
import {
  type CommentsApiListenerEvent,
  createCommentsApiListenerStore,
  getCommentsResourcePrefix,
  isOrganizationStoreMissingError,
} from './createCommentsApiListenerStore'

const WELCOME: WelcomeEvent = {type: 'welcome', listenerName: 'test'}

describe('isOrganizationStoreMissingError', () => {
  const MISSING_STORE_DATA = {
    statusCode: 404,
    message: 'Dataset for id "org:example" not found',
    error: 'Dataset not found',
  }

  function channelError(data: unknown) {
    return new ChannelError('Dataset for id "org:example" not found', data)
  }

  it('matches the channel error of an organization without a comments store', () => {
    expect(isOrganizationStoreMissingError(channelError(MISSING_STORE_DATA))).toBe(true)
  })

  it('matches a channel error from a copy of the client, by its name and payload', () => {
    const fromAnotherCopy = Object.assign(new Error('Dataset for id "org:example" not found'), {
      name: 'ChannelError',
      data: MISSING_STORE_DATA,
    })

    expect(isOrganizationStoreMissingError(fromAnotherCopy)).toBe(true)
  })

  it('does not match the 404 of a missing dataset, which uses a dataset routing key', () => {
    const missingDataset = {
      ...MISSING_STORE_DATA,
      message: 'Dataset for id "dataset:example" not found',
    }

    expect(isOrganizationStoreMissingError(channelError(missingDataset))).toBe(false)
  })

  it('does not match a channel error with another status', () => {
    const otherStatus = {...MISSING_STORE_DATA, statusCode: 400}

    expect(isOrganizationStoreMissingError(channelError(otherStatus))).toBe(false)
  })

  it('does not match a channel error without a payload or message', () => {
    expect(isOrganizationStoreMissingError(channelError(undefined))).toBe(false)
    expect(isOrganizationStoreMissingError(channelError(null))).toBe(false)
    expect(isOrganizationStoreMissingError(channelError('Dataset not found'))).toBe(false)
    expect(isOrganizationStoreMissingError(channelError({statusCode: 404}))).toBe(false)
  })

  it('does not match other kinds of listener errors with the same payload', () => {
    expect(isOrganizationStoreMissingError(new MessageError('', MISSING_STORE_DATA))).toBe(false)
    expect(
      isOrganizationStoreMissingError(new ConnectionFailedError('EventSource connection failed')),
    ).toBe(false)
  })

  it('does not match a plain error, or a value that is not an error', () => {
    expect(isOrganizationStoreMissingError(new Error('Dataset not found'))).toBe(false)
    expect(isOrganizationStoreMissingError(undefined)).toBe(false)
    expect(isOrganizationStoreMissingError(null)).toBe(false)
    expect(isOrganizationStoreMissingError('Dataset not found')).toBe(false)
  })
})

/** The rejection the router sends for an organization without a comments store */
function missingStore() {
  const data = {
    statusCode: 404,
    message: 'Dataset for id "org:example" not found',
    error: 'Dataset not found',
  }
  return new ChannelError(data.message, data)
}

/**
 * A client whose every listen opens a new connection, recorded in `connections`. A connection
 * that errors is replaced by the next listen, as the real listener is.
 */
function setupConnections() {
  const client = createClient({
    projectId: 'abc',
    dataset: 'production',
    apiVersion: 'vX',
    useCdn: false,
    collaboration: {organizationId: 'example'},
  })
  const connections: Subject<ListenEvent<CollaborationCommentDocument>>[] = []
  vi.spyOn(client.collaboration.comments, 'listen').mockImplementation(() =>
    defer(() => {
      const connection = new Subject<ListenEvent<CollaborationCommentDocument>>()
      connections.push(connection)
      return connection
    }),
  )

  return {client, connections}
}

describe('createCommentsApiListenerStore while the organization has no comments store', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('tells the subscribers there is nothing to follow, without an error', () => {
    const {client, connections} = setupConnections()
    const store = createCommentsApiListenerStore({client})
    const events: string[] = []
    const onError = vi.fn()
    const subscription = store.events.subscribe({
      next: (event) => events.push(event.type),
      error: onError,
    })

    connections[0].error(missingStore())

    expect(events).toEqual(['empty'])
    expect(onError).not.toHaveBeenCalled()
    subscription.unsubscribe()
  })

  it('backs off to 60 seconds and starts again from 30 seconds after a welcome', () => {
    const {client, connections} = setupConnections()
    const store = createCommentsApiListenerStore({client})
    const events: string[] = []
    const subscription = store.events.subscribe((event) => events.push(event.type))

    connections[0].error(missingStore())
    vi.advanceTimersByTime(29_999)
    expect(connections).toHaveLength(1)
    vi.advanceTimersByTime(1)
    expect(connections).toHaveLength(2)

    connections[1].error(missingStore())
    vi.advanceTimersByTime(59_999)
    expect(connections).toHaveLength(2)
    vi.advanceTimersByTime(1)
    expect(connections).toHaveLength(3)

    // The store exists now: the welcome resets the backoff
    connections[2].next(WELCOME)
    expect(events).toEqual(['empty', 'empty', 'welcome'])

    connections[2].error(missingStore())
    vi.advanceTimersByTime(29_999)
    expect(connections).toHaveLength(3)
    vi.advanceTimersByTime(1)
    expect(connections).toHaveLength(4)
    subscription.unsubscribe()
  })

  it('listens again immediately when asked, and does nothing while already connected', () => {
    const {client, connections} = setupConnections()
    const store = createCommentsApiListenerStore({client})
    const subscription = store.events.subscribe()

    connections[0].error(missingStore())
    expect(connections).toHaveLength(1)

    store.retry()
    expect(connections).toHaveLength(2)

    // The woken attempt missed too, so the wait continues from the next delay
    connections[1].error(missingStore())
    vi.advanceTimersByTime(59_999)
    expect(connections).toHaveLength(2)
    vi.advanceTimersByTime(1)
    expect(connections).toHaveLength(3)

    connections[2].next(WELCOME)
    store.retry()
    vi.advanceTimersByTime(60_000)
    expect(connections).toHaveLength(3)
    subscription.unsubscribe()
  })

  it('passes any other channel error on to the subscribers, and does not listen again', () => {
    const {client, connections} = setupConnections()
    const store = createCommentsApiListenerStore({client})
    const onError = vi.fn()
    const subscription = store.events.subscribe({error: onError})
    const forbidden = new ChannelError('Forbidden', {statusCode: 403, error: 'Forbidden'})

    connections[0].error(forbidden)
    expect(onError).toHaveBeenCalledWith(forbidden)

    vi.advanceTimersByTime(LISTENER_RESET_DELAY * 10)
    expect(connections).toHaveLength(1)
    subscription.unsubscribe()
  })

  it('tells a subscriber that arrives while the store is missing right away, on one connection', () => {
    const {client, connections} = setupConnections()
    const store = createCommentsApiListenerStore({client})
    const first = store.events.subscribe()
    connections[0].error(missingStore())

    const late: string[] = []
    const second = store.events.subscribe((event) => late.push(event.type))

    expect(late).toEqual(['empty'])
    expect(connections).toHaveLength(1)
    first.unsubscribe()
    second.unsubscribe()
  })
})

describe('createCommentsApiListenerStore on a hidden page while the organization has no store', () => {
  let releaseListenerGate: (() => void) | undefined

  beforeEach(() => {
    vi.useFakeTimers()
    releaseListenerGate = listenerGate.enable()
  })

  afterEach(() => {
    vi.advanceTimersByTime(LISTENER_RESET_DELAY)
    releaseListenerGate?.()
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('does not listen again while hidden, and listens again as soon as the page is shown', () => {
    const documentVisibility = stubDocumentVisibility()
    const {client, connections} = setupConnections()
    const store = createCommentsApiListenerStore({client})
    const subscription = store.events.subscribe()

    connections[0].error(missingStore())
    vi.advanceTimersByTime(30_000)
    expect(connections).toHaveLength(2)

    // The second miss schedules the next listen for 60 seconds from now
    connections[1].error(missingStore())
    documentVisibility.set('hidden')
    vi.advanceTimersByTime(LISTENER_PAUSE_GRACE_PERIOD)
    vi.advanceTimersByTime(60_000)
    expect(connections).toHaveLength(2)

    documentVisibility.set('visible')
    expect(connections).toHaveLength(3)
    subscription.unsubscribe()
  })
})

/** A Comments API client on `dataset`, whose listener connections are served by `server` */
function setup(dataset: string) {
  const client = createClient({
    projectId: 'abc',
    dataset,
    apiVersion: 'vX',
    useCdn: false,
    collaboration: {organizationId: 'org'},
  })
  const server = new Subject<ListenEvent<CollaborationCommentDocument>>()
  const connections = {opened: 0, open: 0}
  const listen = vi.spyOn(client.collaboration.comments, 'listen').mockReturnValue(
    new Observable<ListenEvent<CollaborationCommentDocument>>((subscriber) => {
      connections.opened += 1
      connections.open += 1
      const subscription = server.subscribe(subscriber)
      return () => {
        connections.open -= 1
        subscription.unsubscribe()
      }
    }),
  )

  return {client, server, connections, listen}
}

describe('createCommentsApiListenerStore', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('reads the resource prefix off the reference format of the client', () => {
    expect(getCommentsResourcePrefix(setup('production').client)).toBe('dataset:abc.production:')
  })

  it("serves every subscriber from one connection on the comments of the client's resource", () => {
    const {client, server, connections, listen} = setup('production')
    const store = createCommentsApiListenerStore({client})
    const first: CommentsApiListenerEvent[] = []
    const second: CommentsApiListenerEvent[] = []

    const subscriptions = [
      store.events.subscribe((event) => first.push(event)),
      store.events.subscribe((event) => second.push(event)),
    ]

    expect(connections.opened).toBe(1)
    expect(listen).toHaveBeenCalledWith(
      '*[_type == "sanity.comment" && string::startsWith(target.document._ref, $resourcePrefix)]',
      {resourcePrefix: 'dataset:abc.production:'},
      {
        events: ['welcome', 'mutation', 'reconnect'],
        includeResult: true,
        includeAllVersions: true,
        visibility: 'query',
        tag: 'comments-store',
      },
    )

    server.next({type: 'open'})
    server.next(WELCOME)
    expect(first).toEqual([WELCOME])
    expect(second).toEqual([WELCOME])

    const late: CommentsApiListenerEvent[] = []
    subscriptions.push(store.events.subscribe((event) => late.push(event)))
    expect(late).toEqual([WELCOME])
    expect(connections.opened).toBe(1)

    subscriptions.forEach((subscription) => subscription.unsubscribe())
    vi.advanceTimersByTime(LISTENER_RESET_DELAY)
    expect(connections.open).toBe(0)
  })

  it('opens one connection per resource', () => {
    const workspace = setup('production')
    const addonDataset = setup('production-comments')

    const subscriptions = [
      createCommentsApiListenerStore({client: workspace.client}).events.subscribe(),
      createCommentsApiListenerStore({client: addonDataset.client}).events.subscribe(),
    ]

    expect(workspace.connections.opened).toBe(1)
    expect(addonDataset.connections.opened).toBe(1)
    expect(addonDataset.listen).toHaveBeenCalledWith(
      expect.any(String),
      {resourcePrefix: 'dataset:abc.production-comments:'},
      expect.any(Object),
    )

    subscriptions.forEach((subscription) => subscription.unsubscribe())
  })
})
