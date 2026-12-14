import {type SanityDocument, type Schema, type ValidationMarker} from '@sanity/types'
import type * as Validation from '@sanity/validation/_internal'
import {type ValidationScheduling} from '@sanity/validation/_internal'
import {
  BehaviorSubject,
  filter,
  firstValueFrom,
  Observable,
  of,
  Subject,
  type Subscription,
} from 'rxjs'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

import {getFallbackLocaleSource} from '../i18n/fallback'
import {
  AVAILABILITY_NOT_FOUND,
  AVAILABILITY_READABLE,
  AVAILABILITY_VERSION_DELETED,
} from '../preview/constants'
import {type DocumentAvailability} from '../preview/types'
import {createSchema} from '../schema/createSchema'
import {
  validateDocumentWithReferences,
  type ValidationStatus,
} from './validateDocumentWithReferences'

const {evaluateDocumentObservable} = vi.hoisted(() => ({
  evaluateDocumentObservable: vi.fn(),
}))

vi.mock('@sanity/validation/_internal', async (importOriginal) => ({
  ...(await importOriginal<typeof Validation>()),
  evaluateDocumentObservable,
}))

/**
 * One call to the validation engine. The observable stays open until the test
 * emits a result, so a run can be observed in flight.
 */
interface RecordedRun {
  scheduling: unknown
  revision: string
  cancelled: boolean
  finish: (markers: ValidationMarker[]) => void
}

function movie(revision: string, title: string): SanityDocument {
  return {
    _id: 'drafts.movie',
    _type: 'movie',
    _rev: revision,
    _createdAt: '2026-01-01T00:00:00.000Z',
    _updatedAt: '2026-01-01T00:00:00.000Z',
    title,
  }
}

function finishBeforeSubscribe(): void {
  throw new Error('validation run finished before it was subscribed')
}

function installRuns(): RecordedRun[] {
  const runs: RecordedRun[] = []
  evaluateDocumentObservable.mockImplementation(
    (options: {scheduling?: unknown; document: SanityDocument}) => {
      const run: RecordedRun = {
        scheduling: options.scheduling,
        revision: options.document._rev,
        cancelled: false,
        finish: finishBeforeSubscribe,
      }
      runs.push(run)
      return new Observable<{markers: ValidationMarker[]}>((subscriber) => {
        let finished = false
        run.finish = (markers) => {
          finished = true
          subscriber.next({markers})
          subscriber.complete()
        }
        return () => {
          if (!finished) run.cancelled = true
        }
      })
    },
  )
  return runs
}

async function flushScheduled() {
  // exhaustMapWithTrailing subscribes on RxJS asyncScheduler (setInterval(0)).
  await vi.advanceTimersByTimeAsync(1)
  await vi.advanceTimersByTimeAsync(1)
}

const titleRequired: ValidationMarker = {
  level: 'error',
  message: 'Title is required',
  path: ['title'],
}

describe('validateDocumentWithReferences scheduling', () => {
  const subscriptions: Subscription[] = []

  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    for (const subscription of subscriptions) subscription.unsubscribe()
    subscriptions.length = 0
    vi.useRealTimers()
  })

  function validate(
    document$: Observable<SanityDocument | null>,
    scheduling: BehaviorSubject<ValidationScheduling>,
  ) {
    const status$ = validateDocumentWithReferences(
      {
        getClient: () => {
          throw new Error('reference validation should not fetch')
        },
        observeDocumentPairAvailability: () => {
          throw new Error('reference validation should not listen')
        },
        schema: {} as Schema,
        i18n: getFallbackLocaleSource(),
      },
      document$,
      scheduling,
    )
    const first: ValidationStatus[] = []
    const second: ValidationStatus[] = []
    subscriptions.push(
      status$.subscribe((status) => first.push(status)),
      status$.subscribe((status) => second.push(status)),
    )
    return {first, second}
  }

  it('lets the run in flight follow a switch to immediate instead of starting another one', async () => {
    const runs = installRuns()
    const scheduling = new BehaviorSubject<ValidationScheduling>('idle')
    const {first, second} = validate(new BehaviorSubject(movie('rev-1', 'Original')), scheduling)
    await flushScheduled()

    expect(runs).toHaveLength(1)
    expect(runs[0].scheduling).toBe(scheduling)
    expect(first.at(-1)).toMatchObject({isValidating: true, revision: 'rev-1'})

    const emissionsBeforeSwitch = first.length
    scheduling.next('immediate')
    await flushScheduled()

    expect(runs).toHaveLength(1)
    expect(runs[0].cancelled).toBe(false)
    expect(first).toHaveLength(emissionsBeforeSwitch)

    runs[0].finish([titleRequired])
    await flushScheduled()

    expect(first.at(-1)).toMatchObject({
      isValidating: false,
      revision: 'rev-1',
      validation: [titleRequired],
    })
    expect(second.at(-1)).toEqual(first.at(-1))
  })

  it('does not validate again when the scheduling switches to immediate after a run has finished', async () => {
    const runs = installRuns()
    const scheduling = new BehaviorSubject<ValidationScheduling>('idle')
    const {first} = validate(new BehaviorSubject(movie('rev-1', 'Original')), scheduling)
    await flushScheduled()
    runs[0].finish([])
    await flushScheduled()
    const settled = first.at(-1)
    expect(settled).toMatchObject({isValidating: false, revision: 'rev-1'})

    scheduling.next('immediate')
    await flushScheduled()

    expect(runs).toHaveLength(1)
    expect(first.at(-1)).toBe(settled)
  })

  it('validates the latest document once the run in flight has finished', async () => {
    const runs = installRuns()
    const scheduling = new BehaviorSubject<ValidationScheduling>('idle')
    const document$ = new BehaviorSubject<SanityDocument | null>(movie('rev-1', 'Original'))
    const {first, second} = validate(document$, scheduling)
    await flushScheduled()

    document$.next(movie('rev-2', 'Latest'))
    scheduling.next('immediate')
    await flushScheduled()
    expect(runs.map(({revision}) => revision)).toEqual(['rev-1'])

    runs[0].finish([])
    await flushScheduled()

    expect(runs.map(({revision}) => revision)).toEqual(['rev-1', 'rev-2'])
    expect(runs[1].scheduling).toBe(scheduling)
    expect(first.at(-1)).toMatchObject({isValidating: true, revision: 'rev-2'})

    runs[1].finish([titleRequired])
    await flushScheduled()

    expect(first.at(-1)).toMatchObject({
      isValidating: false,
      revision: 'rev-2',
      validation: [titleRequired],
    })
    expect(second.at(-1)).toEqual(first.at(-1))
  })
})

describe('validateDocumentWithReferences reference existence', () => {
  it('validates references without adding target type requests in Studio', async () => {
    const actual = await vi.importActual<typeof Validation>('@sanity/validation/_internal')
    evaluateDocumentObservable.mockImplementation(actual.evaluateDocumentObservable)
    const schema = createSchema({
      name: 'test',
      types: [
        {name: 'actor', type: 'document', fields: [{name: 'name', type: 'string'}]},
        {
          name: 'movie',
          type: 'document',
          fields: [
            {name: 'title', type: 'string'},
            {name: 'actor', type: 'reference', to: [{type: 'actor'}]},
          ],
        },
      ],
    })
    const result = await firstValueFrom(
      validateDocumentWithReferences(
        {
          getClient: () => {
            throw new Error('Studio should reuse reference availability')
          },
          observeDocumentPairAvailability: () =>
            of({published: AVAILABILITY_READABLE, draft: AVAILABILITY_NOT_FOUND}),
          schema,
          i18n: getFallbackLocaleSource(),
        },
        of({...movie('rev', 'Title'), actor: {_type: 'reference', _ref: 'actor'}}),
        new BehaviorSubject<ValidationScheduling>('immediate'),
      ).pipe(filter(({isValidating}) => !isValidating)),
    )
    expect(result.validation).toEqual([])
  })

  type GetDocumentExists = (options: {id: string}) => Promise<boolean>

  async function referenceExists(
    documentId: string,
    availability: {published: DocumentAvailability; version: DocumentAvailability},
    _system?: SanityDocument['_system'],
  ) {
    const calls: GetDocumentExists[] = []
    evaluateDocumentObservable.mockImplementation(
      (options: {getDocumentExists: GetDocumentExists}) => {
        calls.push(options.getDocumentExists)
        return of({markers: []})
      },
    )
    const subscription = validateDocumentWithReferences(
      {
        getClient: () => {
          throw new Error('reference validation should not fetch')
        },
        observeDocumentPairAvailability: (_id, options) =>
          of({
            published: availability.published,
            draft: AVAILABILITY_NOT_FOUND,
            version: options?.version ? availability.version : undefined,
          }),
        schema: {} as Schema,
        i18n: getFallbackLocaleSource(),
      },
      of({
        ...movie('rev-1', 'Title'),
        _id: documentId,
        _system,
        actor: {_type: 'reference', _ref: 'actor'},
      }),
    ).subscribe()
    try {
      await vi.waitFor(() => expect(calls.length).toBeGreaterThan(0))
      return await calls[0]({id: 'actor'})
    } finally {
      subscription.unsubscribe()
    }
  }

  it('accepts references to unpublished documents in the same release', async () => {
    await expect(
      referenceExists('versions.release.movie', {
        published: AVAILABILITY_NOT_FOUND,
        version: AVAILABILITY_READABLE,
      }),
    ).resolves.toBe(true)
  })

  it.each([
    {variants: [{_ref: '_.variants.variant-a', _key: 'variant-a'}]},
    {variant: {_ref: '_.variants.variant-a'}},
  ])('requires published references for variants with metadata %j', async (_system) => {
    await expect(
      referenceExists(
        'versions.scopeA.movie',
        {published: AVAILABILITY_NOT_FOUND, version: AVAILABILITY_READABLE},
        _system,
      ),
    ).resolves.toBe(false)
  })

  it('rejects references to documents the release unpublishes', async () => {
    await expect(
      referenceExists('versions.release.movie', {
        published: AVAILABILITY_READABLE,
        version: AVAILABILITY_VERSION_DELETED,
      }),
    ).resolves.toBe(false)
  })

  it('accepts published references from release documents', async () => {
    await expect(
      referenceExists('versions.release.movie', {
        published: AVAILABILITY_READABLE,
        version: AVAILABILITY_NOT_FOUND,
      }),
    ).resolves.toBe(true)
  })

  it('requires drafts to reference published documents', async () => {
    await expect(
      referenceExists('drafts.movie', {
        published: AVAILABILITY_NOT_FOUND,
        version: AVAILABILITY_READABLE,
      }),
    ).resolves.toBe(false)
  })

  it('does not resubscribe to unchanged references when other fields change, and diffs added/removed references', async () => {
    const runs = installRuns()
    const subscribed = new Map<string, number>()
    const unsubscribed = new Map<string, number>()

    const observeDocumentPairAvailability = vi.fn((id: string) => {
      subscribed.set(id, (subscribed.get(id) ?? 0) + 1)
      return new Observable<{published: DocumentAvailability; draft: DocumentAvailability}>(
        (subscriber) => {
          subscriber.next({published: AVAILABILITY_READABLE, draft: AVAILABILITY_NOT_FOUND})
          return () => {
            unsubscribed.set(id, (unsubscribed.get(id) ?? 0) + 1)
          }
        },
      )
    })

    const document$ = new BehaviorSubject<SanityDocument>({
      ...movie('rev-1', 'Title 1'),
      actors: [
        {_key: 'a', _type: 'reference', _ref: 'actor-1'},
        {_key: 'b', _type: 'reference', _ref: 'actor-2'},
      ],
    })

    const subscription = validateDocumentWithReferences(
      {
        getClient: () => {
          throw new Error('reference validation should not fetch')
        },
        observeDocumentPairAvailability,
        schema: {} as Schema,
        i18n: getFallbackLocaleSource(),
      },
      document$,
    ).subscribe()

    try {
      expect(subscribed.get('actor-1')).toBe(1)
      expect(subscribed.get('actor-2')).toBe(1)

      // Editing a non-reference field must not resubscribe to existing references
      document$.next({
        ...movie('rev-2', 'Title 2'),
        actors: [
          {_key: 'a', _type: 'reference', _ref: 'actor-1'},
          {_key: 'b', _type: 'reference', _ref: 'actor-2'},
        ],
      })

      expect(subscribed.get('actor-1')).toBe(1)
      expect(subscribed.get('actor-2')).toBe(1)
      expect(unsubscribed.size).toBe(0)

      // Removing actor-2 and adding actor-3 unsubscribes actor-2 and subscribes only actor-3
      document$.next({
        ...movie('rev-3', 'Title 3'),
        actors: [
          {_key: 'a', _type: 'reference', _ref: 'actor-1'},
          {_key: 'c', _type: 'reference', _ref: 'actor-3'},
        ],
      })

      expect(subscribed.get('actor-1')).toBe(1)
      expect(subscribed.get('actor-2')).toBe(1)
      expect(subscribed.get('actor-3')).toBe(1)
      expect(unsubscribed.get('actor-2')).toBe(1)
      expect(unsubscribed.get('actor-1')).toBeUndefined()
      expect(runs.length).toBeGreaterThanOrEqual(0)
    } finally {
      subscription.unsubscribe()
    }

    expect(unsubscribed.get('actor-1')).toBe(1)
    expect(unsubscribed.get('actor-3')).toBe(1)
  })

  it('revalidates when a referenced document availability changes after initial load', async () => {
    vi.useFakeTimers()
    try {
      const runs = installRuns()
      const availability$ = new BehaviorSubject<{
        published: DocumentAvailability
        draft: DocumentAvailability
      }>({
        published: AVAILABILITY_NOT_FOUND,
        draft: AVAILABILITY_NOT_FOUND,
      })

      const subscription = validateDocumentWithReferences(
        {
          getClient: () => {
            throw new Error('reference validation should not fetch')
          },
          observeDocumentPairAvailability: () => availability$,
          schema: {} as Schema,
          i18n: getFallbackLocaleSource(),
        },
        of({
          ...movie('rev-1', 'Title'),
          actor: {_type: 'reference', _ref: 'actor-1'},
        }),
      ).subscribe()

      try {
        await flushScheduled()
        expect(runs).toHaveLength(1)
        runs[0].finish([])
        await flushScheduled()

        // Same availability value does not trigger revalidation
        availability$.next({published: AVAILABILITY_NOT_FOUND, draft: AVAILABILITY_NOT_FOUND})
        await flushScheduled()
        expect(runs).toHaveLength(1)

        // Publishing the referenced document triggers revalidation
        availability$.next({published: AVAILABILITY_READABLE, draft: AVAILABILITY_NOT_FOUND})
        await flushScheduled()
        expect(runs).toHaveLength(2)
      } finally {
        subscription.unsubscribe()
      }
    } finally {
      vi.useRealTimers()
    }
  })

  it('rejects pending lookups and errors validation when availability fails', async () => {
    const calls: GetDocumentExists[] = []
    evaluateDocumentObservable.mockImplementation(
      (options: {getDocumentExists: GetDocumentExists}) => {
        calls.push(options.getDocumentExists)
        return of({markers: []})
      },
    )

    let emitError: (err: Error) => void = () => {}
    const observeDocumentPairAvailability = vi.fn(
      () =>
        new Observable<never>((subscriber) => {
          emitError = (err) => subscriber.error(err)
        }),
    )

    const errors: unknown[] = []
    const subscription = validateDocumentWithReferences(
      {
        getClient: () => {
          throw new Error('reference validation should not fetch')
        },
        observeDocumentPairAvailability,
        schema: {} as Schema,
        i18n: getFallbackLocaleSource(),
      },
      of({
        ...movie('rev-1', 'Title 1'),
        actor: {_type: 'reference', _ref: 'actor-1'},
      }),
    ).subscribe({error: (err) => errors.push(err)})

    try {
      await vi.waitFor(() => expect(calls.length).toBeGreaterThan(0))
      const pendingLookup = calls[0]({id: 'actor-1'})
      emitError(new Error('availability failed'))
      await expect(pendingLookup).rejects.toThrow('availability failed')
      expect(errors).toHaveLength(1)
      expect(observeDocumentPairAvailability).toHaveBeenCalledTimes(1)
    } finally {
      subscription.unsubscribe()
    }
  })

  it('settles late lookups for removed references without opening a new availability request', async () => {
    const calls: GetDocumentExists[] = []
    evaluateDocumentObservable.mockImplementation(
      (options: {getDocumentExists: GetDocumentExists}) => {
        calls.push(options.getDocumentExists)
        return of({markers: []})
      },
    )

    const observeDocumentPairAvailability = vi.fn(() => new Observable<never>())
    const document$ = new BehaviorSubject<SanityDocument>({
      ...movie('rev-1', 'Title 1'),
      actor: {_type: 'reference', _ref: 'actor-1'},
    })

    const subscription = validateDocumentWithReferences(
      {
        getClient: () => {
          throw new Error('reference validation should not fetch')
        },
        observeDocumentPairAvailability,
        schema: {} as Schema,
        i18n: getFallbackLocaleSource(),
      },
      document$,
    ).subscribe()

    try {
      await vi.waitFor(() => expect(calls.length).toBeGreaterThan(0))
      expect(observeDocumentPairAvailability).toHaveBeenCalledTimes(1)

      document$.next({...movie('rev-2', 'Title 2')})
      await expect(calls[0]({id: 'actor-1'})).resolves.toBe(true)
      expect(observeDocumentPairAvailability).toHaveBeenCalledTimes(1)
    } finally {
      subscription.unsubscribe()
    }
  })

  it('settles pending lookups as existing when a removed reference stream errors', async () => {
    const calls: GetDocumentExists[] = []
    evaluateDocumentObservable.mockImplementation(
      (options: {getDocumentExists: GetDocumentExists}) => {
        calls.push(options.getDocumentExists)
        return of({markers: []})
      },
    )

    const stream = new Subject<{published: DocumentAvailability; draft: DocumentAvailability}>()
    const document$ = new BehaviorSubject<SanityDocument>({
      ...movie('rev-1', 'Title 1'),
      actor: {_type: 'reference', _ref: 'actor-1'},
    })

    const subscription = validateDocumentWithReferences(
      {
        getClient: () => {
          throw new Error('reference validation should not fetch')
        },
        observeDocumentPairAvailability: () => stream,
        schema: {} as Schema,
        i18n: getFallbackLocaleSource(),
      },
      document$,
    ).subscribe()

    try {
      await vi.waitFor(() => expect(calls.length).toBeGreaterThan(0))
      const pendingLookup = calls[0]({id: 'actor-1'})

      document$.next({...movie('rev-2', 'Title 2')})
      stream.error(new Error('removed ref failed'))
      await expect(pendingLookup).resolves.toBe(true)
    } finally {
      subscription.unsubscribe()
    }
  })

  it('reads the version entry for pending lookups when a release document references a version id', async () => {
    const calls: GetDocumentExists[] = []
    evaluateDocumentObservable.mockImplementation(
      (options: {getDocumentExists: GetDocumentExists}) => {
        calls.push(options.getDocumentExists)
        return of({markers: []})
      },
    )

    const stream = new Subject<{
      published: DocumentAvailability
      draft: DocumentAvailability
      version: DocumentAvailability
    }>()

    const subscription = validateDocumentWithReferences(
      {
        getClient: () => {
          throw new Error('reference validation should not fetch')
        },
        observeDocumentPairAvailability: () => stream,
        schema: {} as Schema,
        i18n: getFallbackLocaleSource(),
      },
      of({
        ...movie('rev-1', 'Title 1'),
        _id: 'versions.release.movie',
        actor: {_type: 'reference', _ref: 'versions.release.actor-1'},
      }),
    ).subscribe()

    try {
      await vi.waitFor(() => expect(calls.length).toBeGreaterThan(0))
      const pendingLookup = calls[0]({id: 'versions.release.actor-1'})

      stream.next({
        published: AVAILABILITY_NOT_FOUND,
        draft: AVAILABILITY_NOT_FOUND,
        version: AVAILABILITY_READABLE,
      })
      await expect(pendingLookup).resolves.toBe(true)
    } finally {
      subscription.unsubscribe()
    }
  })

  it('ignores late emissions from a reference stream that was removed while a lookup was pending', async () => {
    const calls: GetDocumentExists[] = []
    evaluateDocumentObservable.mockImplementation(
      (options: {getDocumentExists: GetDocumentExists}) => {
        calls.push(options.getDocumentExists)
        return of({markers: []})
      },
    )

    const streams: Subject<{published: DocumentAvailability; draft: DocumentAvailability}>[] = []
    const observeDocumentPairAvailability = vi.fn(() => {
      const stream = new Subject<{published: DocumentAvailability; draft: DocumentAvailability}>()
      streams.push(stream)
      return stream
    })

    const document$ = new BehaviorSubject<SanityDocument>({
      ...movie('rev-1', 'Title 1'),
      actor: {_type: 'reference', _ref: 'actor-1'},
    })

    const subscription = validateDocumentWithReferences(
      {
        getClient: () => {
          throw new Error('reference validation should not fetch')
        },
        observeDocumentPairAvailability,
        schema: {} as Schema,
        i18n: getFallbackLocaleSource(),
      },
      document$,
    ).subscribe()

    try {
      await vi.waitFor(() => expect(calls.length).toBeGreaterThan(0))
      const pendingLookup = calls[0]({id: 'actor-1'})

      document$.next({...movie('rev-2', 'Title 2')})
      document$.next({...movie('rev-3', 'Title 3'), actor: {_type: 'reference', _ref: 'actor-1'}})
      expect(streams).toHaveLength(2)

      streams[1].next({published: AVAILABILITY_NOT_FOUND, draft: AVAILABILITY_NOT_FOUND})
      streams[0].next({published: AVAILABILITY_READABLE, draft: AVAILABILITY_NOT_FOUND})

      await expect(calls[calls.length - 1]({id: 'actor-1'})).resolves.toBe(false)
      await expect(pendingLookup).resolves.toBe(true)
    } finally {
      subscription.unsubscribe()
    }
  })

  it('re-subscribes per release and resolves draft _ref IDs cleanly', async () => {
    const calls: GetDocumentExists[] = []
    evaluateDocumentObservable.mockImplementation(
      (options: {getDocumentExists: GetDocumentExists}) => {
        calls.push(options.getDocumentExists)
        return of({markers: []})
      },
    )

    const observeDocumentPairAvailability = vi.fn((_id: string, options?: {version?: string}) =>
      of({
        published: AVAILABILITY_NOT_FOUND,
        draft: AVAILABILITY_NOT_FOUND,
        version: options?.version === 'releaseB' ? AVAILABILITY_READABLE : AVAILABILITY_NOT_FOUND,
      }),
    )

    const document$ = new BehaviorSubject<SanityDocument>({
      ...movie('rev-1', 'Title 1'),
      _id: 'versions.releaseA.movie',
      actor: {_type: 'reference', _ref: 'drafts.actor-1'},
    })

    const subscription = validateDocumentWithReferences(
      {
        getClient: () => {
          throw new Error('reference validation should not fetch')
        },
        observeDocumentPairAvailability,
        schema: {} as Schema,
        i18n: getFallbackLocaleSource(),
      },
      document$,
    ).subscribe()

    try {
      await vi.waitFor(() => expect(calls.length).toBeGreaterThan(0))
      await expect(calls[0]({id: 'drafts.actor-1'})).resolves.toBe(false)

      document$.next({
        ...movie('rev-2', 'Title 2'),
        _id: 'versions.releaseB.movie',
        actor: {_type: 'reference', _ref: 'drafts.actor-1'},
      })
      await vi.waitFor(() => expect(calls.length).toBeGreaterThan(1))
      await expect(calls[1]({id: 'drafts.actor-1'})).resolves.toBe(true)
    } finally {
      subscription.unsubscribe()
    }
  })

  it('keeps shared release cache entries when one of two references to the same document is removed', async () => {
    vi.useFakeTimers()
    try {
      const runs = installRuns()
      const streams = new Map<
        string,
        Subject<{
          published: DocumentAvailability
          draft: DocumentAvailability
          version: DocumentAvailability
        }>
      >()
      const observeDocumentPairAvailability = vi.fn((id: string) => {
        const stream = new Subject<{
          published: DocumentAvailability
          draft: DocumentAvailability
          version: DocumentAvailability
        }>()
        streams.set(id, stream)
        return stream
      })

      const document$ = new BehaviorSubject<SanityDocument>({
        ...movie('rev-1', 'Title 1'),
        _id: 'versions.release.movie',
        actors: [
          {_key: 'a', _type: 'reference', _ref: 'actor-1'},
          {_key: 'b', _type: 'reference', _ref: 'drafts.actor-1'},
        ],
      })

      const subscription = validateDocumentWithReferences(
        {
          getClient: () => {
            throw new Error('reference validation should not fetch')
          },
          observeDocumentPairAvailability,
          schema: {} as Schema,
          i18n: getFallbackLocaleSource(),
        },
        document$,
      ).subscribe()

      try {
        await flushScheduled()
        runs[0].finish([])
        await flushScheduled()

        streams.get('actor-1')!.next({
          published: AVAILABILITY_NOT_FOUND,
          draft: AVAILABILITY_NOT_FOUND,
          version: AVAILABILITY_NOT_FOUND,
        })
        streams.get('drafts.actor-1')!.next({
          published: AVAILABILITY_NOT_FOUND,
          draft: AVAILABILITY_NOT_FOUND,
          version: AVAILABILITY_NOT_FOUND,
        })

        // Remove drafts.actor-1 while actor-1 remains
        document$.next({
          ...movie('rev-2', 'Title 2'),
          _id: 'versions.release.movie',
          actors: [{_key: 'a', _type: 'reference', _ref: 'actor-1'}],
        })
        await flushScheduled()
        runs[1].finish([])
        await flushScheduled()
        expect(runs).toHaveLength(2)

        // Updating the shared release version on actor-1 must still trigger revalidation
        streams.get('actor-1')!.next({
          published: AVAILABILITY_NOT_FOUND,
          draft: AVAILABILITY_NOT_FOUND,
          version: AVAILABILITY_READABLE,
        })
        await flushScheduled()
        expect(runs).toHaveLength(3)
      } finally {
        subscription.unsubscribe()
      }
    } finally {
      vi.useRealTimers()
    }
  })
})
