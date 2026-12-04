import {useSelector} from '@xstate/react'
import {dequal} from 'dequal/lite'
import {createContext, use, useLayoutEffect} from 'react'

import {type useSavedQueries} from '../../hooks/useSavedQueries'
import {getStorage, onLocalStorageCleared} from '../../util/localStorage'
import {type VisionPersistedState, type VisionTabDrawer} from './types'
import {selectPersistedState, type VisionActorRef, type VisionSnapshot} from './visionMachine'
import {
  getVisionStorageKey,
  mergeVisionState,
  parseVisionState,
  readStoredVisionState,
  saveVisionState,
} from './visionStorage'

const PERSIST_DEBOUNCE_MS = 200

export const VisionActorContext = createContext<VisionActorRef | null>(null)

export function useVisionActor(): VisionActorRef {
  const actorRef = use(VisionActorContext)
  if (!actorRef) {
    throw new Error('useVisionActor must be used within a VisionActorContext provider')
  }
  return actorRef
}

export function useVisionSelector<T>(
  selector: (snapshot: VisionSnapshot) => T,
  compare?: (a: T, b: T) => boolean,
): T {
  return useSelector(useVisionActor(), selector, compare)
}

/**
 * How the tool lays itself out for the available width: two columns, request stacked above
 * response, or a single column with a switch between the two (phones).
 */
export type VisionLayout = 'columns' | 'stacked' | 'mobile'

export interface VisionExperience {
  layout: VisionLayout
}

export const VisionExperienceContext = createContext<VisionExperience | null>(null)

export function useVisionExperience(): VisionExperience {
  const experience = use(VisionExperienceContext)
  if (!experience) {
    throw new Error('useVisionExperience must be used within a VisionExperienceContext provider')
  }
  return experience
}

/**
 * Edits still waiting in an editor debounce (params edits reach the machine debounced). The
 * mounted tab registers how to commit them, and an action that reads the tab from the machine
 * commits first, so it sees what the editors show: Run, Export and Share in the tab's menu, and
 * closing the tab from the tab strip, which has no other way to reach the tab's debounce.
 */
export interface PendingEdits {
  /** Registers a commit for the mounted tab's pending edits; returns the unregister */
  register: (commit: () => void) => () => void
  /** Commits every pending edit registered right now */
  commit: () => void
}

export function createPendingEdits(): PendingEdits {
  const commits = new Set<() => void>()
  return {
    register: (commit) => {
      commits.add(commit)
      return () => {
        commits.delete(commit)
      }
    },
    commit: () => {
      for (const commit of commits) commit()
    },
  }
}

export const PendingEditsContext = createContext<PendingEdits | null>(null)

export function usePendingEdits(): PendingEdits {
  const pendingEdits = use(PendingEditsContext)
  if (!pendingEdits) {
    throw new Error('usePendingEdits must be used within a PendingEditsContext provider')
  }
  return pendingEdits
}

export type SavedQueriesApi = ReturnType<typeof useSavedQueries>

/** One saved queries subscription for the whole tool, shared by the menu and the drawer */
export const SavedQueriesContext = createContext<SavedQueriesApi | null>(null)

export function useSavedQueriesApi(): SavedQueriesApi {
  const api = use(SavedQueriesContext)
  if (!api) {
    throw new Error('useSavedQueriesApi must be used within a SavedQueriesContext provider')
  }
  return api
}

/**
 * Where the open drawer shows one of the active tab's tools (`VisionTabDrawer`): the tab renders
 * the tool into the element, from where it has everything the tool needs, and the drawer shows the
 * element. The element outlives the drawer, so the tool is already in it when the drawer comes in
 * and still in it as the drawer leaves, in the transition that moves the drawer.
 */
export interface TabDrawerSlot {
  element: HTMLElement
  /** The tool the drawer shows, which follows the drawer as it shows rather than the machine */
  drawer: VisionTabDrawer | null
}

export const TabDrawerSlotContext = createContext<TabDrawerSlot | null>(null)

export function useTabDrawerSlot(): TabDrawerSlot {
  const slot = use(TabDrawerSlotContext)
  if (!slot) {
    throw new Error('useTabDrawerSlot must be used within a TabDrawerSlotContext provider')
  }
  return slot
}

/**
 * The state this window last saw, with its own view (active tab, layout) in place of the stored
 * one: a view this window never changed must not count as an edit that overwrites the view
 * another window stored
 */
function withLocalView(
  state: VisionPersistedState,
  local: VisionPersistedState,
): VisionPersistedState {
  return {
    ...state,
    activeTabId: local.activeTabId,
    sidebar: local.sidebar,
    panels: local.panels,
  }
}

/**
 * Syncs the persisted slice of the root actor with `localStorage`: writes are debounced, merged
 * three-way against what other windows wrote since the last sync, and flushed on unmount or
 * `pagehide`; `storage` events apply remote updates without switching this window's active tab.
 * A write still pending when the storage is cleared is dropped instead, since flushing it would
 * put the state that was just cleared straight back.
 */
export function usePersistVisionState(
  actorRef: VisionActorRef,
  projectId: string,
  pendingEdits?: PendingEdits,
): void {
  // A layout effect, so the subscription exists before the passive effects of the first commit
  // run: those of the tool's children run before this component's own, and a change one of them
  // makes as the tool mounts (opening a request linked from the URL) would otherwise not be saved
  useLayoutEffect(() => {
    const {defaults} = actorRef.getSnapshot().context
    const storageKey = getVisionStorageKey(projectId)
    const initialStored = readStoredVisionState(projectId, defaults)
    let hasStoredTabs = initialStored !== null && initialStored.tabs.length > 0
    let lastLocal = selectPersistedState(actorRef.getSnapshot())
    let base = initialStored ? withLocalView(initialStored, lastLocal) : lastLocal
    let timer: ReturnType<typeof setTimeout> | undefined
    let queuedWrite: {cancelled: boolean} | undefined
    let syncing = false

    const dropPendingWrite = () => {
      clearTimeout(timer)
      timer = undefined
      if (queuedWrite) {
        queuedWrite.cancelled = true
        queuedWrite = undefined
      }
    }

    const hasPendingWrite = () => timer !== undefined || queuedWrite !== undefined

    const syncActor = (state: VisionPersistedState) => {
      syncing = true
      actorRef.send({type: 'storage.sync', state})
      syncing = false
      lastLocal = selectPersistedState(actorRef.getSnapshot())
    }

    const writeNow = (local: VisionPersistedState, syncBack: boolean) => {
      const stored = readStoredVisionState(projectId, defaults)
      const next = stored ? mergeVisionState(base, stored, local) : local
      saveVisionState(projectId, next)
      hasStoredTabs = true
      base = withLocalView(next, local)
      if (syncBack && stored && !dequal(next, local)) {
        syncActor(next)
      }
    }

    const writeExclusive = (write: () => void) => {
      if (typeof navigator === 'undefined' || !navigator.locks) {
        write()
        return
      }
      // Read, merge and write as one step, so a window cannot save over a write another window
      // made between this window's read and its write
      const request = {cancelled: false}
      queuedWrite = request
      void navigator.locks.request(storageKey, () => {
        if (queuedWrite === request) queuedWrite = undefined
        if (!request.cancelled) write()
      })
    }

    const subscription = actorRef.subscribe((snapshot) => {
      if (syncing) return
      const nextLocal = selectPersistedState(snapshot)
      if (hasStoredTabs && dequal(nextLocal, lastLocal)) return
      lastLocal = nextLocal
      dropPendingWrite()
      timer = setTimeout(() => {
        timer = undefined
        writeExclusive(() => writeNow(selectPersistedState(actorRef.getSnapshot()), true))
      }, PERSIST_DEBOUNCE_MS)
    })

    const unsubscribeClear = onLocalStorageCleared(() => {
      dropPendingWrite()
      hasStoredTabs = false
      lastLocal = selectPersistedState(actorRef.getSnapshot())
      base = lastLocal
    })

    const handleStorage = (event: StorageEvent) => {
      const storage = getStorage()
      if (!storage || event.storageArea !== storage) return
      if (event.key !== null && event.key !== storageKey) return
      // Storage events arrive asynchronously: skip snapshots already superseded in storage
      if (storage.getItem(storageKey) !== event.newValue) return

      if (event.newValue === null) {
        dropPendingWrite()
        hasStoredTabs = false
        syncing = true
        actorRef.send({type: 'storage.clear', remote: true})
        syncing = false
        lastLocal = selectPersistedState(actorRef.getSnapshot())
        base = lastLocal
        return
      }

      const incoming = parseVisionState(event.newValue, defaults)
      if (!incoming) return

      hasStoredTabs = true
      pendingEdits?.commit()
      const currentLocal = selectPersistedState(actorRef.getSnapshot())
      const nextState = mergeVisionState(base, incoming, currentLocal)
      // What is stored, not the merge: edits this window has yet to save must still read as
      // edits against `base` when it writes them
      base = withLocalView(incoming, currentLocal)
      syncActor(nextState)
    }

    const handlePageHide = () => {
      pendingEdits?.commit()
      if (!hasPendingWrite()) return
      // The page may be gone before a lock is granted, so this one writes right away
      dropPendingWrite()
      writeNow(selectPersistedState(actorRef.getSnapshot()), true)
    }
    window.addEventListener('storage', handleStorage)
    window.addEventListener('pagehide', handlePageHide)

    return () => {
      window.removeEventListener('storage', handleStorage)
      window.removeEventListener('pagehide', handlePageHide)
      // Leaving the tool within the debounce window must not lose the last edit
      pendingEdits?.commit()
      if (hasPendingWrite()) {
        dropPendingWrite()
        writeExclusive(() => writeNow(selectPersistedState(actorRef.getSnapshot()), false))
      }
      subscription.unsubscribe()
      unsubscribeClear()
    }
  }, [actorRef, pendingEdits, projectId])
}
