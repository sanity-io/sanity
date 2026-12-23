/* this has to be imported after createStructureBuilder due to what looks like a circular import issue */
import {Observable, Subject} from 'rxjs'
import {describe, expect, it, vi} from 'vitest'
// oxfmt-ignore
import {SerializeError} from '../../structureBuilder/SerializeError'
import {createStructureBuilder} from '../../structureBuilder/createStructureBuilder'
// oxfmt-ignore
import {type SchemaPluginOptions} from 'sanity'

import {getMockWorkspace} from '../../../../test/testUtils/getMockWorkspaceFromConfig'
import {type PaneNode, type UnresolvedPaneNode} from '../../types'
import {PaneResolutionError} from '../PaneResolutionError'
import {resolveIntent} from '../resolveIntent'

const mockSchema: SchemaPluginOptions = {
  name: 'mockSchema',
  types: [
    {
      name: 'book',
      title: 'Book',
      type: 'document',
      fields: [{name: 'title', type: 'string'}],
    },
    {
      name: 'movie',
      title: 'Movie',
      type: 'document',
      fields: [{name: 'title', type: 'string'}],
    },
    {
      name: 'author',
      title: 'Author',
      type: 'document',
      fields: [{name: 'name', type: 'string'}],
    },
    {
      name: 'settings',
      title: 'Settings',
      type: 'document',
      fields: [{name: 'toggle', type: 'boolean'}],
    },
  ],
}

describe('resolveIntent', () => {
  it('takes in an intent request and returns `RouterPanes` that match the request', async () => {
    const workspace = await getMockWorkspace({config: {schema: mockSchema}})
    // @ts-expect-error -- pre-existing, fix later
    const S = createStructureBuilder({workspace})

    const rootPaneNode = S.list()
      .title('Content')
      .items([
        S.documentTypeListItem('author').title('Cool Authors'),
        S.divider(),
        S.documentTypeListItem('book').id('altBookId').title('Sick Books'),
        S.documentTypeListItem('movie').title('Rad Movies'),
      ]) as unknown as UnresolvedPaneNode

    const routerPanes = await resolveIntent({
      intent: 'edit',
      params: {id: 'book123', type: 'book'},
      payload: undefined,
      rootPaneNode,
      structureContext: null as any,
    })

    expect(routerPanes).toEqual([
      [{id: 'altBookId'}],
      [{id: 'book123', params: {}, payload: undefined}],
    ])
  })

  it('resolves singletons', async () => {
    const workspace = await getMockWorkspace({config: {schema: mockSchema}})
    // @ts-expect-error -- pre-existing, fix later
    const S = createStructureBuilder({workspace})

    const rootPaneNode = S.list()
      .title('Content')
      .items([
        S.documentTypeListItem('book').title('Books'),
        S.documentTypeListItem('movie').title('Movies'),
        S.divider(),
        S.documentListItem()
          .title('Settings')
          .schemaType('settings')
          .child(S.document().documentId('settings').schemaType('settings')),
      ]) as unknown as UnresolvedPaneNode

    const routerPanes = await resolveIntent({
      intent: 'edit',
      params: {id: 'settings', type: 'settings'},
      payload: undefined,
      rootPaneNode,
      structureContext: null as any,
    })

    expect(routerPanes).toEqual([[{id: 'settings', params: {}, payload: undefined}]])
  })

  it('resolves registry-configured singletons surfaced via S.list().singletons()', async () => {
    const workspace = await getMockWorkspace({
      config: {
        schema: mockSchema,
        document: {singletons: ['settings']},
      },
    })
    // @ts-expect-error -- pre-existing, fix later
    const S = createStructureBuilder({workspace})

    const rootPaneNode = S.list()
      .title('Content')
      .items([S.documentTypeListItem('book').title('Books')])
      .singletons(['settings']) as unknown as UnresolvedPaneNode

    // A deep link / search result for the singleton document resolves to the
    // structure pane produced by the singleton helpers, not the fallback
    // editor.
    const routerPanes = await resolveIntent({
      intent: 'edit',
      params: {id: 'settings', type: 'settings'},
      payload: undefined,
      rootPaneNode,
      structureContext: null as any,
    })

    expect(routerPanes).toEqual([[{id: 'settings', params: {}, payload: undefined}]])
  })

  it('resolves nested singletons', async () => {
    const workspace = await getMockWorkspace({config: {schema: mockSchema}})
    // @ts-expect-error -- pre-existing, fix later
    const S = createStructureBuilder({workspace})

    const rootPaneNode = S.list()
      .title('Content')
      .items([
        S.documentTypeListItem('book').title('Books'),
        S.documentTypeListItem('movie').title('Movies'),
        S.divider(),
        S.listItem()
          .title('Deep')
          .child(
            S.list()
              .title('Nested List')
              .items([
                S.listItem()
                  .title('Deeper')
                  .child(
                    S.list()
                      .title('Even More Nested List')
                      .items([
                        S.documentListItem()
                          .title('Settings')
                          .schemaType('settings')
                          .child(S.document().documentId('settings').schemaType('settings')),
                      ]),
                  ),
              ]),
          ),
      ]) as unknown as UnresolvedPaneNode

    const routerPanes = await resolveIntent({
      intent: 'edit',
      params: {id: 'settings', type: 'settings'},
      payload: undefined,
      rootPaneNode,
      structureContext: null as any,
    })

    expect(routerPanes).toEqual([
      [{id: 'deep'}],
      [{id: 'deeper'}],
      [{id: 'settings', params: {}, payload: undefined}],
    ])
  })

  it('returns the shallowest match', async () => {
    const workspace = await getMockWorkspace({config: {schema: mockSchema}})
    // @ts-expect-error -- pre-existing, fix later
    const S = createStructureBuilder({workspace})

    const rootPaneNode = S.list()
      .title('Content')
      .items([
        S.listItem()
          .title('Deep')
          .child(
            S.list()
              .title('Nested List')
              .items([
                S.listItem()
                  .title('Deeper')
                  .child(
                    S.list()
                      .title('Even More Nested List')
                      .items([
                        S.documentListItem()
                          .title('Settings')
                          .schemaType('settings')
                          .child(S.document().documentId('settings').schemaType('settings')),
                      ]),
                  ),
              ]),
          ),
        S.listItem()
          .title('Not so deep')
          .child(
            S.list()
              .title('Nested List')
              .items([
                S.documentListItem()
                  .title('Settings')
                  .schemaType('settings')
                  .child(S.document().documentId('settings').schemaType('settings')),
              ]),
          ),
      ]) as unknown as UnresolvedPaneNode

    const routerPanes = await resolveIntent({
      intent: 'edit',
      params: {id: 'settings', type: 'settings'},
      payload: undefined,
      rootPaneNode,
      structureContext: null as any,
    })

    expect(routerPanes).toEqual([
      [{id: 'notSoDeep'}],
      [{id: 'settings', params: {}, payload: undefined}],
    ])
  })

  it('resolves to the fallback editor if no match is found', async () => {
    const workspace = await getMockWorkspace({config: {schema: mockSchema}})
    // @ts-expect-error -- pre-existing, fix later
    const S = createStructureBuilder({workspace})

    const rootPaneNode = S.list()
      .title('Content')
      .items([
        S.documentTypeListItem('book').id('altBookId').title('Sick Books'),
        S.documentTypeListItem('movie').title('Rad Movies'),
      ]) as unknown as UnresolvedPaneNode

    const routerPanes = await resolveIntent({
      intent: 'edit',
      params: {id: 'author123', type: 'author'},
      payload: undefined,
      rootPaneNode,
      structureContext: null as any,
    })

    expect(routerPanes).toEqual([
      [{id: '__edit__author123', params: {type: 'author'}, payload: undefined}],
    ])
  })

  it('forwards the `path` param to the matched document pane', async () => {
    const source = await getMockSource({config: {schema: mockSchema}})
    // @ts-expect-error -- pre-existing, fix later
    const S = createStructureBuilder({source})

    const rootPaneNode = S.list()
      .title('Content')
      .items([
        S.documentTypeListItem('book').id('altBookId').title('Sick Books'),
      ]) as unknown as UnresolvedPaneNode

    const routerPanes = await resolveIntent({
      intent: 'edit',
      params: {id: 'book123', type: 'book', path: 'chapters[_key=="abc"].title'},
      payload: undefined,
      rootPaneNode,
      structureContext: null as any,
    })

    expect(routerPanes).toEqual([
      [{id: 'altBookId'}],
      [{id: 'book123', params: {path: 'chapters[_key=="abc"].title'}, payload: undefined}],
    ])
  })

  it('forwards the `path` param to the fallback editor', async () => {
    const source = await getMockSource({config: {schema: mockSchema}})
    // @ts-expect-error -- pre-existing, fix later
    const S = createStructureBuilder({source})

    const rootPaneNode = S.list()
      .title('Content')
      .items([
        S.documentTypeListItem('book').id('altBookId').title('Sick Books'),
      ]) as unknown as UnresolvedPaneNode

    const routerPanes = await resolveIntent({
      intent: 'edit',
      params: {id: 'author123', type: 'author', path: 'name'},
      payload: undefined,
      rootPaneNode,
      structureContext: null as any,
    })

    expect(routerPanes).toEqual([
      [{id: '__edit__author123', params: {type: 'author', path: 'name'}, payload: undefined}],
    ])
  })

  it('matches document nodes that have the same ID as the target ID', async () => {
    const workspace = await getMockWorkspace({config: {schema: mockSchema}})
    // @ts-expect-error -- pre-existing, fix later
    const S = createStructureBuilder({workspace})

    const rootPaneNode = S.list()
      .title('Content')
      .items([
        S.documentListItem()
          .title('Settings')
          .schemaType('settings')
          .child(S.document().documentId('settings').schemaType('settings')),
      ])
      .serialize({path: []}) as PaneNode

    // this disables the default intent checker so we can try out matching
    // without relying on it
    const canHandleIntentSpy = vi.spyOn(rootPaneNode, 'canHandleIntent').mockReturnValue(false)

    const routerPanes = await resolveIntent({
      intent: 'edit',
      params: {id: 'settings', type: 'settings'},
      payload: undefined,
      rootPaneNode,
      structureContext: null as any,
    })

    expect(routerPanes).toEqual([[{id: 'settings', params: {}, payload: undefined}]])
    expect(canHandleIntentSpy).toHaveBeenCalled()
  })

  it('resolves pane nodes that implement `canHandleIntent`', async () => {
    const workspace = await getMockWorkspace({config: {schema: mockSchema}})
    // @ts-expect-error -- pre-existing, fix later
    const S = createStructureBuilder({workspace})

    const list = S.list()
      .canHandleIntent(() => true)
      .title('My List')
      .serialize()

    const canHandleIntentSpy = vi.spyOn(list, 'canHandleIntent')

    const rootPaneNode = S.list()
      .title('Content')
      .items([
        S.documentTypeListItem('book').title('Sick Books'),
        S.documentTypeListItem('movie').title('Rad Movies'),
        S.listItem().title('Some Item').child(list),
      ]) as unknown as UnresolvedPaneNode

    const routerPanes = await resolveIntent({
      intent: 'edit',
      params: {id: 'author123', type: 'author'},
      payload: undefined,
      rootPaneNode,
      structureContext: null as any,
    })

    expect(routerPanes).toEqual([
      [{id: 'someItem'}],
      [{id: 'author123', params: {}, payload: undefined}],
    ])

    expect(canHandleIntentSpy).toHaveBeenCalled()
    expect(canHandleIntentSpy.mock.calls).toMatchObject([
      [
        'edit',
        {id: 'author123', type: 'author'},
        {index: 1, pane: {id: 'myList', title: 'My List', type: 'list'}},
      ],
    ])
  })

  it('resolves custom components that implement `canHandleIntent`', async () => {
    const workspace = await getMockWorkspace({config: {schema: mockSchema}})
    // @ts-expect-error -- pre-existing, fix later
    const S = createStructureBuilder({workspace})

    const customComponent = S.component(() => null)
      .canHandleIntent(() => true)
      .title('My Component')
      .serialize()

    const canHandleIntentSpy = vi.spyOn(customComponent, 'canHandleIntent')

    const rootPaneNode = S.list()
      .title('Content')
      .items([
        S.documentTypeListItem('book').title('Sick Books'),
        S.documentTypeListItem('movie').title('Rad Movies'),
        S.listItem().title('Some Item').child(customComponent),
      ]) as unknown as UnresolvedPaneNode

    const routerPanes = await resolveIntent({
      intent: 'edit',
      params: {id: 'author123', type: 'author'},
      payload: undefined,
      rootPaneNode,
      structureContext: null as any,
    })

    expect(routerPanes).toEqual([
      [{id: 'someItem'}],
      [{id: 'author123', params: {}, payload: undefined}],
    ])

    expect(canHandleIntentSpy).toHaveBeenCalled()
    expect(canHandleIntentSpy.mock.calls).toMatchObject([
      [
        'edit',
        {id: 'author123', type: 'author'},
        {index: 1, pane: {id: 'myComponent', title: 'My Component', type: 'component'}},
      ],
    ])
  })

  it('bubbles (re-throws) structure errors wrapped in a PaneResolutionError', async () => {
    const workspace = await getMockWorkspace({config: {schema: mockSchema}})
    // @ts-expect-error -- pre-existing, fix later
    const S = createStructureBuilder({workspace})

    const rootPaneNode = S.list().title('Content').items([
      // will give a missing ID error
      S.listItem(),
      // TODO:
    ]) as unknown as UnresolvedPaneNode

    let caught = false

    // const

    try {
      await resolveIntent({
        intent: 'edit',
        params: {id: 'author123', type: 'author'},
        payload: undefined,
        rootPaneNode,
        structureContext: null as any,
      })
    } catch (e) {
      caught = true
      expect(e.message).toEqual('`id` is required for list items')
      expect(e).toBeInstanceOf(PaneResolutionError)
      expect(e.cause).toBeInstanceOf(SerializeError)
    }

    expect(caught).toBe(true)
  })

  it('settles as soon as the match is known', async () => {
    vi.useFakeTimers()

    try {
      const workspace = await getMockWorkspace({config: {schema: mockSchema}})
      // @ts-expect-error -- pre-existing, fix later
      const S = createStructureBuilder({workspace})
      let activeStuckSubscriptions = 0

      const rootPaneNode = S.list()
        .title('Content')
        .items([
          S.documentTypeListItem('book').title('Books'),
          S.listItem()
            .title('Stuck')
            .child(
              () =>
                new Observable<never>(() => {
                  activeStuckSubscriptions++
                  return () => {
                    activeStuckSubscriptions--
                  }
                }),
            ),
        ]) as unknown as UnresolvedPaneNode

      const result = resolveIntent({
        intent: 'edit',
        params: {id: 'book123', type: 'book'},
        payload: undefined,
        rootPaneNode,
        structureContext: null as any,
      })
      await vi.advanceTimersByTimeAsync(0)

      await expect(Promise.race([result, Promise.resolve('still resolving')])).resolves.toEqual([
        [{id: 'book'}],
        [{id: 'book123', params: {}, payload: undefined}],
      ])
      expect(activeStuckSubscriptions).toBe(0)
    } finally {
      vi.useRealTimers()
    }
  })

  it('skips panes that never resolve instead of waiting forever', async () => {
    vi.useFakeTimers()
    vi.spyOn(console, 'warn').mockImplementation(() => undefined)

    try {
      const workspace = await getMockWorkspace({config: {schema: mockSchema}})
      // @ts-expect-error -- pre-existing, fix later
      const S = createStructureBuilder({workspace})

      const rootPaneNode = S.list()
        .title('Content')
        .items([
          S.listItem()
            .title('Stuck')
            .child(() => new Promise<never>(() => undefined)),
          S.documentTypeListItem('book').title('Books'),
        ]) as unknown as UnresolvedPaneNode

      const result = resolveIntent({
        intent: 'edit',
        params: {id: 'book123', type: 'book'},
        payload: undefined,
        rootPaneNode,
        structureContext: null as any,
      })
      await vi.advanceTimersByTimeAsync(5_000)

      expect(await result).toEqual([
        [{id: 'book'}],
        [{id: 'book123', params: {}, payload: undefined}],
      ])
    } finally {
      vi.restoreAllMocks()
      vi.useRealTimers()
    }
  })

  it('searches deeper while the type loads, ignoring deeper errors once a level matches', async () => {
    const workspace = await getMockWorkspace({config: {schema: mockSchema}})
    // @ts-expect-error -- pre-existing, fix later
    const S = createStructureBuilder({workspace})
    const brokenChild = vi.fn(() => {
      throw new Error('broken child')
    })
    const documentType = new Subject<string>()

    const rootPaneNode = S.list()
      .title('Content')
      .items([
        S.documentTypeListItem('book').title('Books'),
        S.listItem()
          .title('Broken')
          .child(
            S.list()
              .title('Broken')
              .items([S.listItem().title('Child').child(brokenChild)]),
          ),
      ]) as unknown as UnresolvedPaneNode

    const result = resolveIntent({
      intent: 'edit',
      params: {id: 'book123'},
      documentType,
      payload: undefined,
      rootPaneNode,
      structureContext: null as any,
    })

    await vi.waitFor(() => expect(brokenChild).toHaveBeenCalled())
    documentType.next('book')

    expect(await result).toEqual([
      [{id: 'book'}],
      [{id: 'book123', params: {}, payload: undefined}],
    ])
  })

  it('fails on a deeper error when nothing matches', async () => {
    const workspace = await getMockWorkspace({config: {schema: mockSchema}})
    // @ts-expect-error -- pre-existing, fix later
    const S = createStructureBuilder({workspace})
    const documentType = new Subject<string>()

    const rootPaneNode = S.list()
      .title('Content')
      .items([
        S.listItem()
          .title('Broken')
          .child(
            S.list()
              .title('Broken')
              .items([
                S.listItem()
                  .title('Child')
                  .child(() => {
                    throw new Error('broken child')
                  }),
              ]),
          ),
      ]) as unknown as UnresolvedPaneNode

    const result = resolveIntent({
      intent: 'edit',
      params: {id: 'book123'},
      documentType,
      payload: undefined,
      rootPaneNode,
      structureContext: null as any,
    })
    await new Promise((resolve) => setTimeout(resolve, 0))
    documentType.next('book')

    await expect(result).rejects.toThrow('broken child')
  })

  it('keeps async child resolver errors unwrapped so request errors stay classifiable', async () => {
    const workspace = await getMockWorkspace({config: {schema: mockSchema}})
    // @ts-expect-error -- pre-existing, fix later
    const S = createStructureBuilder({workspace})
    const requestError = Object.assign(new Error('Service unavailable'), {statusCode: 503})

    const rootPaneNode = S.list()
      .title('Content')
      .items([
        S.listItem()
          .title('Remote')
          .child(async () => {
            throw requestError
          }),
      ]) as unknown as UnresolvedPaneNode

    const result = resolveIntent({
      intent: 'edit',
      params: {id: 'book123', type: 'book'},
      payload: undefined,
      rootPaneNode,
      structureContext: null as any,
    })

    await expect(result).rejects.toBe(requestError)
  })
})
