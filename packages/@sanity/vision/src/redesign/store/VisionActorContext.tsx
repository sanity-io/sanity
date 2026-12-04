import {useSelector} from '@xstate/react'
import {dequal} from 'dequal/lite'
import {createContext, use, useLayoutEffect} from 'react'

import {type useSavedQueries} from '../../hooks/useSavedQueries'
import {getStorage, onLocalStorageCleared} from '../../util/localStorage'
import {type VisionPersistedState, type VisionTabDrawer} from './types'
import {selectPersistedState, type VisionActorRef, type VisionSnapshot} from './visionMachine'
import {
  compareAndSaveVisionState,
  createNextSyncMeta,
  getVisionStorageKey,
  hasWriteInLineage,
  MAX_ANCESTOR_WRITE_IDS,
  mergeVisionState,
  parseVisionStateRecord,
  readStoredVisionRecord,
  type StoredVisionRecord,
  type VisionStorageMeta,
} from './visionStorage'

const PERSIST_DEBOUNCE_MS = 200
const MAX_WRITE_ATTEMPTS = 5

interface UnackedWrite {
  writeId: string
  base: VisionPersistedState
  state: VisionPersistedState
}

/**
 * Replaces the window-local view fields (`activeTabId`, `sidebar`, `panels`) on `state` with
 * `view`'s, since `storage.sync` intentionally keeps each window's own active tab and chrome.
 */
function withViewState(
  state: VisionPersistedState,
  view: VisionPersistedState,
): VisionPersistedState {
  return {
    ...state,
    activeTabId: view.activeTabId,
    sidebar: view.sidebar,
    panels: view.panels,
  }
}

/**
 * Updates `base` after applying a remote state while this window still has a pending write:
 * shared fields advance to `remote`, while view fields keep `previousBase` so pending local view
 * edits stay detectable and untouched view fields do not overwrite `remote` (except when
 * `storage.sync` had to fall back `activeTabId` because the active tab was closed remotely).
 */
function withPendingViewBase(
  remote: VisionPersistedState,
  previousBase: VisionPersistedState,
  beforeSync: VisionPersistedState,
  afterSync: VisionPersistedState,
): VisionPersistedState {
  return {
    ...remote,
    activeTabId:
      afterSync.activeTabId !== beforeSync.activeTabId
        ? afterSync.activeTabId
        : previousBase.activeTabId,
    sidebar: previousBase.sidebar,
    panels: previousBase.panels,
  }
}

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
    const initialRecord = readStoredVisionRecord(projectId, defaults)
    let hasStoredTabs = initialRecord !== null && initialRecord.state.tabs.length > 0
    let lastLocal = selectPersistedState(actorRef.getSnapshot())
    let base = initialRecord ? withViewState(initialRecord.state, lastLocal) : lastLocal
    let unackedWrites: UnackedWrite[] = []
    let timer: ReturnType<typeof setTimeout> | undefined
    let syncing = false

    const dropPendingWrite = () => {
      clearTimeout(timer)
      timer = undefined
    }

    const syncActor = (state: VisionPersistedState) => {
      syncing = true
      actorRef.send({type: 'storage.sync', state})
      syncing = false
      lastLocal = selectPersistedState(actorRef.getSnapshot())
    }

    const syncSharedState = (state: VisionPersistedState, local: VisionPersistedState) => {
      if (!dequal(withViewState(state, local), local)) {
        syncActor(state)
      }
    }

    const ensureNonEmptyTabs = (record: StoredVisionRecord): VisionPersistedState => {
      if (record.state.tabs.length > 0) return record.state
      return parseVisionStateRecord(record.raw, defaults)?.state ?? record.state
    }

    const findUnackedSegment = (meta: VisionStorageMeta): UnackedWrite[] => {
      let lastAckIndex = -1
      for (let i = unackedWrites.length - 1; i >= 0; i--) {
        if (hasWriteInLineage(meta, unackedWrites[i].writeId)) {
          lastAckIndex = i
          break
        }
      }
      return unackedWrites.slice(lastAckIndex + 1)
    }

    const applyRemoteState = (remoteState: VisionPersistedState) => {
      hasStoredTabs = true
      pendingEdits?.commit()
      const currentLocal = selectPersistedState(actorRef.getSnapshot())
      const hasPendingWrite = timer !== undefined
      const nextState = hasPendingWrite
        ? mergeVisionState(base, remoteState, currentLocal)
        : remoteState
      syncActor(nextState)
      base = hasPendingWrite
        ? withPendingViewBase(remoteState, base, currentLocal, lastLocal)
        : withViewState(remoteState, lastLocal)
    }

    const writeNow = (local: VisionPersistedState, syncBack: boolean) => {
      lastLocal = local
      const overwrittenParents: VisionStorageMeta[] = []

      for (let attempt = 0; attempt < MAX_WRITE_ATTEMPTS; attempt++) {
        const record = readStoredVisionRecord(projectId, defaults)
        const expectedRaw = record?.raw ?? null
        const storedState = record?.state ?? null
        const storedMeta = record?.meta ?? null

        let effectiveStored = storedState
        let lostParents: VisionStorageMeta[] = []
        const nextUnackedBase = storedState ?? base
        let isOwnCurrentWrite = false

        if (storedMeta && unackedWrites.length > 0) {
          const latestUnacked = unackedWrites[unackedWrites.length - 1]
          isOwnCurrentWrite = storedMeta.writeId === latestUnacked.writeId
          if (!isOwnCurrentWrite) {
            const remaining = findUnackedSegment(storedMeta)
            if (remaining.length > 0) {
              effectiveStored = mergeVisionState(
                remaining[0].base,
                remaining[remaining.length - 1].state,
                storedState!,
              )
              lostParents = remaining.map((entry) => ({writeId: entry.writeId, ancestors: []}))
            }
          }
        }

        const next = effectiveStored ? mergeVisionState(base, effectiveStored, local) : local

        if (storedState && dequal(next, storedState)) {
          hasStoredTabs = true
          if (!isOwnCurrentWrite) {
            unackedWrites = []
          }
          if (syncBack) {
            syncSharedState(next, local)
          }
          base = withViewState(next, lastLocal)
          return
        }

        const nextMeta = createNextSyncMeta([storedMeta, ...lostParents, ...overwrittenParents])
        const result = compareAndSaveVisionState(projectId, next, expectedRaw, nextMeta)

        if (result === 'stale') {
          continue
        }

        if (result === 'overwritten') {
          const after = readStoredVisionRecord(projectId, defaults)
          if (after?.meta && hasWriteInLineage(after.meta, nextMeta.writeId)) {
            const afterState = ensureNonEmptyTabs(after)
            hasStoredTabs = true
            unackedWrites = []
            if (syncBack) {
              syncSharedState(afterState, local)
            }
            base = withViewState(afterState, lastLocal)
            return
          }
          overwrittenParents.push({writeId: nextMeta.writeId, ancestors: []})
          continue
        }

        if (result === 'written' || result === 'unchanged') {
          hasStoredTabs = true
          if (result === 'written') {
            const entry: UnackedWrite = {
              writeId: nextMeta.writeId,
              base: nextUnackedBase,
              state: next,
            }
            unackedWrites = isOwnCurrentWrite
              ? [...unackedWrites, entry].slice(-MAX_ANCESTOR_WRITE_IDS)
              : [entry]
          }
          if (syncBack && effectiveStored) {
            syncSharedState(next, local)
          }
          base = withViewState(next, lastLocal)
          return
        }

        return
      }

      if (syncBack) {
        dropPendingWrite()
        timer = setTimeout(() => {
          timer = undefined
          writeNow(selectPersistedState(actorRef.getSnapshot()), true)
        }, PERSIST_DEBOUNCE_MS)
      }
    }

    const flushPendingWrite = (syncBack: boolean) => {
      pendingEdits?.commit()
      if (timer === undefined) return
      dropPendingWrite()
      writeNow(selectPersistedState(actorRef.getSnapshot()), syncBack)
    }

    const subscription = actorRef.subscribe((snapshot) => {
      if (syncing) return
      const nextLocal = selectPersistedState(snapshot)
      if (hasStoredTabs && dequal(nextLocal, lastLocal)) return
      lastLocal = nextLocal
      dropPendingWrite()
      timer = setTimeout(() => {
        timer = undefined
        writeNow(selectPersistedState(actorRef.getSnapshot()), true)
      }, PERSIST_DEBOUNCE_MS)
    })

    const unsubscribeClear = onLocalStorageCleared(() => {
      dropPendingWrite()
      hasStoredTabs = false
      unackedWrites = []
      lastLocal = selectPersistedState(actorRef.getSnapshot())
      base = lastLocal
    })

    const handleStorage = (event: StorageEvent) => {
      if (event.storageArea !== getStorage()) return
      if (event.key !== null && event.key !== storageKey) return

      if (event.newValue === null) {
        dropPendingWrite()
        hasStoredTabs = false
        unackedWrites = []
        syncing = true
        actorRef.send({type: 'storage.clear', remote: true})
        syncing = false
        lastLocal = selectPersistedState(actorRef.getSnapshot())
        base = lastLocal
        return
      }

      const eventRecord = parseVisionStateRecord(event.newValue, defaults)
      if (!eventRecord) return

      const recoverAndSave = (
        recovered: VisionPersistedState,
        currentRecord: StoredVisionRecord,
        parents: (VisionStorageMeta | null)[],
        appendUnacked: boolean,
      ): boolean => {
        const nextMeta = createNextSyncMeta(parents)
        const result = compareAndSaveVisionState(projectId, recovered, currentRecord.raw, nextMeta)
        if (result === 'stale' || result === 'overwritten') return false
        if (result === 'written') {
          const entry: UnackedWrite = {
            writeId: nextMeta.writeId,
            base: currentRecord.state,
            state: recovered,
          }
          unackedWrites = appendUnacked
            ? [...unackedWrites, entry].slice(-MAX_ANCESTOR_WRITE_IDS)
            : [entry]
        }
        applyRemoteState(recovered)
        return true
      }

      for (let attempt = 0; attempt < MAX_WRITE_ATTEMPTS; attempt++) {
        const currentRecord = readStoredVisionRecord(projectId, defaults)
        if (!currentRecord) {
          unackedWrites = []
          applyRemoteState(eventRecord.state)
          return
        }

        const latestUnacked = unackedWrites[unackedWrites.length - 1]
        const isCurrentOwnWrite =
          latestUnacked !== undefined &&
          currentRecord.meta !== null &&
          currentRecord.meta.writeId === latestUnacked.writeId

        if (currentRecord.raw !== eventRecord.raw) {
          if (eventRecord.meta && currentRecord.meta) {
            if (hasWriteInLineage(currentRecord.meta, eventRecord.meta.writeId)) {
              if (isCurrentOwnWrite) return
            } else if (isCurrentOwnWrite) {
              // Our latest write overwrote `eventRecord` without merging it; recover both
              const remaining = findUnackedSegment(eventRecord.meta)
              if (remaining.length > 0) {
                const recovered = mergeVisionState(
                  remaining[0].base,
                  eventRecord.state,
                  currentRecord.state,
                )
                if (!dequal(recovered, currentRecord.state)) {
                  if (
                    !recoverAndSave(
                      recovered,
                      currentRecord,
                      [currentRecord.meta, eventRecord.meta],
                      true,
                    )
                  ) {
                    continue
                  }
                }
                return
              }
            }
          } else if (isCurrentOwnWrite) {
            return
          }
        }

        if (isCurrentOwnWrite) return

        if (currentRecord.meta && unackedWrites.length > 0) {
          const remaining = findUnackedSegment(currentRecord.meta)
          if (remaining.length > 0) {
            // Another window's write overwrote our unacked write(s) without merging them
            const recovered = mergeVisionState(
              remaining[0].base,
              remaining[remaining.length - 1].state,
              currentRecord.state,
            )
            if (!dequal(recovered, currentRecord.state)) {
              const lostParents = remaining.map((entry) => ({
                writeId: entry.writeId,
                ancestors: [],
              }))
              if (
                !recoverAndSave(
                  recovered,
                  currentRecord,
                  [currentRecord.meta, ...lostParents],
                  false,
                )
              ) {
                continue
              }
              return
            }
          }
          unackedWrites = []
        } else if (!currentRecord.meta) {
          unackedWrites = []
        }

        applyRemoteState(ensureNonEmptyTabs(currentRecord))
        return
      }
    }

    const handlePageHide = () => flushPendingWrite(true)
    window.addEventListener('storage', handleStorage)
    window.addEventListener('pagehide', handlePageHide)

    return () => {
      window.removeEventListener('storage', handleStorage)
      window.removeEventListener('pagehide', handlePageHide)
      // Leaving the tool within the debounce window must not lose the last edit
      flushPendingWrite(false)
      subscription.unsubscribe()
      unsubscribeClear()
    }
  }, [actorRef, pendingEdits, projectId])
}
