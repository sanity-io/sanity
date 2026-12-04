import {act, renderHook} from '@testing-library/react'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import {createActor, createMachine} from 'xstate'

import {clearLocalStorage} from '../../util/localStorage'
import {type VisionPersistedState} from './types'
import {createPendingEdits, usePersistVisionState} from './VisionActorContext'
import {visionMachine} from './visionMachine'
import {
  createInitialState,
  createNextSyncMeta,
  createTab,
  getVisionStorageKey,
  loadVisionState,
  readStoredVisionRecord,
  saveVisionState,
} from './visionStorage'

const defaults = {
  datasets: ['production'],
  defaultDataset: 'production',
  defaultApiVersion: '2025-02-19',
}

// The runners are exercised in queryRunnerMachine.test.ts; here they only need to be spawnable
const runnerStub = createMachine({id: 'runnerStub'})

function startActor(persisted: VisionPersistedState = createInitialState(defaults)) {
  const actor = createActor(visionMachine.provide({actors: {queryRunner: runnerStub as never}}), {
    input: {projectId: 'proj', persisted, defaults},
  })
  actor.start()
  return actor
}

/** The perspective the stored settings hold, or `null` while nothing is stored */
function storedPerspective(): unknown {
  const raw = localStorage.getItem(getVisionStorageKey('proj'))
  return raw === null ? null : JSON.parse(raw).settings.perspective
}

describe('usePersistVisionState', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('writes a change after the debounce, and one still pending when the tool unmounts', () => {
    const actor = startActor()
    const {unmount} = renderHook(() => usePersistVisionState(actor, 'proj'))

    actor.send({type: 'settings.update', settings: {perspective: 'drafts'}})
    expect(storedPerspective()).toBeNull()
    vi.runOnlyPendingTimers()
    expect(storedPerspective()).toBe('drafts')

    actor.send({type: 'settings.update', settings: {perspective: 'published'}})
    unmount()
    expect(storedPerspective()).toBe('published')
    actor.stop()
  })

  it('drops a write pending when the storage is cleared, so the cleared state stays gone', () => {
    const actor = startActor()
    const {unmount} = renderHook(() => usePersistVisionState(actor, 'proj'))
    actor.send({type: 'settings.update', settings: {perspective: 'drafts'}})

    // "Clear cache and retry" while that write is pending: neither the debounce nor leaving the
    // tool afterwards may put the edit back
    clearLocalStorage()
    vi.runOnlyPendingTimers()
    expect(storedPerspective()).toBeNull()

    // What changes after the clear is persisted like anything else
    actor.send({type: 'settings.update', settings: {perspective: 'raw'}})
    vi.runOnlyPendingTimers()
    expect(storedPerspective()).toBe('raw')

    actor.send({type: 'settings.update', settings: {perspective: 'published'}})
    clearLocalStorage()
    unmount()
    expect(storedPerspective()).toBeNull()
    actor.stop()
  })

  it('merges tabs across two open windows when one edits, closes, and the other reloads', () => {
    const initial = createInitialState(defaults)
    const sharedTab = createTab(initial.settings, {id: 'tab-1', query: '*[_type == "movie"]'})
    const seeded = {...initial, tabs: [sharedTab], activeTabId: 'tab-1'}
    saveVisionState('proj', seeded)

    // Both windows open from the same stored snapshot (jsdom does not broadcast StorageEvent
    // automatically, which also exercises the worst-case race before a storage event arrives)
    const window1Actor = startActor(loadVisionState('proj', defaults))
    const window2Actor = startActor(loadVisionState('proj', defaults))
    const window1 = renderHook(() => usePersistVisionState(window1Actor, 'proj'))
    const window2 = renderHook(() => usePersistVisionState(window2Actor, 'proj'))

    // Window 2 creates two new tabs with queries and persists them
    window2Actor.send({type: 'tab.add', tab: {id: 'tab-2', query: '*[_type == "person"]'}})
    window2Actor.send({type: 'tab.add', tab: {id: 'tab-3', query: '*[_type == "screening"]'}})
    vi.runOnlyPendingTimers()

    // Window 1 edits its first tab and closes before its debounce fires (unmount / pagehide)
    window1Actor.send({
      type: 'tab.setQuery',
      id: 'tab-1',
      query: '*[_type == "movie"]{title, releaseDate}',
    })
    window1.unmount()
    window1Actor.stop()

    // Reloading Window 2 keeps both new tabs and Window 1's edit
    window2.unmount()
    window2Actor.stop()
    const reloaded = loadVisionState('proj', defaults)
    expect(reloaded.tabs.map((t) => ({id: t.id, query: t.query}))).toEqual([
      {id: 'tab-1', query: '*[_type == "movie"]{title, releaseDate}'},
      {id: 'tab-2', query: '*[_type == "person"]'},
      {id: 'tab-3', query: '*[_type == "screening"]'},
    ])
  })

  it('keeps a tab closed in another window closed when this window writes later', () => {
    const initial = createInitialState(defaults)
    const tab1 = createTab(initial.settings, {id: 'tab-1', query: '*[_type == "a"]'})
    const tab2 = createTab(initial.settings, {id: 'tab-2', query: '*[_type == "b"]'})
    const tab3 = createTab(initial.settings, {id: 'tab-3', query: '*[_type == "c"]'})
    saveVisionState('proj', {...initial, tabs: [tab1, tab2, tab3], activeTabId: 'tab-1'})

    const window1Actor = startActor(loadVisionState('proj', defaults))
    const window2Actor = startActor(loadVisionState('proj', defaults))
    const window1 = renderHook(() => usePersistVisionState(window1Actor, 'proj'))
    const window2 = renderHook(() => usePersistVisionState(window2Actor, 'proj'))

    // Window 2 closes tab-2 and persists
    window2Actor.send({type: 'tab.close', id: 'tab-2'})
    vi.runOnlyPendingTimers()

    // Window 1 edits tab-1 and writes; tab-2 must not resurrect
    window1Actor.send({type: 'tab.setQuery', id: 'tab-1', query: '*[_type == "a"]{title}'})
    vi.runOnlyPendingTimers()

    const reloaded = loadVisionState('proj', defaults)
    expect(reloaded.tabs.map((t) => t.id)).toEqual(['tab-1', 'tab-3'])
    expect(reloaded.tabs[0].query).toBe('*[_type == "a"]{title}')
    expect(reloaded.closedTabs.map((entry) => entry.tab.id)).toEqual(['tab-2'])
    expect(window1Actor.getSnapshot().context.tabs.map((t) => t.id)).toEqual(['tab-1', 'tab-3'])

    window1.unmount()
    window2.unmount()
    window1Actor.stop()
    window2Actor.stop()
  })

  it('syncs live storage events across windows while keeping each window on its own active tab and flushing on pagehide', () => {
    const initial = createInitialState(defaults)
    const tab1 = createTab(initial.settings, {id: 'tab-1', query: '*[_type == "a"]'})
    saveVisionState('proj', {...initial, tabs: [tab1], activeTabId: 'tab-1'})

    const pendingEdits = createPendingEdits()
    const window1Actor = startActor(loadVisionState('proj', defaults))
    const window2Actor = startActor(loadVisionState('proj', defaults))
    const window1 = renderHook(() => usePersistVisionState(window1Actor, 'proj', pendingEdits))
    const window2 = renderHook(() => usePersistVisionState(window2Actor, 'proj'))

    const key = getVisionStorageKey('proj')
    const oldValue = localStorage.getItem(key)
    window2Actor.send({type: 'tab.add', tab: {id: 'tab-2', query: '*[_type == "b"]'}})
    vi.runOnlyPendingTimers()
    const newValue = localStorage.getItem(key)

    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem')
    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', {
          key,
          oldValue,
          newValue,
          storageArea: localStorage,
        }),
      )
    })

    // Window 1 receives tab-2 right away without switching away from tab-1 or echoing a write
    expect(window1Actor.getSnapshot().context.tabs.map((t) => t.id)).toEqual(['tab-1', 'tab-2'])
    expect(window1Actor.getSnapshot().context.activeTabId).toBe('tab-1')
    vi.runOnlyPendingTimers()
    expect(setItemSpy).not.toHaveBeenCalled()
    setItemSpy.mockRestore()

    // Pending editor params are committed and flushed on pagehide when closing a window
    const unregister = pendingEdits.register(() =>
      window1Actor.send({type: 'tab.setParams', id: 'tab-1', rawParams: '{"id": "42"}'}),
    )
    act(() => {
      window.dispatchEvent(new PageTransitionEvent('pagehide'))
    })
    unregister()

    expect(loadVisionState('proj', defaults).tabs[0].rawParams).toBe('{"id": "42"}')

    window1.unmount()
    window2.unmount()
    window1Actor.stop()
    window2Actor.stop()
  })

  it('does not clobber another window active tab or layout after a live storage sync or merged save', () => {
    const initial = createInitialState(defaults)
    const tab1 = createTab(initial.settings, {id: 'tab-1', query: '*[_type == "a"]'})
    saveVisionState('proj', {...initial, tabs: [tab1], activeTabId: 'tab-1'})

    const key = getVisionStorageKey('proj')
    const window1Actor = startActor(loadVisionState('proj', defaults))
    const window2Actor = startActor(loadVisionState('proj', defaults))
    const window1 = renderHook(() => usePersistVisionState(window1Actor, 'proj'))
    const window2 = renderHook(() => usePersistVisionState(window2Actor, 'proj'))

    // Window 2 opens a new tab and changes its sidebar and panels
    const beforeW2 = localStorage.getItem(key)
    window2Actor.send({type: 'tab.add', tab: {id: 'tab-2', query: '*[_type == "b"]'}})
    window2Actor.send({type: 'sidebar.toggle'})
    window2Actor.send({type: 'panel.toggle', panel: 'request'})
    window2Actor.send({type: 'result.view', view: 'tree'})
    vi.runOnlyPendingTimers()
    const afterW2 = localStorage.getItem(key)

    // Path 1: Window 1 receives a live storage event while idle, then edits a tab
    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', {
          key,
          oldValue: beforeW2,
          newValue: afterW2,
          storageArea: localStorage,
        }),
      )
    })
    expect(window1Actor.getSnapshot().context.activeTabId).toBe('tab-1')

    window1Actor.send({type: 'tab.setQuery', id: 'tab-1', query: '*[_type == "a"]{title}'})
    vi.runOnlyPendingTimers()

    let stored = loadVisionState('proj', defaults)
    expect(stored.activeTabId).toBe('tab-2')
    expect(stored.sidebar).toEqual({expanded: true, drawer: null})
    expect(stored.panels).toEqual({request: true, paramsView: 'json', resultViewer: 'tree'})

    // Path 2: Window 2 changes view state again without a storage event reaching Window 1,
    // and Window 1 saves twice (the first save merges and syncs back, the second must still
    // preserve Window 2's view state)
    window2Actor.send({type: 'tab.add', tab: {id: 'tab-3', query: '*[_type == "c"]'}})
    window2Actor.send({type: 'drawer.toggle', drawer: 'settings'})
    vi.runOnlyPendingTimers()

    window1Actor.send({type: 'tab.setQuery', id: 'tab-1', query: '*[_type == "a"]{title, _id}'})
    vi.runOnlyPendingTimers()
    window1Actor.send({
      type: 'tab.setQuery',
      id: 'tab-1',
      query: '*[_type == "a"]{title, _id, _type}',
    })
    vi.runOnlyPendingTimers()

    stored = loadVisionState('proj', defaults)
    expect(stored.activeTabId).toBe('tab-3')
    expect(stored.sidebar).toEqual({expanded: true, drawer: 'settings'})
    expect(stored.panels).toEqual({request: true, paramsView: 'json', resultViewer: 'tree'})

    // Deliberate local view edits in Window 1 still persist without clobbering untouched view fields
    window1Actor.send({type: 'params.view', view: 'form'})
    vi.runOnlyPendingTimers()

    stored = loadVisionState('proj', defaults)
    expect(stored.activeTabId).toBe('tab-3')
    expect(stored.sidebar).toEqual({expanded: true, drawer: 'settings'})
    expect(stored.panels).toEqual({request: true, paramsView: 'form', resultViewer: 'tree'})

    window1.unmount()
    window2.unmount()
    window1Actor.stop()
    window2Actor.stop()
  })

  it('preserves pending local view edits and remote view state when a storage event arrives mid-debounce or closes the active tab', () => {
    const initial = createInitialState(defaults)
    const tab1 = createTab(initial.settings, {id: 'tab-1', query: '*[_type == "a"]'})
    const tab2 = createTab(initial.settings, {id: 'tab-2', query: '*[_type == "b"]'})
    const tab3 = createTab(initial.settings, {id: 'tab-3', query: '*[_type == "c"]'})
    saveVisionState('proj', {...initial, tabs: [tab1, tab2, tab3], activeTabId: 'tab-1'})

    const key = getVisionStorageKey('proj')
    const window1Actor = startActor(loadVisionState('proj', defaults))
    const window2Actor = startActor(loadVisionState('proj', defaults))
    const window1 = renderHook(() => usePersistVisionState(window1Actor, 'proj'))
    const window2 = renderHook(() => usePersistVisionState(window2Actor, 'proj'))

    // Window 2 selects tab-3, closes tab-1 (Window 1's active tab), and expands the request panel
    const beforeW2 = localStorage.getItem(key)
    window2Actor.send({type: 'tab.select', id: 'tab-3'})
    window2Actor.send({type: 'tab.close', id: 'tab-1'})
    window2Actor.send({type: 'panel.toggle', panel: 'request'})
    vi.runOnlyPendingTimers()
    const afterW2 = localStorage.getItem(key)

    // Window 1 has a pending query edit on tab-2 and a pending sidebar toggle before the event lands
    window1Actor.send({type: 'tab.setQuery', id: 'tab-2', query: '*[_type == "b"]{title}'})
    window1Actor.send({type: 'sidebar.toggle'})

    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', {
          key,
          oldValue: beforeW2,
          newValue: afterW2,
          storageArea: localStorage,
        }),
      )
    })

    // Window 1 fell back to tab-2 when tab-1 closed remotely
    expect(window1Actor.getSnapshot().context.activeTabId).toBe('tab-2')

    // Flushing Window 1's pending write keeps Window 1's query & sidebar edits AND Window 2's
    // activeTabId ('tab-3') and request panel
    vi.runOnlyPendingTimers()
    const stored = loadVisionState('proj', defaults)
    expect(stored.tabs.map((t) => ({id: t.id, query: t.query}))).toEqual([
      {id: 'tab-2', query: '*[_type == "b"]{title}'},
      {id: 'tab-3', query: '*[_type == "c"]'},
    ])
    expect(stored.activeTabId).toBe('tab-3')
    expect(stored.sidebar.expanded).toBe(true)
    expect(stored.panels.request).toBe(true)

    window1.unmount()
    window2.unmount()
    window1Actor.stop()
    window2Actor.stop()
  })

  it('retries a save when another window writes between read and setItem', () => {
    const initial = createInitialState(defaults)
    const tab1 = createTab(initial.settings, {id: 'tab-1', query: '*[_type == "a"]'})
    saveVisionState('proj', {...initial, tabs: [tab1], activeTabId: 'tab-1'})

    const key = getVisionStorageKey('proj')
    const window1Actor = startActor(loadVisionState('proj', defaults))
    const window2Actor = startActor(loadVisionState('proj', defaults))
    const window1 = renderHook(() => usePersistVisionState(window1Actor, 'proj'))
    const window2 = renderHook(() => usePersistVisionState(window2Actor, 'proj'))

    window1Actor.send({type: 'tab.add', tab: {id: 'tab-w1', query: '*[_type == "w1"]'}})

    // Simulate Window 2 writing right after Window 1 reads storage and before Window 1's CAS check
    const originalGetItem = Storage.prototype.getItem
    let getItemCalls = 0
    const getItemSpy = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(function (
      this: Storage,
      k: string,
    ) {
      if (this === localStorage && k === key) {
        getItemCalls++
        if (getItemCalls === 2) {
          // Interleave Window 2's full save before Window 1's pre-write check reads storage
          getItemSpy.mockRestore()
          const s0 = readStoredVisionRecord('proj', defaults)!
          const tabW2 = createTab(s0.state.settings, {id: 'tab-w2', query: '*[_type == "w2"]'})
          const w2State = {...s0.state, tabs: [...s0.state.tabs, tabW2], activeTabId: 'tab-w2'}
          localStorage.setItem(
            key,
            JSON.stringify({...w2State, _sync: createNextSyncMeta([s0.meta])}),
          )
          return originalGetItem.call(this, k)
        }
      }
      return originalGetItem.call(this, k)
    })

    vi.runOnlyPendingTimers()
    getItemSpy.mockRestore()

    const stored = loadVisionState('proj', defaults)
    expect(stored.tabs.map((t) => t.id)).toEqual(['tab-1', 'tab-w2', 'tab-w1'])
    expect(window1Actor.getSnapshot().context.tabs.map((t) => t.id)).toEqual([
      'tab-1',
      'tab-w2',
      'tab-w1',
    ])

    window1.unmount()
    window2.unmount()
    window1Actor.stop()
    window2Actor.stop()
  })

  it('recovers dropped tabs when an overlapping save overwrites localStorage from the same base', () => {
    const initial = createInitialState(defaults)
    const tab1 = createTab(initial.settings, {id: 'tab-1', query: '*[_type == "a"]'})
    const key = getVisionStorageKey('proj')
    const baseMeta = createNextSyncMeta([])
    const seeded = {...initial, tabs: [tab1], activeTabId: 'tab-1'}
    localStorage.setItem(key, JSON.stringify({...seeded, _sync: baseMeta}))

    const window1Actor = startActor(loadVisionState('proj', defaults))
    const window2Actor = startActor(loadVisionState('proj', defaults))
    const window1 = renderHook(() => usePersistVisionState(window1Actor, 'proj'))
    const window2 = renderHook(() => usePersistVisionState(window2Actor, 'proj'))

    // Window 1 adds tab-w1 and saves (clearing its debounce timer)
    window1Actor.send({type: 'tab.add', tab: {id: 'tab-w1', query: '*[_type == "w1"]'}})
    vi.runOnlyPendingTimers()
    const rawW1 = localStorage.getItem(key)!
    expect(loadVisionState('proj', defaults).tabs.map((t) => t.id)).toEqual(['tab-1', 'tab-w1'])

    // Simulate Window 2 having read the same base snapshot concurrently and overwriting localStorage
    // with its own tab-w2 (its lineage descends from baseMeta, not from Window 1's write)
    const tabW2 = createTab(seeded.settings, {id: 'tab-w2', query: '*[_type == "w2"]'})
    const w2State = {...seeded, tabs: [tab1, tabW2], activeTabId: 'tab-w2'}
    const w2Meta = createNextSyncMeta([baseMeta])
    const rawW2 = JSON.stringify({...w2State, _sync: w2Meta})
    localStorage.setItem(key, rawW2)

    // Window 1 receives Window 2's StorageEvent while idle (timer === undefined)
    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', {
          key,
          oldValue: rawW1,
          newValue: rawW2,
          storageArea: localStorage,
        }),
      )
    })

    // Window 1 detects the concurrent overwrite and merges both tabs back into storage and itself
    expect(loadVisionState('proj', defaults).tabs.map((t) => t.id)).toEqual([
      'tab-1',
      'tab-w1',
      'tab-w2',
    ])
    expect(window1Actor.getSnapshot().context.tabs.map((t) => t.id)).toEqual([
      'tab-1',
      'tab-w1',
      'tab-w2',
    ])

    // Window 2 receives the recovered payload and converges without dropping anything or echoing
    const rawRecovered = localStorage.getItem(key)!
    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem')
    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', {
          key,
          oldValue: rawW2,
          newValue: rawRecovered,
          storageArea: localStorage,
        }),
      )
    })
    expect(window2Actor.getSnapshot().context.tabs.map((t) => t.id)).toEqual([
      'tab-1',
      'tab-w1',
      'tab-w2',
    ])
    expect(setItemSpy).not.toHaveBeenCalled()
    setItemSpy.mockRestore()

    window1.unmount()
    window2.unmount()
    window1Actor.stop()
    window2Actor.stop()
  })

  it('recovers a concurrent write when the overwriting window receives its stale StorageEvent', () => {
    const initial = createInitialState(defaults)
    const tab1 = createTab(initial.settings, {id: 'tab-1', query: '*[_type == "a"]'})
    const key = getVisionStorageKey('proj')
    const baseMeta = createNextSyncMeta([])
    const seeded = {...initial, tabs: [tab1], activeTabId: 'tab-1'}
    const rawBase = JSON.stringify({...seeded, _sync: baseMeta})
    localStorage.setItem(key, rawBase)

    const window2Actor = startActor(loadVisionState('proj', defaults))
    const window2 = renderHook(() => usePersistVisionState(window2Actor, 'proj'))

    // Window 1 wrote from baseMeta and closed before Window 2 wrote from baseMeta
    const tabW1 = createTab(seeded.settings, {id: 'tab-w1', query: '*[_type == "w1"]'})
    const w1State = {...seeded, tabs: [tab1, tabW1], activeTabId: 'tab-w1'}
    const rawW1 = JSON.stringify({...w1State, _sync: createNextSyncMeta([baseMeta])})

    // Window 2 writes tab-w2 from baseMeta (overwriting Window 1's write in localStorage)
    window2Actor.send({type: 'tab.add', tab: {id: 'tab-w2', query: '*[_type == "w2"]'}})
    vi.runOnlyPendingTimers()
    expect(loadVisionState('proj', defaults).tabs.map((t) => t.id)).toEqual(['tab-1', 'tab-w2'])

    // Window 2 then receives the stale StorageEvent from Window 1's overwritten write
    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', {
          key,
          oldValue: rawBase,
          newValue: rawW1,
          storageArea: localStorage,
        }),
      )
    })

    expect(loadVisionState('proj', defaults).tabs.map((t) => t.id)).toEqual([
      'tab-1',
      'tab-w1',
      'tab-w2',
    ])
    expect(window2Actor.getSnapshot().context.tabs.map((t) => t.id)).toEqual([
      'tab-1',
      'tab-w1',
      'tab-w2',
    ])

    window2.unmount()
    window2Actor.stop()
  })

  it('respects a legitimate remote tab close and converges same-field conflicts without ping-pong', () => {
    const initial = createInitialState(defaults)
    const tab1 = createTab(initial.settings, {id: 'tab-1', query: '*[_type == "a"]'})
    const key = getVisionStorageKey('proj')
    const baseMeta = createNextSyncMeta([])
    const seeded = {...initial, tabs: [tab1], activeTabId: 'tab-1'}
    localStorage.setItem(key, JSON.stringify({...seeded, _sync: baseMeta}))

    const window1Actor = startActor(loadVisionState('proj', defaults))
    const window1 = renderHook(() => usePersistVisionState(window1Actor, 'proj'))

    // Window 1 adds tab-w1 and saves
    window1Actor.send({type: 'tab.add', tab: {id: 'tab-w1', query: '*[_type == "w1"]'}})
    vi.runOnlyPendingTimers()
    const w1Record = readStoredVisionRecord('proj', defaults)!

    // Window 2 builds on top of Window 1's write and closes tab-w1
    const closedState = {...seeded, tabs: [tab1], activeTabId: 'tab-1'}
    const rawClosed = JSON.stringify({
      ...closedState,
      _sync: createNextSyncMeta([w1Record.meta]),
    })
    localStorage.setItem(key, rawClosed)

    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem')
    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', {
          key,
          oldValue: w1Record.raw,
          newValue: rawClosed,
          storageArea: localStorage,
        }),
      )
    })
    expect(window1Actor.getSnapshot().context.tabs.map((t) => t.id)).toEqual(['tab-1'])
    expect(setItemSpy).not.toHaveBeenCalled()

    // Now test same-field concurrent conflict: Window 1 sets query to Q1 while Window 2
    // concurrently sets the same tab's query to Q2 from the same base
    const baseBeforeConflict = readStoredVisionRecord('proj', defaults)!
    window1Actor.send({type: 'tab.setQuery', id: 'tab-1', query: 'Q1'})
    vi.runOnlyPendingTimers()
    const rawQ1 = localStorage.getItem(key)!

    const q2State = {
      ...baseBeforeConflict.state,
      tabs: [{...baseBeforeConflict.state.tabs[0], query: 'Q2'}],
    }
    const rawQ2 = JSON.stringify({
      ...q2State,
      _sync: createNextSyncMeta([baseBeforeConflict.meta]),
    })
    localStorage.setItem(key, rawQ2)

    setItemSpy.mockClear()
    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', {
          key,
          oldValue: rawQ1,
          newValue: rawQ2,
          storageArea: localStorage,
        }),
      )
    })

    // Newer write (Q2) wins without echoing a write back
    expect(window1Actor.getSnapshot().context.tabs[0].query).toBe('Q2')
    expect(setItemSpy).not.toHaveBeenCalled()
    setItemSpy.mockRestore()

    window1.unmount()
    window1Actor.stop()
  })
})
