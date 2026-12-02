import {type SanityClient} from '@sanity/client'
import {useTelemetry} from '@sanity/telemetry/react'
import {useToast} from '@sanity/ui/toast'
import {useCallback, useEffect, useMemo} from 'react'

import {useClient} from '../hooks/useClient'
import {useSchema} from '../hooks/useSchema'
import {useTemplates} from '../hooks/useTemplates'
import {useTranslation} from '../i18n/hooks/useTranslation'
import {
  createDocumentPreviewStore,
  type DocumentPreviewStore,
} from '../preview/documentPreviewStore'
import {useStudioErrorHandler} from '../studio/requestErrors/useStudioErrorHandler'
import {useSource} from '../studio/source'
import {useWorkspace} from '../studio/workspace'
import {DEFAULT_STUDIO_CLIENT_OPTIONS} from '../studioClient'
import {createComlinkStore} from './comlink/createComlinkStore'
import {type ComlinkStore} from './comlink/types'
import {
  type ConnectionStatusStore,
  createConnectionStatusStore,
} from './connection-status/connection-status-store'
import {DocumentCommitCancelled} from './document/__telemetry__/commitCancelled.telemetry'
import {DocumentCommitRetriesEnded} from './document/__telemetry__/commitRetries.telemetry'
import {DocumentEffectsFallback} from './document/__telemetry__/documentEffectsFallback.telemetry'
import {DocumentDesynced} from './document/__telemetry__/documentOutOfSyncEvents.telemetry'
import {DocumentPairLoadingMeasured} from './document/__telemetry__/documentPairLoading.telemetry'
import {DocumentRebaseOccurred} from './document/__telemetry__/documentRebase.telemetry'
import {
  HighListenerLatencyOccurred,
  ListenerResumePayloadMeasured,
  ListenerResumeTimeMeasured,
  ListenerWelcomeTimeMeasured,
} from './document/__telemetry__/listenerLatency.telemetry'
import {MutationPerformanceMeasured} from './document/__telemetry__/mutationPerformance.telemetry'
import {DocumentPairTornDownWithPendingMutations} from './document/__telemetry__/pendingMutations.telemetry'
import {createDocumentStore, type DocumentStore} from './document/document-store'
import {
  type CommitCancelledTelemetryEvent,
  type CommitRetriesEndedTelemetryEvent,
  type DocumentPairLoadedEvent,
  type DocumentRebaseTelemetryEvent,
  type EffectsFallbackTelemetryEvent,
  type LatencyReportEvent,
  type ListenerResumePayloadTelemetryEvent,
  type ListenerResumeTimeTelemetryEvent,
  type ListenerWelcomeTimeTelemetryEvent,
  type MutationPerformanceEvent,
  type SyncErrorRecoveryTelemetryInfo,
} from './document/getPairListener'
import {type OutOfSyncError} from './document/utils/sequentializeListenerEvents'
import {
  createGlobalListenerStore,
  type GlobalListenerStore,
} from './globalListener/createGlobalListenerStore'
import {createGrantsStore} from './grants/grantsStore'
import {type GrantsStore} from './grants/types'
import {createHistoryStore, type HistoryStore} from './history/createHistoryStore'
import {createKeyValueStore} from './key-value/keyValueStore'
import {type KeyValueStore} from './key-value/types'
import {createPresenceStore, type PresenceStore} from './presence/presence-store'
import {createProjectStore} from './project/projectStore'
import {type ProjectStore} from './project/types'
import {createRenderingContextStore} from './renderingContext/createRenderingContextStore'
import {type CapabilityRecord, type RenderingContextStore} from './renderingContext/types'
import {useResourceCache} from './ResourceCacheProvider'
import {createUserStore, type UserStore} from './user/userStore'

/**
 * Latencies below this value will not be logged
 */
const EMPTY_CAPABILITIES: CapabilityRecord = {}

const IGNORE_LATENCY_BELOW_MS = 1000

/** Minimum time between slow commit toast notifications */
const SLOW_COMMIT_TOAST_COOLDOWN_MS = 30_000
const slowCommitCooldown = {lastToastAt: 0}

/**
 * @hidden
 * @beta */
export function useUserStore(): UserStore {
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  const {getClient, currentUser} = useSource()
  const resourceCache = useResourceCache()
  const client = getClient(DEFAULT_STUDIO_CLIENT_OPTIONS)

  return useMemo(() => {
    const userStore =
      resourceCache.get<UserStore>({
        namespace: 'userStore',
        dependencies: [client, currentUser],
      }) || createUserStore({client, currentUser})

    resourceCache.set({
      namespace: 'userStore',
      dependencies: [client, currentUser],
      value: userStore,
    })

    return userStore
  }, [client, currentUser, resourceCache])
}

/**
 * @hidden
 * @beta */
export function useGrantsStore(): GrantsStore {
  // `currentUser` is read from the source directly (instead of via `useCurrentUser` from
  // `./user/hooks`) to avoid a circular import: `./user/hooks` imports `useUserStore` from here.
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  const {getClient, currentUser} = useSource()
  const client = getClient(DEFAULT_STUDIO_CLIENT_OPTIONS)
  const resourceCache = useResourceCache()
  const errorHandler = useStudioErrorHandler()

  return useMemo(() => {
    const grantsStore =
      resourceCache.get<GrantsStore>({
        namespace: 'grantsStore',
        dependencies: [client, currentUser, errorHandler],
      }) ||
      createGrantsStore({
        client,
        userId: currentUser?.id || null,
        userAttributes: currentUser?.attributes,
        errorHandler,
      })

    resourceCache.set({
      namespace: 'grantsStore',
      dependencies: [client, currentUser, errorHandler],
      value: grantsStore,
    })

    return grantsStore
  }, [client, currentUser, errorHandler, resourceCache])
}

/**
 * @hidden
 * @beta */
export function useHistoryStore(): HistoryStore {
  const client = useClient(DEFAULT_STUDIO_CLIENT_OPTIONS)
  const resourceCache = useResourceCache()

  return useMemo(() => {
    const historyStore =
      resourceCache.get<HistoryStore>({
        namespace: 'historyStore',
        dependencies: [client],
      }) || createHistoryStore({client})

    resourceCache.set({
      namespace: 'historyStore',
      dependencies: [client],
      value: historyStore,
    })

    return historyStore
  }, [client, resourceCache])
}

/**
 * The workspace's shared listener on every document in its dataset. Prefer it to opening a
 * listener of your own: every listener holds one of the browser's limited connections.
 *
 * @internal
 */
export function useGlobalListenerStore(): GlobalListenerStore {
  const client = useClient(DEFAULT_STUDIO_CLIENT_OPTIONS)
  const resourceCache = useResourceCache()

  return useMemo(() => {
    const globalListenerStore =
      resourceCache.get<GlobalListenerStore>({
        namespace: 'globalListenerStore',
        dependencies: [client],
      }) || createGlobalListenerStore({client})

    resourceCache.set({
      namespace: 'globalListenerStore',
      dependencies: [client],
      value: globalListenerStore,
    })

    return globalListenerStore
  }, [client, resourceCache])
}

/**
 * @hidden
 * @beta */
export function useDocumentPreviewStore(): DocumentPreviewStore {
  const client = useClient(DEFAULT_STUDIO_CLIENT_OPTIONS)
  const globalListenerStore = useGlobalListenerStore()
  const resourceCache = useResourceCache()

  return useMemo(() => {
    const documentPreviewStore =
      resourceCache.get<DocumentPreviewStore>({
        namespace: 'documentPreviewStore',
        dependencies: [client, globalListenerStore],
      }) || createDocumentPreviewStore({client, globalListenerStore})

    resourceCache.set({
      namespace: 'documentPreviewStore',
      dependencies: [client, globalListenerStore],
      value: documentPreviewStore,
    })

    return documentPreviewStore
  }, [client, globalListenerStore, resourceCache])
}

/**
 * @hidden
 * @beta */
export function useDocumentStore(): DocumentStore {
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  const {getClient, i18n, currentUser} = useSource()
  const schema = useSchema()
  const templates = useTemplates()
  const resourceCache = useResourceCache()
  const historyStore = useHistoryStore()
  const documentPreviewStore = useDocumentPreviewStore()
  const workspace = useWorkspace()
  const telemetry = useTelemetry()
  const toast = useToast()
  const {t} = useTranslation()
  const errorHandler = useStudioErrorHandler()

  const handleSyncErrorRecovery = useCallback(
    (error: OutOfSyncError, info?: SyncErrorRecoveryTelemetryInfo) => {
      telemetry.log(DocumentDesynced, {
        errorName: error.name,
        hadPendingMutations: info?.hadPendingMutations,
      })
    },
    [telemetry],
  )

  const handleReportLatency = useCallback(
    (event: LatencyReportEvent) => {
      if (event.latencyMs > IGNORE_LATENCY_BELOW_MS) {
        telemetry.log(HighListenerLatencyOccurred, {
          latency: event.latencyMs,
          shard: event.shard,
          transactionId: event.transactionId,
        })
      }
    },
    [telemetry],
  )

  const handleSlowCommit = useCallback(() => {
    const now = Date.now()
    if (now - slowCommitCooldown.lastToastAt < SLOW_COMMIT_TOAST_COOLDOWN_MS) return
    slowCommitCooldown.lastToastAt = now
    toast.push({
      title: t('document-store.slow-commit.title'),
      description: t('document-store.slow-commit.description'),
      status: 'warning',
    })
  }, [toast, t])

  const handleDocumentPairLoaded = useCallback(
    (event: DocumentPairLoadedEvent) => {
      telemetry.log(DocumentPairLoadingMeasured, {
        durationMs: event.durationMs,
        fromCache: event.fromCache,
        hasPublished: event.hasPublished,
        hasDraft: event.hasDraft,
        hasVersion: event.hasVersion,
      })
    },
    [telemetry],
  )

  const handleReportMutationPerformance = useCallback(
    (event: MutationPerformanceEvent) => {
      telemetry.log(MutationPerformanceMeasured, event)
    },
    [telemetry],
  )

  const handleDocumentRebase = useCallback(
    (event: DocumentRebaseTelemetryEvent) => {
      telemetry.log(DocumentRebaseOccurred, event)
    },
    [telemetry],
  )

  const handleEffectsFallback = useCallback(
    (event: EffectsFallbackTelemetryEvent) => {
      telemetry.log(DocumentEffectsFallback, event)
    },
    [telemetry],
  )

  const handleCommitCancelled = useCallback(
    (event: CommitCancelledTelemetryEvent) => {
      telemetry.log(DocumentCommitCancelled, event)
    },
    [telemetry],
  )

  const handleCommitRetriesEnded = useCallback(
    (event: CommitRetriesEndedTelemetryEvent) => {
      telemetry.log(DocumentCommitRetriesEnded, event)
    },
    [telemetry],
  )

  const handlePairTornDownWithPendingMutations = useCallback(() => {
    telemetry.log(DocumentPairTornDownWithPendingMutations)
  }, [telemetry])

  const handleListenerWelcomeTime = useCallback(
    (event: ListenerWelcomeTimeTelemetryEvent) => {
      telemetry.log(ListenerWelcomeTimeMeasured, event)
    },
    [telemetry],
  )

  const handleListenerResumeTime = useCallback(
    (event: ListenerResumeTimeTelemetryEvent) => {
      telemetry.log(ListenerResumeTimeMeasured, event)
    },
    [telemetry],
  )

  const handleListenerResumePayload = useCallback(
    (event: ListenerResumePayloadTelemetryEvent) => {
      telemetry.log(ListenerResumePayloadMeasured, event)
    },
    [telemetry],
  )

  return useMemo(() => {
    const documentStore =
      resourceCache.get<DocumentStore>({
        namespace: 'documentStore',
        dependencies: [
          getClient,
          documentPreviewStore,
          historyStore,
          schema,
          i18n,
          workspace,
          currentUser,
          errorHandler,
        ],
      }) ||
      createDocumentStore({
        getClient,
        documentPreviewStore,
        historyStore,
        initialValueTemplates: templates,
        schema,
        i18n,
        currentUser,
        extraOptions: {
          onReportLatency: handleReportLatency,
          onSyncErrorRecovery: handleSyncErrorRecovery,
          onSlowCommit: handleSlowCommit,
          onDocumentPairLoaded: handleDocumentPairLoaded,
          onReportMutationPerformance: handleReportMutationPerformance,
          onDocumentRebase: handleDocumentRebase,
          onEffectsFallback: handleEffectsFallback,
          onCommitCancelled: handleCommitCancelled,
          onCommitRetriesEnded: handleCommitRetriesEnded,
          onPairTornDownWithPendingMutations: handlePairTornDownWithPendingMutations,
          onListenerWelcomeTime: handleListenerWelcomeTime,
          onListenerResumeTime: handleListenerResumeTime,
          onListenerResumePayload: handleListenerResumePayload,
          snapshotFetchErrorHandler: errorHandler,
        },
      })

    resourceCache.set({
      namespace: 'documentStore',
      dependencies: [
        getClient,
        documentPreviewStore,
        historyStore,
        schema,
        i18n,
        workspace,
        currentUser,
        errorHandler,
      ],
      value: documentStore,
    })

    return documentStore
  }, [
    resourceCache,
    getClient,
    documentPreviewStore,
    historyStore,
    schema,
    i18n,
    workspace,
    currentUser,
    templates,
    handleReportLatency,
    handleSyncErrorRecovery,
    handleSlowCommit,
    handleDocumentPairLoaded,
    handleReportMutationPerformance,
    handleDocumentRebase,
    handleEffectsFallback,
    handleCommitCancelled,
    handleCommitRetriesEnded,
    handlePairTornDownWithPendingMutations,
    handleListenerWelcomeTime,
    handleListenerResumeTime,
    handleListenerResumePayload,
    errorHandler,
  ])
}

/** @internal */
export function useConnectionStatusStore(): ConnectionStatusStore {
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  const source = useSource()
  const {bifur} = source.__internal
  const token$ = source.auth.token
  const resourceCache = useResourceCache()

  return useMemo(() => {
    const connectionStatusStore =
      resourceCache.get<ConnectionStatusStore>({
        namespace: 'connectionStatusStore',
        dependencies: [bifur, token$ ?? null],
      }) || createConnectionStatusStore({bifur, token$})

    resourceCache.set({
      namespace: 'connectionStatusStore',
      dependencies: [bifur, token$ ?? null],
      value: connectionStatusStore,
    })

    return connectionStatusStore
  }, [bifur, token$, resourceCache])
}

/**
 * @hidden
 * @beta */
export function usePresenceStore(): PresenceStore {
  const {
    __internal: {bifur},
    // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  } = useSource()
  const resourceCache = useResourceCache()
  const userStore = useUserStore()
  const connectionStatusStore = useConnectionStatusStore()

  return useMemo(() => {
    const presenceStore =
      resourceCache.get<PresenceStore>({
        namespace: 'presenceStore',
        dependencies: [bifur, connectionStatusStore, userStore],
      }) || createPresenceStore({bifur, connectionStatusStore, userStore})

    resourceCache.set({
      namespace: 'presenceStore',
      dependencies: [bifur, connectionStatusStore, userStore],
      value: presenceStore,
    })

    return presenceStore
  }, [bifur, connectionStatusStore, resourceCache, userStore])
}

/**
 * @hidden
 * @beta */
export function useProjectStore(): ProjectStore {
  const client = useClient(DEFAULT_STUDIO_CLIENT_OPTIONS)
  const resourceCache = useResourceCache()

  return useMemo(() => {
    const projectStore =
      resourceCache.get<ProjectStore>({
        namespace: 'projectStore',
        dependencies: [client],
      }) || createProjectStore({client})

    resourceCache.set({
      namespace: 'projectStore',
      dependencies: [client],
      value: projectStore,
    })

    return projectStore
  }, [client, resourceCache])
}

/* oxlint-disable no-deprecated -- the deprecated key-value store stays until the next major */
/**
 * Module-level cache for KeyValueStore instances, keyed by project identity.
 * Uses a simple Map with string keys since the ResourceCache's WeakMap
 * doesn't support primitive-based cache keys.
 */
const keyValueStoreCache = new Map<string, KeyValueStore>()

/**
 * Generates a cache key for KeyValueStore based on project identity.
 * The /users/me/keyvalue endpoint is project-scoped, so we only need
 * projectId and apiHost (not dataset) to identify unique stores.
 */
function getKeyValueStoreCacheKey(client: SanityClient): string {
  const config = client.config()
  return `${config.projectId}:${config.apiHost || 'default'}`
}

/**
 * Returns a KeyValueStore instance for storing user preferences.
 *
 * The store is cached by project identity (projectId + apiHost) rather than
 * workspace, because the /users/me/keyvalue endpoint is project-scoped -
 * user preferences are shared across all datasets within a project.
 *
 * @internal
 * @deprecated The Studio keeps its preferences through the App SDK now: use
 * `useStudioPreference` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`
 * instead. `useKeyValueStore` will be removed in Sanity Studio v7.
 */
export function useKeyValueStore(): KeyValueStore {
  const client = useClient(DEFAULT_STUDIO_CLIENT_OPTIONS)

  return useMemo(() => {
    const cacheKey = getKeyValueStoreCacheKey(client)
    const cached = keyValueStoreCache.get(cacheKey)
    if (cached) return cached

    const keyValueStore = createKeyValueStore({client})
    keyValueStoreCache.set(cacheKey, keyValueStore)
    return keyValueStore
  }, [client])
}
/* oxlint-enable no-deprecated */

/** @internal */
export function useRenderingContextStore(): RenderingContextStore {
  const resourceCache = useResourceCache()

  return useMemo(() => {
    const renderingContextStore =
      resourceCache.get<RenderingContextStore>({
        dependencies: [],
        namespace: 'RenderingContextStore',
      }) || createRenderingContextStore()

    resourceCache.set({
      dependencies: [],
      namespace: 'RenderingContextStore',
      value: renderingContextStore,
    })

    return renderingContextStore
  }, [resourceCache])
}

/** @internal */
export function useComlinkStore(): ComlinkStore {
  const resourceCache = useResourceCache()
  const renderingContext = useRenderingContextStore()

  const comlinkStore = useMemo(() => {
    const store =
      resourceCache.get<ComlinkStore>({
        dependencies: [renderingContext],
        namespace: 'ComlinkStore',
      }) ||
      // Read once: Comlink only comes from the URL, which doesn't change.
      createComlinkStore({capabilities: renderingContext.getCapabilities() ?? EMPTY_CAPABILITIES})

    resourceCache.set({
      dependencies: [renderingContext],
      namespace: 'ComlinkStore',
      value: store,
    })

    return store
  }, [renderingContext, resourceCache])

  // The store is created during render, which React may abandon; the node is
  // only held once a consumer commits. Holding is idempotent, so every
  // consumer may ask for it.
  useEffect(() => {
    comlinkStore.start()
  }, [comlinkStore])

  return comlinkStore
}
