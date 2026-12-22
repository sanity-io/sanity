import {type Router, type RouterState} from 'sanity/router'
import {describe, expect, it} from 'vitest'

import {type Tool} from '../../config/types'
import {decodeUrlState, resolveDefaultState, resolveIntentState} from './helpers'
import {createRouter} from './router'

const createTool = (overrides: Partial<Tool> & {name: string}): Tool => ({
  title: overrides.name,
  component: () => null,
  canHandleIntent: () => true,
  getIntentState: () => ({}),
  ...overrides,
})

describe('resolveDefaultState', () => {
  const structure = createTool({name: 'structure'})
  const vision = createTool({name: 'vision'})
  const schedules = createTool({
    name: 'releases',
    __internalApplicationType: 'sanity/schedules',
  })

  it('injects the first eligible tool when the url has no tool', () => {
    expect(resolveDefaultState([schedules, structure, vision], {})).toEqual({tool: 'structure'})
  })

  it('does not overwrite a tool that is already in the url', () => {
    const state = {tool: 'vision'}
    expect(resolveDefaultState([structure, vision], state)).toBe(state)
  })

  it('returns null when there is no url state', () => {
    expect(resolveDefaultState([structure], null)).toBeNull()
  })

  it('leaves the url unchanged when every tool is excluded from default routing', () => {
    const state = {}
    expect(resolveDefaultState([schedules], state)).toBe(state)
  })

  it('remaps a legacy space name onto tool when it matches a tool', () => {
    expect(resolveDefaultState([structure, vision], {space: 'vision'})).toEqual({
      space: undefined,
      tool: 'vision',
    })
  })

  it('injects the default tool when space does not name a tool', () => {
    expect(resolveDefaultState([structure, vision], {space: 'unknown'})).toEqual({
      space: 'unknown',
      tool: 'structure',
    })
  })
})

describe('resolveIntentState', () => {
  const testTool: Tool = createTool({name: 'test'})

  it('should resolve intent state with query params', () => {
    const state: RouterState = {
      intent: 'edit',
      params: {
        id: 'p-bay-area-san-francisco-2022-08-17-2022-08-17',
        type: 'playlist',
      },
      _searchParams: [['perspective', 'r123ABC']],
    }

    const resolved = resolveIntentState([testTool], null, state)
    expect(resolved).toEqual({
      type: 'state',
      isNotFound: false,
      state: {
        _searchParams: [['perspective', 'r123ABC']],
        tool: 'test',
        test: {},
      },
    })
  })

  it('treats a missing params object as empty', () => {
    const resolved = resolveIntentState([testTool], null, {intent: 'edit'})

    expect(resolved).toEqual({
      type: 'state',
      isNotFound: false,
      state: {
        _searchParams: undefined,
        tool: 'test',
        test: {},
      },
    })
  })

  it('treats a null params object as empty', () => {
    const resolved = resolveIntentState([testTool], null, {
      intent: 'edit',
      params: null,
    } as RouterState)

    expect(resolved).toEqual({
      type: 'state',
      isNotFound: false,
      state: {
        _searchParams: undefined,
        tool: 'test',
        test: {},
      },
    })
  })

  it('throws when intent is not a string', () => {
    expect(() => resolveIntentState([testTool], null, {intent: 1} as RouterState)).toThrow(
      'intent must be a string',
    )
  })

  it('throws when params is not a record', () => {
    expect(() =>
      resolveIntentState([testTool], null, {intent: 'edit', params: ['id']} as RouterState),
    ).toThrow()
  })

  it('returns not found when no tool can handle the intent', () => {
    const declining = createTool({name: 'desk', canHandleIntent: () => false})

    expect(resolveIntentState([declining], null, {intent: 'edit', params: {id: 'doc-1'}})).toEqual({
      type: 'intent',
      isNotFound: true,
      intent: {name: 'edit', params: {id: 'doc-1'}},
    })
  })

  it('returns not found when the matching tool has no getIntentState', () => {
    const tool = createTool({name: 'desk', getIntentState: undefined})

    expect(resolveIntentState([tool], null, {intent: 'edit'})).toEqual({
      type: 'intent',
      isNotFound: true,
      intent: {name: 'edit', params: {}},
    })
  })

  it('skips a tool whose canHandleIntent is missing or not a function', () => {
    const noHandler = createTool({name: 'a', canHandleIntent: undefined})
    const handler = createTool({
      name: 'b',
      getIntentState: () => ({pane: 'b'}),
    })

    const resolved = resolveIntentState([noHandler, handler], null, {intent: 'edit'})
    expect(resolved).toMatchObject({
      type: 'state',
      isNotFound: false,
      state: {tool: 'b', b: {pane: 'b'}},
    })
  })

  it('keeps the current tool when scores are tied', () => {
    const current = createTool({
      name: 'structure',
      getIntentState: () => ({from: 'structure'}),
    })
    const other = createTool({
      name: 'presentation',
      getIntentState: () => ({from: 'presentation'}),
    })

    const resolved = resolveIntentState([other, current], {tool: 'structure'}, {intent: 'edit'})
    expect(resolved).toMatchObject({state: {tool: 'structure', structure: {from: 'structure'}}})
  })

  it('lets a later tool win when its weighted score is higher', () => {
    const current = createTool({
      name: 'structure',
      canHandleIntent: () => true,
      getIntentState: () => ({from: 'structure'}),
    })
    const presentation = createTool({
      name: 'presentation',
      canHandleIntent: () => ({mode: true}),
      getIntentState: () => ({from: 'presentation'}),
    })

    const resolved = resolveIntentState(
      [current, presentation],
      {tool: 'structure'},
      {intent: 'edit', params: {id: 'doc-1', mode: 'presentation'}},
    )
    expect(resolved).toMatchObject({
      state: {tool: 'presentation', presentation: {from: 'presentation'}},
    })
  })

  it('ranks create intents by mode and template, and edit intents by mode only', () => {
    const structure = createTool({
      name: 'structure',
      canHandleIntent: () => ({mode: true, template: true}),
      getIntentState: () => ({from: 'structure'}),
    })
    const other = createTool({
      name: 'other',
      canHandleIntent: () => ({mode: true}),
      getIntentState: () => ({from: 'other'}),
    })

    const createResolved = resolveIntentState([other, structure], null, {
      intent: 'create',
      params: {type: 'article', mode: 'structure', template: 'news'},
    })
    expect(createResolved).toMatchObject({state: {tool: 'structure'}})

    const editResolved = resolveIntentState([other, structure], null, {
      intent: 'edit',
      params: {id: 'doc-1', mode: 'other', template: 'news'},
    })
    expect(editResolved).toMatchObject({state: {tool: 'other'}})
  })

  it('treats an empty canHandleIntent object as a match', () => {
    const empty = createTool({
      name: 'empty',
      canHandleIntent: () => ({}),
      getIntentState: () => ({from: 'empty'}),
    })
    const declining = createTool({name: 'declining', canHandleIntent: () => false})

    const resolved = resolveIntentState([declining, empty], null, {
      intent: 'edit',
      params: {id: '1'},
    })
    expect(resolved).toMatchObject({state: {tool: 'empty'}})
  })

  it('puts getIntentState search params on the tool when scoping is on', () => {
    const tool = createTool({
      name: 'structure',
      getIntentState: () => ({panes: ['editor'], _searchParams: [['inspect', 'on']]}),
    })

    const resolved = resolveIntentState(
      [tool],
      {workspace: 'acme'},
      {
        intent: 'edit',
        params: {id: 'doc-1'},
        _searchParams: [['perspective', 'drafts']],
      },
    )

    expect(resolved).toEqual({
      type: 'state',
      isNotFound: false,
      state: {
        workspace: 'acme',
        _searchParams: [['perspective', 'drafts']],
        tool: 'structure',
        structure: {panes: ['editor'], _searchParams: [['inspect', 'on']]},
      },
    })
  })

  it('keeps sticky search params at the root when scoping is disabled', () => {
    const tool = createTool({
      name: 'presentation',
      router: {__unsafe_disableScopedSearchParams: true} as Router,
      getIntentState: () => ({_searchParams: [['preview', '/']]}),
    })

    const resolved = resolveIntentState([tool], null, {
      intent: 'edit',
      params: {id: 'doc-1'},
      _searchParams: [
        ['perspective', 'drafts'],
        ['foo', 'dropped'],
      ],
    })

    expect(resolved).toEqual({
      type: 'state',
      isNotFound: false,
      state: {
        _searchParams: [
          ['perspective', 'drafts'],
          ['preview', '/'],
        ],
        tool: 'presentation',
        presentation: {},
      },
    })
  })

  it('passes the previous tool state and payload into getIntentState', () => {
    const tool = createTool({
      name: 'structure',
      getIntentState: (_intent, _params, routerState, payload) => ({
        prev: routerState,
        payload,
      }),
    })

    const resolved = resolveIntentState(
      [tool],
      {tool: 'structure', structure: {panes: ['list']}},
      {intent: 'edit', params: {id: 'doc-1'}, payload: {from: 'click'}},
    )

    expect(resolved).toMatchObject({
      state: {
        tool: 'structure',
        structure: {prev: {panes: ['list']}, payload: {from: 'click'}},
      },
    })
  })
})

describe('decodeUrlState', () => {
  const router = createRouter({
    tools: [createTool({name: 'structure'})],
  })

  it('decodes a tool path', () => {
    expect(decodeUrlState(router, '/structure')).toEqual({
      type: 'state',
      state: {tool: 'structure', structure: {}},
      isNotFound: false,
    })
  })

  it('decodes an intent path', () => {
    const decoded = decodeUrlState(router, '/intent/edit/id=doc-1;type=article')
    expect(decoded.type).toBe('state')
    expect(decoded.isNotFound).toBe(false)
    expect(decoded.state).toMatchObject({
      intent: 'edit',
      params: {id: 'doc-1', type: 'article'},
    })
  })

  it('uses an empty state object when the path does not match', () => {
    expect(decodeUrlState(router, '/structure/foo')).toEqual({
      type: 'state',
      state: {},
      isNotFound: true,
    })
  })
})
