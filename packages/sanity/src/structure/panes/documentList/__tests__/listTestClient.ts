import {type ListenEvent, type MutationEvent, type QueryParams, SanityClient} from '@sanity/client'
import {type SanityDocumentLike} from '@sanity/types'
import {firstValueFrom, Observable, of, Subject} from 'rxjs'
import {vi} from 'vitest'

export interface ListRequest {
  apiVersion: string
  query: string
  params: QueryParams
  perspective: string[] | undefined
}

interface HttpRequestOptions {
  url: string
  query?: {perspective?: string}
  body?: unknown
}

type ListenerEvent = ListenEvent<Record<string, unknown>>
type Respond = (request: ListRequest) => Observable<SanityDocumentLike[] | string[]>

export const welcome: ListenerEvent = {type: 'welcome', listenerName: 'test'}
export const reconnect: ListenerEvent = {type: 'reconnect'}

export function mutation(
  visibility: MutationEvent['visibility'] = 'query',
): MutationEvent<Record<string, unknown>> {
  return {
    type: 'mutation',
    documentId: 'dune',
    eventId: 'event',
    identity: 'editor',
    mutations: [],
    timestamp: '2026-01-01T00:00:00Z',
    transactionId: 'transaction',
    transition: 'update',
    visibility,
    transactionCurrentEvent: 1,
    transactionTotalEvents: 1,
  }
}

export function isTypeLookup(request: ListRequest): boolean {
  return request.query.startsWith('array::unique(')
}

export function isSearch(request: ListRequest): boolean {
  return '__limit' in request.params
}

export function answerSearch(documents: SanityDocumentLike[]): Respond {
  return (request) => of(documents.slice(0, Number(request.params.__limit)))
}

export function book(id: string): SanityDocumentLike {
  return {_id: id, _type: 'book'}
}

export function books(count: number): SanityDocumentLike[] {
  return Array.from({length: count}, (_value, index) => book(`book-${index}`))
}

function toListRequest(options: HttpRequestOptions): ListRequest {
  const url = new URL(options.url)
  const posted = typeof options.body === 'string' ? JSON.parse(options.body) : undefined
  const urlParams = Object.fromEntries(
    [...url.searchParams]
      .filter(([key]) => key.startsWith('$'))
      .map(([key, value]) => [key.slice(1), JSON.parse(value)]),
  )
  return {
    apiVersion: url.pathname.split('/')[1].replace(/^v/, ''),
    query: posted?.query ?? url.searchParams.get('query') ?? '',
    params: posted?.params ?? urlParams,
    perspective: options.query?.perspective?.split(','),
  }
}

/**
 * A real client whose HTTP requests are recorded and answered by `respond`, and whose listeners
 * are connections the test drives.
 */
export function createListTestClient(
  options: {apiVersion?: string; respond?: Respond; welcomeOnConnect?: boolean} = {},
) {
  const {apiVersion = '2025-02-19', welcomeOnConnect = true} = options
  const requests: ListRequest[] = []
  const listenApiVersions: string[] = []
  const connections: Subject<ListenerEvent>[] = []
  let respond: Respond = options.respond ?? (() => of([]))

  const client = new SanityClient(
    async (httpOptions: HttpRequestOptions) => {
      const request = toListRequest(httpOptions)
      requests.push(request)
      return {result: await firstValueFrom(respond(request))}
    },
    {projectId: 'test', dataset: 'test', apiVersion, useCdn: false},
  )

  vi.spyOn(client, 'listen').mockImplementation(
    () =>
      new Observable<ListenerEvent>((subscriber) => {
        const connection = new Subject<ListenerEvent>()
        connections.push(connection)
        listenApiVersions.push(client.config().apiVersion)
        const subscription = connection.subscribe(subscriber)
        if (welcomeOnConnect) {
          subscriber.next(welcome)
        }
        return () => subscription.unsubscribe()
      }),
  )

  return {
    client,
    listenApiVersions,
    searches: () => requests.filter(isSearch),
    typeLookups: () => requests.filter(isTypeLookup),
    latestConnection: () => connections.at(-1),
    setRespond: (next: Respond) => {
      respond = next
    },
  }
}
