import {act, renderHook} from '@testing-library/react'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import {createActor, createMachine} from 'xstate'

import {clearLocalStorage} from '../../util/localStorage'
import {type VisionPersistedState, type VisionTabInit} from './types'
import {createPendingEdits, type PendingEdits, usePersistVisionState} from './VisionActorContext'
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

function seedTabs(tabs: VisionTabInit[]) {
  const initial = createInitialState(defaults)
  const created = tabs.map((tab) => createTab(initial.settings, tab))
  saveVisionState('proj', {...initial, tabs: created, activeTabId: created[0].id})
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
  const cleanups: Array<() => void> = []

  function openWindow(pendingEdits?: PendingEdits) {
    const actor = startActor(loadVisionState('proj', defaults))
    const hook = renderHook(() => usePersistVisionState(actor, 'proj', pendingEdits))
    let closed = false
    const close = () => {
      if (closed) return
      closed = true
      hook.unmount()
      actor.stop()
    }
    cleanups.push(close)
    return {actor, close}
  }

  beforeEach(() => {
    localStorage.clear()
    vi.useFakeTimers()
  })

  afterEach(() => {
    while (cleanups.length > 0) cleanups.pop()!()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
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
    seedTabs([{id: 'tab-1', query: '*[_type == "movie"]'}])
    const window1 = openWindow()
    const window2 = openWindow()

    // Window 2 creates two new tabs with queries and persists them
    window2.actor.send({type: 'tab.add', tab: {id: 'tab-2', query: '*[_type == "person"]'}})
    window2.actor.send({type: 'tab.add', tab: {id: 'tab-3', query: '*[_type == "screening"]'}})
    vi.runOnlyPendingTimers()

    // Window 1 edits its first tab and closes before its debounce fires
    window1.actor.send({
      type: 'tab.setQuery',
      id: 'tab-1',
      query: '*[_type == "movie"]{title, releaseDate}',
    })
    window1.close()
    window2.close()

    const reloaded = loadVisionState('proj', defaults)
    expect(reloaded.tabs.map((t) => ({id: t.id, query: t.query}))).toEqual([
      {id: 'tab-1', query: '*[_type == "movie"]{title, releaseDate}'},
      {id: 'tab-2', query: '*[_type == "person"]'},
      {id: 'tab-3', query: '*[_type == "screening"]'},
    ])
  })

  it('keeps a tab closed in another window closed when this window writes later', () => {
    seedTabs([
      {id: 'tab-1', query: '*[_type == "a"]'},
      {id: 'tab-2', query: '*[_type == "b"]'},
      {id: 'tab-3', query: '*[_type == "c"]'},
    ])
    const window1 = openWindow()
    const window2 = openWindow()

    window2.actor.send({type: 'tab.close', id: 'tab-2'})
    vi.runOnlyPendingTimers()

    window1.actor.send({type: 'tab.setQuery', id: 'tab-1', query: '*[_type == "a"]{title}'})
    vi.runOnlyPendingTimers()

    const reloaded = loadVisionState('proj', defaults)
    expect(reloaded.tabs.map((t) => t.id)).toEqual(['tab-1', 'tab-3'])
    expect(reloaded.tabs[0].query).toBe('*[_type == "a"]{title}')
    expect(reloaded.closedTabs.map((entry) => entry.tab.id)).toEqual(['tab-2'])
    expect(window1.actor.getSnapshot().context.tabs.map((t) => t.id)).toEqual(['tab-1', 'tab-3'])
  })

  it('does not let a window that did not change its view overwrite the layout another window stored', () => {
    seedTabs([
      {id: 'tab-1', query: '*[_type == "a"]'},
      {id: 'tab-2', query: '*[_type == "b"]'},
    ])
    const window1 = openWindow()
    const window2 = openWindow()

    window1.actor.send({type: 'tab.select', id: 'tab-2'})
    window1.actor.send({type: 'sidebar.toggle'})
    vi.runOnlyPendingTimers()
    const window1View = selectPersistedState(window1.actor.getSnapshot())

    // Window 2 edits tab-2 without changing its view, including a second save after seeing window 1
    window2.actor.send({type: 'tab.setQuery', id: 'tab-2', query: '*[_type == "b"]{title}'})
    vi.runOnlyPendingTimers()
    window2.actor.send({type: 'tab.setQuery', id: 'tab-2', query: '*[_type == "b"]{_id}'})
    vi.runOnlyPendingTimers()

    const stored = loadVisionState('proj', defaults)
    expect(stored.tabs[1].query).toBe('*[_type == "b"]{_id}')
    expect(stored.activeTabId).toBe(window1View.activeTabId)
    expect(stored.sidebar).toEqual(window1View.sidebar)
    expect(stored.panels).toEqual(window1View.panels)
    expect(window2.actor.getSnapshot().context.activeTabId).toBe('tab-1')

    // Closing window 2's active tab in window 1 forces window 2 onto a neighbor without making
    // later edits in window 2 overwrite window 1's active tab
    window1.actor.send({type: 'tab.add', tab: {id: 'tab-3', query: '*[_type == "c"]'}})
    window1.actor.send({type: 'tab.close', id: 'tab-1'})
    vi.runOnlyPendingTimers()
    window2.actor.send({type: 'tab.setQuery', id: 'tab-2', query: '*[_type == "b"]{name}'})
    vi.runOnlyPendingTimers()
    window2.actor.send({type: 'tab.setQuery', id: 'tab-2', query: '*[_type == "b"]{slug}'})
    vi.runOnlyPendingTimers()
    expect(window2.actor.getSnapshot().context.activeTabId).toBe('tab-2')
    expect(loadVisionState('proj', defaults).activeTabId).toBe('tab-3')
  })

  it('writes through navigator.locks and cancels queued lock writes on clear or pagehide', () => {
    seedTabs([{id: 'tab-1', query: '*[_type == "a"]'}])
    const granted = stubLocks()
    const key = getVisionStorageKey('proj')
    const window1 = openWindow()
    const window2 = openWindow()

    window1.actor.send({type: 'tab.add', tab: {id: 'tab-2', query: '*[_type == "b"]'}})
    window2.actor.send({type: 'tab.add', tab: {id: 'tab-3', query: '*[_type == "c"]'}})
    vi.runOnlyPendingTimers()
    expect(granted.map((lock) => lock.name)).toEqual([key, key])
    expect(loadVisionState('proj', defaults).tabs.map((t) => t.id)).toEqual(['tab-1'])

    granted.splice(0).forEach((lock) => lock.callback())
    expect(loadVisionState('proj', defaults).tabs.map((t) => t.id)).toEqual([
      'tab-1',
      'tab-2',
      'tab-3',
    ])

    // A queued lock write flushes synchronously on pagehide and does not write again when granted
    window1.actor.send({type: 'tab.add', tab: {id: 'tab-4', query: '*[_type == "d"]'}})
    vi.runOnlyPendingTimers()
    expect(granted).toHaveLength(1)
    act(() => {
      window.dispatchEvent(new PageTransitionEvent('pagehide'))
    })
    expect(loadVisionState('proj', defaults).tabs.map((t) => t.id)).toContain('tab-4')
    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem')
    granted.splice(0).forEach((lock) => lock.callback())
    expect(setItemSpy).not.toHaveBeenCalled()
    setItemSpy.mockRestore()

    // A remote clear cancels a queued lock write so cleared state is not restored
    window1.actor.send({type: 'tab.add', tab: {id: 'tab-5', query: '*[_type == "e"]'}})
    vi.runOnlyPendingTimers()
    const oldValue = localStorage.getItem(key)
    localStorage.removeItem(key)
    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', {key, oldValue, newValue: null, storageArea: localStorage}),
      )
    })
    granted.splice(0).forEach((lock) => lock.callback())
    expect(localStorage.getItem(key)).toBeNull()
  })

  it('syncs live storage events without losing unsaved local edits or switching active tabs', () => {
    seedTabs([{id: 'tab-1', query: '*[_type == "a"]'}])
    const pendingEdits = createPendingEdits()
    const window1 = openWindow(pendingEdits)
    const window2 = openWindow()

    const key = getVisionStorageKey('proj')
    const oldValue = localStorage.getItem(key)
    window2.actor.send({type: 'tab.add', tab: {id: 'tab-2', query: '*[_type == "b"]'}})
    vi.runOnlyPendingTimers()
    const newValue = localStorage.getItem(key)

    // Window 1 has an unsaved tab when window 2's storage event arrives
    window1.actor.send({type: 'tab.add', tab: {id: 'tab-3', query: '*[_type == "c"]'}})
    window1.actor.send({type: 'tab.select', id: 'tab-1'})
    window1.actor.send({type: 'sidebar.toggle'})
    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', {key, oldValue, newValue, storageArea: localStorage}),
      )
    })
    expect(window1.actor.getSnapshot().context.activeTabId).toBe('tab-1')
    vi.runOnlyPendingTimers()
    expect(
      loadVisionState('proj', defaults)
        .tabs.map((t) => t.id)
        .toSorted(),
    ).toEqual(['tab-1', 'tab-2', 'tab-3'])
    // The view change it had not saved is saved too
    expect(loadVisionState('proj', defaults).sidebar.expanded).toBe(true)

    // A delayed storage event from before window 1's save is ignored rather than reverting tab-3
    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', {key, oldValue, newValue, storageArea: localStorage}),
      )
    })
    expect(
      window1.actor
        .getSnapshot()
        .context.tabs.map((t) => t.id)
        .toSorted(),
    ).toEqual(['tab-1', 'tab-2', 'tab-3'])
  })

  it('writes without the lock when the lock request is rejected', async () => {
    vi.stubGlobal('navigator', {
      locks: {request: () => Promise.reject(new DOMException('denied', 'SecurityError'))},
    })
    seedTabs([{id: 'tab-1', query: '*[_type == "a"]'}])
    const {actor} = openWindow()
    actor.send({type: 'tab.setQuery', id: 'tab-1', query: '*[_type == "a"]{title}'})
    vi.runOnlyPendingTimers()
    await vi.waitFor(() =>
      expect(loadVisionState('proj', defaults).tabs[0].query).toBe('*[_type == "a"]{title}'),
    )
  })

  it('ignores storage events without valid tabs', () => {
    seedTabs([{id: 'tab-1', query: '*[_type == "a"]'}])
    const {actor} = openWindow()
    const key = getVisionStorageKey('proj')
    const newValue = JSON.stringify({version: 1, tabs: []})
    localStorage.setItem(key, newValue)
    act(() => {
      window.dispatchEvent(new StorageEvent('storage', {key, newValue, storageArea: localStorage}))
    })
    expect(actor.getSnapshot().context.tabs.map((t) => t.query)).toEqual(['*[_type == "a"]'])
  })

  it('does not let a fallback active tab overwrite the one another window stored', () => {
    seedTabs([
      {id: 'tab-1', query: '*[_type == "a"]'},
      {id: 'tab-2', query: '*[_type == "b"]'},
      {id: 'tab-3', query: '*[_type == "c"]'},
    ])
    const {actor} = openWindow()
    // Unsaved view change, so the stored active tab is not this window's yet
    actor.send({type: 'sidebar.toggle'})

    const loaded = loadVisionState('proj', defaults)
    const key = getVisionStorageKey('proj')
    saveVisionState('proj', {
      ...loaded,
      tabs: loaded.tabs.filter((tab) => tab.id !== 'tab-1'),
      activeTabId: 'tab-3',
    })
    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', {
          key,
          newValue: localStorage.getItem(key),
          storageArea: localStorage,
        }),
      )
    })
    expect(actor.getSnapshot().context.activeTabId).toBe('tab-2')
    vi.runOnlyPendingTimers()

    const stored = loadVisionState('proj', defaults)
    expect(stored.activeTabId).toBe('tab-3')
    expect(stored.sidebar.expanded).toBe(true)
  })

  it('keeps a tab another window added between this window loading and mounting', () => {
    seedTabs([{id: 'tab-1', query: '*[_type == "a"]'}])
    const actor = startActor(loadVisionState('proj', defaults))
    const loaded = loadVisionState('proj', defaults)
    saveVisionState('proj', {
      ...loaded,
      tabs: [...loaded.tabs, createTab(loaded.settings, {id: 'tab-2', query: '*[_type == "b"]'})],
    })
    const hook = renderHook(() => usePersistVisionState(actor, 'proj'))
    cleanups.push(() => {
      hook.unmount()
      actor.stop()
    })

    actor.send({type: 'tab.setQuery', id: 'tab-1', query: '*[_type == "a"]{title}'})
    vi.runOnlyPendingTimers()

    const stored = loadVisionState('proj', defaults)
    expect(stored.tabs.map((t) => t.id)).toEqual(['tab-1', 'tab-2'])
    expect(stored.tabs[0].query).toBe('*[_type == "a"]{title}')
  })

  it('re-reads storage when the page is restored from the back-forward cache', () => {
    seedTabs([{id: 'tab-1', query: '*[_type == "a"]'}])
    const {actor} = openWindow()
    const loaded = loadVisionState('proj', defaults)
    saveVisionState('proj', {
      ...loaded,
      tabs: [...loaded.tabs, createTab(loaded.settings, {id: 'tab-2', query: '*[_type == "b"]'})],
    })

    act(() => {
      window.dispatchEvent(new PageTransitionEvent('pageshow', {persisted: false}))
    })
    expect(actor.getSnapshot().context.tabs.map((tab) => tab.id)).toEqual(['tab-1'])

    act(() => {
      window.dispatchEvent(new PageTransitionEvent('pageshow', {persisted: true}))
    })
    expect(actor.getSnapshot().context.tabs.map((tab) => tab.id)).toEqual(['tab-1', 'tab-2'])
  })

  it('skips no-op pagehide flushes and re-reads storage right before writing on pagehide', () => {
    seedTabs([{id: 'tab-1', query: '*[_type == "a"]'}])
    const pendingEdits = createPendingEdits()
    const window1 = openWindow(pendingEdits)
    const window2 = openWindow()

    // Nothing pending, and an edit reverted back to base, both skip setItem on pagehide
    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem')
    act(() => {
      window.dispatchEvent(new PageTransitionEvent('pagehide'))
    })
    window1.actor.send({type: 'tab.setQuery', id: 'tab-1', query: '*[_type == "tmp"]'})
    window1.actor.send({type: 'tab.setQuery', id: 'tab-1', query: '*[_type == "a"]'})
    act(() => {
      window.dispatchEvent(new PageTransitionEvent('pagehide'))
    })
    expect(setItemSpy).not.toHaveBeenCalled()
    setItemSpy.mockRestore()

    // Simulate another window committing tab-2 while window 1 is merging its pagehide flush
    const key = getVisionStorageKey('proj')
    window2.actor.send({type: 'tab.add', tab: {id: 'tab-2', query: '*[_type == "b"]'}})
    const concurrentState = selectPersistedState(window2.actor.getSnapshot())
    const realGetItem = Storage.prototype.getItem
    let reads = 0
    const getItemSpy = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(function (
      this: Storage,
      k: string,
    ) {
      const value = realGetItem.call(this, k)
      if (k === key && ++reads === 1) {
        saveVisionState('proj', concurrentState)
      }
      return value
    })

    const unregister = pendingEdits.register(() =>
      window1.actor.send({type: 'tab.setParams', id: 'tab-1', rawParams: '{"id": "42"}'}),
    )
    act(() => {
      window.dispatchEvent(new PageTransitionEvent('pagehide'))
    })
    unregister()
    getItemSpy.mockRestore()

    const stored = loadVisionState('proj', defaults)
    expect(stored.tabs.map((t) => t.id)).toEqual(['tab-1', 'tab-2'])
    expect(stored.tabs[0].rawParams).toBe('{"id": "42"}')
  })
})
