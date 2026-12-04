import {act, renderHook} from '@testing-library/react'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import {createActor, createMachine} from 'xstate'

import {clearLocalStorage} from '../../util/localStorage'
import {type VisionPersistedState} from './types'
import {createPendingEdits, usePersistVisionState} from './VisionActorContext'
import {selectPersistedState, visionMachine} from './visionMachine'
import {
  createInitialState,
  createTab,
  getVisionStorageKey,
  loadVisionState,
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

function stubLocks() {
  const granted: Array<{name: string; callback: () => void}> = []
  vi.stubGlobal('navigator', {
    locks: {
      request: (name: string, callback: () => void) => {
        granted.push({name, callback})
        return Promise.resolve()
      },
    },
  })
  return granted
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

  it('does not let a window that did not change its view overwrite the layout another window stored', () => {
    const initial = createInitialState(defaults)
    const tab1 = createTab(initial.settings, {id: 'tab-1', query: '*[_type == "a"]'})
    const tab2 = createTab(initial.settings, {id: 'tab-2', query: '*[_type == "b"]'})
    saveVisionState('proj', {...initial, tabs: [tab1, tab2], activeTabId: 'tab-1'})

    const window1Actor = startActor(loadVisionState('proj', defaults))
    const window2Actor = startActor(loadVisionState('proj', defaults))
    const window1 = renderHook(() => usePersistVisionState(window1Actor, 'proj'))
    const window2 = renderHook(() => usePersistVisionState(window2Actor, 'proj'))

    // Window 1 moves to the second tab and opens the sidebar, and its write is stored
    window1Actor.send({type: 'tab.select', id: 'tab-2'})
    window1Actor.send({type: 'sidebar.toggle'})
    vi.runOnlyPendingTimers()
    const window1View = selectPersistedState(window1Actor.getSnapshot())

    // Window 2 edits tabs without changing its view, so saving must not put its view back,
    // including on a later save after it has seen window 1's view
    window2Actor.send({type: 'tab.setQuery', id: 'tab-1', query: '*[_type == "a"]{title}'})
    vi.runOnlyPendingTimers()
    window2Actor.send({type: 'tab.setQuery', id: 'tab-1', query: '*[_type == "a"]{_id}'})
    vi.runOnlyPendingTimers()

    const stored = loadVisionState('proj', defaults)
    expect(stored.tabs[0].query).toBe('*[_type == "a"]{_id}')
    expect(stored.activeTabId).toBe(window1View.activeTabId)
    expect(stored.sidebar).toEqual(window1View.sidebar)
    expect(stored.panels).toEqual(window1View.panels)
    // Each window keeps the view it has
    expect(window2Actor.getSnapshot().context.activeTabId).toBe('tab-1')

    window1.unmount()
    window2.unmount()
    window1Actor.stop()
    window2Actor.stop()
  })

  it('writes through navigator.locks, reading what is stored when the lock is granted', () => {
    const initial = createInitialState(defaults)
    const tab1 = createTab(initial.settings, {id: 'tab-1', query: '*[_type == "a"]'})
    saveVisionState('proj', {...initial, tabs: [tab1], activeTabId: 'tab-1'})

    const granted = stubLocks()

    try {
      const window1Actor = startActor(loadVisionState('proj', defaults))
      const window2Actor = startActor(loadVisionState('proj', defaults))
      const window1 = renderHook(() => usePersistVisionState(window1Actor, 'proj'))
      const window2 = renderHook(() => usePersistVisionState(window2Actor, 'proj'))

      window1Actor.send({type: 'tab.add', tab: {id: 'tab-2', query: '*[_type == "b"]'}})
      window2Actor.send({type: 'tab.add', tab: {id: 'tab-3', query: '*[_type == "c"]'}})
      vi.runOnlyPendingTimers()
      expect(granted.map((lock) => lock.name)).toEqual([
        getVisionStorageKey('proj'),
        getVisionStorageKey('proj'),
      ])
      // Nothing is written until the locks are granted
      expect(loadVisionState('proj', defaults).tabs.map((t) => t.id)).toEqual(['tab-1'])

      granted.forEach((lock) => lock.callback())
      expect(loadVisionState('proj', defaults).tabs.map((t) => t.id)).toEqual([
        'tab-1',
        'tab-2',
        'tab-3',
      ])

      window1.unmount()
      window2.unmount()
      window1Actor.stop()
      window2Actor.stop()
    } finally {
      vi.unstubAllGlobals()
    }
  })

  it('keeps edits a window has not saved when a storage event from another window arrives', () => {
    const initial = createInitialState(defaults)
    const tab1 = createTab(initial.settings, {id: 'tab-1', query: '*[_type == "a"]'})
    saveVisionState('proj', {...initial, tabs: [tab1], activeTabId: 'tab-1'})

    const window1Actor = startActor(loadVisionState('proj', defaults))
    const window2Actor = startActor(loadVisionState('proj', defaults))
    const window1 = renderHook(() => usePersistVisionState(window1Actor, 'proj'))
    const window2 = renderHook(() => usePersistVisionState(window2Actor, 'proj'))

    const key = getVisionStorageKey('proj')
    const oldValue = localStorage.getItem(key)
    window2Actor.send({type: 'tab.add', tab: {id: 'tab-2', query: '*[_type == "b"]'}})
    vi.runOnlyPendingTimers()
    const newValue = localStorage.getItem(key)

    // Window 1 has a new tab it has not saved when window 2's write reaches it
    window1Actor.send({type: 'tab.add', tab: {id: 'tab-3', query: '*[_type == "c"]'}})
    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', {key, oldValue, newValue, storageArea: localStorage}),
      )
    })
    vi.runOnlyPendingTimers()

    expect(
      loadVisionState('proj', defaults)
        .tabs.map((t) => t.id)
        .toSorted(),
    ).toEqual(['tab-1', 'tab-2', 'tab-3'])

    window1.unmount()
    window2.unmount()
    window1Actor.stop()
    window2Actor.stop()
  })

  it('does not write a queued lock write after the storage was cleared in another window', () => {
    const initial = createInitialState(defaults)
    const tab1 = createTab(initial.settings, {id: 'tab-1', query: '*[_type == "a"]'})
    saveVisionState('proj', {...initial, tabs: [tab1], activeTabId: 'tab-1'})
    const granted = stubLocks()

    try {
      const actor = startActor(loadVisionState('proj', defaults))
      const hook = renderHook(() => usePersistVisionState(actor, 'proj'))
      const key = getVisionStorageKey('proj')

      actor.send({type: 'tab.add', tab: {id: 'tab-2', query: '*[_type == "b"]'}})
      vi.runOnlyPendingTimers()
      expect(granted).toHaveLength(1)

      const oldValue = localStorage.getItem(key)
      localStorage.removeItem(key)
      act(() => {
        window.dispatchEvent(
          new StorageEvent('storage', {key, oldValue, newValue: null, storageArea: localStorage}),
        )
      })
      granted.forEach((lock) => lock.callback())

      expect(localStorage.getItem(key)).toBeNull()

      hook.unmount()
      actor.stop()
    } finally {
      vi.unstubAllGlobals()
    }
  })

  it('flushes a queued lock write right away on pagehide', () => {
    const initial = createInitialState(defaults)
    const tab1 = createTab(initial.settings, {id: 'tab-1', query: '*[_type == "a"]'})
    saveVisionState('proj', {...initial, tabs: [tab1], activeTabId: 'tab-1'})
    const granted = stubLocks()

    try {
      const actor = startActor(loadVisionState('proj', defaults))
      const hook = renderHook(() => usePersistVisionState(actor, 'proj'))

      actor.send({type: 'tab.add', tab: {id: 'tab-2', query: '*[_type == "b"]'}})
      vi.runOnlyPendingTimers()
      expect(granted).toHaveLength(1)
      expect(loadVisionState('proj', defaults).tabs.map((t) => t.id)).toEqual(['tab-1'])

      act(() => {
        window.dispatchEvent(new PageTransitionEvent('pagehide'))
      })
      expect(loadVisionState('proj', defaults).tabs.map((t) => t.id)).toEqual(['tab-1', 'tab-2'])

      const setItemSpy = vi.spyOn(Storage.prototype, 'setItem')
      granted.forEach((lock) => lock.callback())
      expect(setItemSpy).not.toHaveBeenCalled()
      setItemSpy.mockRestore()

      hook.unmount()
      actor.stop()
    } finally {
      vi.unstubAllGlobals()
    }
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

  it('ignores stale storage events that arrive after this window saved a newer state', () => {
    const initial = createInitialState(defaults)
    const tab1 = createTab(initial.settings, {id: 'tab-1', query: '*[_type == "a"]'})
    saveVisionState('proj', {...initial, tabs: [tab1], activeTabId: 'tab-1'})

    const window1Actor = startActor(loadVisionState('proj', defaults))
    const window2Actor = startActor(loadVisionState('proj', defaults))
    const window1 = renderHook(() => usePersistVisionState(window1Actor, 'proj'))
    const window2 = renderHook(() => usePersistVisionState(window2Actor, 'proj'))

    const key = getVisionStorageKey('proj')
    const initialRaw = localStorage.getItem(key)

    // Window 2 writes S1 (adds tab-2), queuing a storage event with S1 for window 1
    window2Actor.send({type: 'tab.add', tab: {id: 'tab-2', query: '*[_type == "b"]'}})
    vi.runOnlyPendingTimers()
    const staleRaw = localStorage.getItem(key)

    // Before that event is delivered, window 1 edits tab-1, adds tab-3, and saves merged S2
    window1Actor.send({type: 'tab.setQuery', id: 'tab-1', query: '*[_type == "a"]{title}'})
    window1Actor.send({type: 'tab.add', tab: {id: 'tab-3', query: '*[_type == "c"]'}})
    vi.runOnlyPendingTimers()

    expect(window1Actor.getSnapshot().context.tabs.map((t) => t.id)).toEqual([
      'tab-1',
      'tab-2',
      'tab-3',
    ])

    // The delayed storage event for S1 now arrives in window 1: it must not revert S2
    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', {
          key,
          oldValue: initialRaw,
          newValue: staleRaw,
          storageArea: localStorage,
        }),
      )
    })

    expect(
      window1Actor.getSnapshot().context.tabs.map((t) => ({id: t.id, query: t.query})),
    ).toEqual([
      {id: 'tab-1', query: '*[_type == "a"]{title}'},
      {id: 'tab-2', query: '*[_type == "b"]'},
      {id: 'tab-3', query: '*[_type == "c"]'},
    ])

    // A delayed clear event arriving after window 1 already saved state must also be ignored
    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', {
          key,
          oldValue: staleRaw,
          newValue: null,
          storageArea: localStorage,
        }),
      )
      window.dispatchEvent(
        new StorageEvent('storage', {
          key: null,
          oldValue: null,
          newValue: null,
          storageArea: localStorage,
        }),
      )
    })

    expect(window1Actor.getSnapshot().context.tabs.map((t) => t.id)).toEqual([
      'tab-1',
      'tab-2',
      'tab-3',
    ])

    window1.unmount()
    window2.unmount()
    window1Actor.stop()
    window2Actor.stop()
  })
})
