import {createClient, ObservableSanityClient, type SanityClient} from '@sanity/client'
import {type SanityDocumentLike} from '@sanity/types'
import {Observable, of, Subject} from 'rxjs'
import {onTestFinished, vi} from 'vitest'

export interface ListRequest {
  apiVersion: string
  query: string
  params: Record<string, unknown>
  options: {perspective?: unknown; variant?: unknown}
}

export type ListenerEvent =
  | {type: 'welcome'}
  | {type: 'reconnect'}
  | {type: 'mutation'; documentId: string; visibility: 'query' | 'transaction'}

type Respond = (request: ListRequest) => Observable<unknown>

export function isTypeLookup(request: ListRequest): boolean {
  return request.query.startsWith('array::unique(')
}

export function isSearch(request: ListRequest): boolean {
  return '__limit' in request.params
}

/** Answers a list search with the given documents, up to the requested limit. */
export function answerSearch(documents: SanityDocumentLike[]): Respond {
  return (request) => of(documents.slice(0, Number(request.params.__limit)))
}

export function book(id: string): SanityDocumentLike {
  return {_id: id, _type: 'book'}
}

export function books(count: number, prefix = 'book'): SanityDocumentLike[] {
  return Array.from({length: count}, (_value, index) => book(`${prefix}-${index}`))
}

/**
 * A real client whose network boundary is replaced: every query, including those sent through a
 * client derived with `withConfig`, is recorded with the API version it ran on and answered by
 * `respond`; every listener is a connection the test drives. Each connection sends `welcome` as
 * it opens unless `welcomeOnConnect` is false.
 */
export function createListTestClient(
  options: {apiVersion?: string; respond?: Respond; welcomeOnConnect?: boolean} = {},
) {
  const {apiVersion = '2025-02-19', welcomeOnConnect = true} = options
  const client = createClient({projectId: 'test', dataset: 'test', apiVersion, useCdn: false})
  const requests: ListRequest[] = []
  const listenApiVersions: string[] = []
  const connections: Subject<ListenerEvent>[] = []
  let respond: Respond = options.respond ?? (() => of([]))

  const fetchSpy = vi
    .spyOn(ObservableSanityClient.prototype, 'fetch')
    .mockImplementation(function fetch(
      this: ObservableSanityClient,
      query: string,
      params?: Record<string, unknown>,
      fetchOptions?: ListRequest['options'],
    ) {
      const request: ListRequest = {
        apiVersion: this.config().apiVersion,
        query,
        params: params ?? {},
        options: fetchOptions ?? {},
      }
      requests.push(request)
      return respond(request)
    } as never)
  onTestFinished(() => fetchSpy.mockRestore())

  vi.spyOn(client, 'listen').mockImplementation(
    () =>
      new Observable<ListenerEvent>((subscriber) => {
        const connection = new Subject<ListenerEvent>()
        connections.push(connection)
        listenApiVersions.push(client.config().apiVersion)
        const subscription = connection.subscribe(subscriber)
        if (welcomeOnConnect) {
          subscriber.next({type: 'welcome'})
        }
        return () => subscription.unsubscribe()
      }) as never,
  )

  return {
    client: client as SanityClient,
    requests,
    listenApiVersions,
    connections,
    searches: () => requests.filter(isSearch),
    latestConnection: () => connections.at(-1),
    setRespond: (next: Respond) => {
      respond = next
    },
  }
}
