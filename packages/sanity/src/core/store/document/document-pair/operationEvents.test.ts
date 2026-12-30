import {type SanityClient} from '@sanity/client'
import {filter, firstValueFrom, NEVER, of, Subject, throwError} from 'rxjs'
import {afterEach, describe, expect, it, onTestFinished, vi} from 'vitest'

import {createMockSanityClientAsClient} from '../../../../../test/mocks/mockSanityClient'
import {createSchema} from '../../../schema/createSchema'
import {getIdPair} from '../../../util/draftUtils'
import {type HistoryStore} from '../../history/createHistoryStore'
import {editOperations} from './editOperations'
import {operationEvents} from './operationEvents'
import {type OperationOutcome, type OperationsAPI} from './operations/types'

const schema = createSchema({
  name: 'default',
  types: [
    {
      name: 'tasks.task',
      title: 'Task',
      type: 'document',
      fields: [{name: 'title', type: 'string'}],
    },
  ],
})

function createDocumentClient(dataset: string) {
  const actionRequest = vi.fn(() => of({transactionId: `action-${dataset}`}))

  const client = {
    config: () => ({
      apiHost: 'mock.api.sanity.io',
      projectId: 'mock-project-id',
      dataset,
    }),
    observable: {
      action: actionRequest,
      getDocuments: vi.fn(() => of([null, null])),
      listen: vi.fn(() => of({type: 'welcome'})),
    },
    dataRequest: vi.fn(() => Promise.resolve({transactionId: `tx-${dataset}`})),
    withConfig: vi.fn(),
  }

  client.withConfig.mockReturnValue(client)

  return {client: client as unknown as SanityClient, actionRequest}
}

describe('operationEvents', () => {
  afterEach(() => {
    vi.clearAllMocks()
  })

  it('only executes operations for the originating document store', async () => {
    const clientA = createDocumentClient('dataset-a')
    const clientB = createDocumentClient('dataset-b')
    const idPair = {publishedId: 'task-1', draftId: 'drafts.task-1'}

    let operationsA: OperationsAPI | undefined
    let operationsB: OperationsAPI | undefined

    const subscriptionA = editOperations(
      {
        client: clientA.client,
        historyStore: {} as any,
        schema,
      },
      idPair,
      'tasks.task',
    ).subscribe((value) => {
      operationsA = value
    })

    const subscriptionB = editOperations(
      {
        client: clientB.client,
        historyStore: {} as any,
        schema,
      },
      idPair,
      'tasks.task',
    ).subscribe((value) => {
      operationsB = value
    })

    await new Promise((resolve) => setTimeout(resolve, 0))

    expect(operationsA?.patch.disabled).toBe(false)
    expect(operationsB?.patch.disabled).toBe(false)

    operationsA?.patch.execute([{set: {title: 'hello'}}], {_id: 'task-1', _type: 'tasks.task'})
    operationsA?.commit.execute()

    await new Promise((resolve) => setTimeout(resolve, 0))

    // Called with sanity.action.document.create and then with sanity.action.document.edit
    expect(clientA.actionRequest).toHaveBeenCalledTimes(2)
    expect(clientB.actionRequest).not.toHaveBeenCalled()

    subscriptionA.unsubscribe()
    subscriptionB.unsubscribe()
  })

  describe('executeAsync', () => {
    /** Each dataset gets an `operationEvents` of its own, so the tests don't share one. */
    function createStore(dataset: string, restore: HistoryStore['restore']) {
      const ctx = {
        client: createMockSanityClientAsClient({}, {dataset}),
        historyStore: {restore} as HistoryStore,
        schema,
      }

      /** Subscribes to the operations of a document, as a document pane does while it is open. */
      async function openDocument(id: string, release?: string) {
        const operations$ = editOperations(ctx, getIdPair(id, {version: release}), 'tasks.task')
        const subscription = operations$.subscribe()
        onTestFinished(() => subscription.unsubscribe())

        return {
          operations: await firstValueFrom(
            operations$.pipe(filter((api) => !api.restore.disabled)),
          ),
          close: () => subscription.unsubscribe(),
        }
      }

      return {ctx, openDocument}
    }

    it('resolves with the outcome of the request', async () => {
      const restore = vi
        .fn<HistoryStore['restore']>()
        .mockReturnValueOnce(of(undefined))
        .mockReturnValueOnce(throwError(() => new Error('The request failed')))
      const {operations} = await createStore('async-outcome', restore).openDocument('task-1')

      expect(await operations.restore.executeAsync('revision-1')).toEqual({type: 'success'})
      expect(await operations.restore.executeAsync('revision-2')).toEqual({
        type: 'error',
        error: new Error('The request failed'),
      })
    })

    it('resolves as cancelled when a newer operation on the document replaces it', async () => {
      const {operations} = await createStore('async-cancelled', () => NEVER).openDocument('task-1')

      const outcome = operations.restore.executeAsync('revision-1')
      operations.patch.execute([{set: {title: 'Typed'}}])

      expect(await outcome).toEqual({type: 'cancelled'})
    })

    it('does not take the outcome of the same operation in another release for its own', async () => {
      const restore = vi
        .fn<HistoryStore['restore']>()
        .mockReturnValueOnce(NEVER)
        .mockReturnValueOnce(of(undefined))
      const {openDocument} = createStore('async-releases', restore)
      const summer = await openDocument('task-1', 'rSummer')
      const winter = await openDocument('task-1', 'rWinter')

      const summerOutcome = summer.operations.restore.executeAsync('revision-1')
      const winterOutcome = winter.operations.restore.executeAsync('revision-1')

      expect(await summerOutcome).toEqual({type: 'cancelled'})
      expect(await winterOutcome).toEqual({type: 'success'})
    })

    it('is not settled by a commit, or by the same operation on another document', async () => {
      const restore$ = new Subject<void>()
      const restore = vi
        .fn<HistoryStore['restore']>()
        .mockReturnValueOnce(restore$)
        .mockReturnValueOnce(throwError(() => new Error('The request failed')))
      const {openDocument} = createStore('async-unrelated', restore)
      const document = await openDocument('task-1')
      const otherDocument = await openDocument('task-2')

      const outcome = document.operations.restore.executeAsync('revision-1')
      document.operations.commit.execute()
      otherDocument.operations.restore.execute('revision-1')
      restore$.complete()

      expect(await outcome).toEqual({type: 'success'})
    })

    it.each<OperationOutcome>([
      {type: 'success'},
      {type: 'error', error: new Error('The request failed')},
    ])(
      'resolves with $type when a listener answers it with another operation',
      async (expected) => {
        const restore$ = new Subject<void>()
        const {ctx, openDocument} = createStore(`async-answered-${expected.type}`, () => restore$)
        const {operations} = await openDocument('task-1')
        const subscription = operationEvents(ctx).subscribe(({args}) => {
          if (args.operationName === 'restore') {
            operations.patch.execute([{set: {title: 'Follow-up'}}])
          }
        })
        onTestFinished(() => subscription.unsubscribe())

        const outcome = operations.restore.executeAsync('revision-1')
        if (expected.type === 'error') restore$.error(expected.error)
        else restore$.complete()

        expect(await outcome).toEqual(expected)
      },
    )

    it('keeps the operation running when the document is closed', async () => {
      const restore$ = new Subject<void>()
      const store = createStore('async-closed', () => restore$)
      const {operations, close} = await store.openDocument('task-1')

      const outcome = operations.restore.executeAsync('revision-1')
      close()
      expect(restore$.observed).toBe(true)
      restore$.complete()

      expect(await outcome).toEqual({type: 'success'})
    })

    it('does not report a cancelled operation to the listeners of operation events', async () => {
      const {ctx, openDocument} = createStore('async-events', () => NEVER)
      const {operations} = await openDocument('task-1')
      const events: string[] = []
      const subscription = operationEvents(ctx).subscribe(({type, args}) =>
        events.push(`${args.operationName}: ${type}`),
      )
      onTestFinished(() => subscription.unsubscribe())

      const outcome = operations.restore.executeAsync('revision-1')
      operations.patch.execute([{set: {title: 'Typed'}}])
      await outcome

      expect(new Set(events)).toEqual(new Set(['patch: success', 'commit: success']))
    })
  })
})
