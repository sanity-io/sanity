import {type SanityClient} from '@sanity/client'
import QuickLRU from 'quick-lru'
import {
  type ComponentType,
  type ReactNode,
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
  useEffectEvent,
} from 'react'
import {useSyncObservable, useObservableSubject} from 'react-rx'
import {firstValueFrom, type Subscription} from 'rxjs'
import {take} from 'rxjs/operators'
import {
  ConfigErrorContext,
  type ConfigErrorValue,
  LoggedOutReasonContext,
  StudioErrorHandlerContext,
  WorkspacesContext,
} from 'sanity/_singletons'

import {prepareConfig} from '../../config/prepareConfig'
import {type Config, type WorkspaceSummary} from '../../config/types'
import {type AuthState, type AuthStore} from '../../store/auth/types'
import {registerListenerErrorHandler} from '../../util/listenerErrorHandlers'
import {getStudioBasePath} from '../registerStudio/getStudioBasePath'
import {getApiErrorCode} from '../requestErrors/classify'
import {createRequestErrorChannel} from '../requestErrors/createRequestErrorChannel'
import {createStudioRequestHandler as createStudioRequestHandlerFactory} from '../requestErrors/createStudioRequestHandler'
import {
  createRequestFailureProbe,
  type DatasetListCache,
  type RequestFailureResult,
} from '../requestErrors/diagnoseRequestFailure'
import {RequestErrorDialog} from '../requestErrors/RequestErrorDialog'
import {type RequestErrorChannel, type RequestErrorClaim} from '../requestErrors/types'
import {type CorsCheckCache, checkCors} from './corsCheck'
import {CorsOriginErrorView} from './CorsOriginErrorView'
import {type WorkspacesContextValue} from './WorkspacesContext'

/** @internal */
export interface WorkspacesProviderProps {
  config: Config
  children: ReactNode
  basePath?: string
  LoadingComponent: ComponentType
  /**
   * Project ID of the first workspace in the Studio config. Forwarded to
   * `CorsOriginErrorScreen` so it can surface the "Register Studio" option
   * when the failing project matches the studio's primary project.
   */
  primaryProjectId?: string
}

/**
 * Verdict from `/check/cors` for the current origin against the project's
 * CORS allowlist. Both fields come straight from the endpoint:
 *
 *  - `allowed`: whether the origin is in the allowlist at all.
 *  - `withCredentials`: whether the allowlist entry permits credentialed
 *    requests (the studio always sends them).
 *
 * The studio needs both `true` to function. A `null` probe result means
 * the probe couldn't reach a conclusion (network down, endpoint down, no
 * projectId) — callers should treat that as "not CORS" and let the
 * original error flow to its normal branch.
 *
 * @internal
 */
export type CorsCheckResult = {allowed: boolean; withCredentials: boolean}

/**
 * Outcome of the `/check/cors` probe:
 *  - a {@link CorsCheckResult} — the allow/credentials verdict
 *  - `'project-not-found'` — the probe itself 404s because the project
 *    doesn't exist (`errorCode: "SIO-404-PNF"`). This is the one place we
 *    can detect a missing project: the CORS endpoint answers with CORS
 *    headers (so the `fetch` resolves) but a 404 body, whereas the data
 *    API requests fail as opaque network/CORS errors that can't tell us
 *    why.
 *  - `null` — inconclusive (network down, endpoint down, no projectId)
 *
 * @internal
 */
export type CorsProbeOutcome = CorsCheckResult | 'project-not-found'

interface CorsErrorState {
  isStaging: boolean
  projectId?: string
  allowed: boolean
  withCredentials: boolean
}

/** @internal */
export function WorkspacesProvider({
  config,
  children,
  basePath,
  LoadingComponent,
  primaryProjectId,
}: WorkspacesProviderProps) {
  const [corsError, setCorsError] = useState<CorsErrorState>()
  const [configError, setConfigError] = useState<ConfigErrorValue>()
  const [corsRetry, onCorsRetry] = useObservableSubject<void>()

  // Per-mount cache — module scope would bleed across studios mounted on
  // the same page, HMR reloads, and tests.
  const corsCache = useMemo<CorsCheckCache>(
    () => new QuickLRU({maxAge: 1000 * 60 * 2, maxSize: 200}),
    [],
  )

  // Short lived, as datasets can be created while the studio is open
  const datasetListCache = useMemo<DatasetListCache>(
    () => new QuickLRU({maxAge: 1000 * 10, maxSize: 200}),
    [],
  )

  // Channel for call-site-delegated request errors. Created before the
  // workspaces resolve (it's threaded into `prepareConfig` so the auth
  // store can use it during boot). Forced logout reads the resolved
  // workspace list from `WorkspacesClaimProvider`.
  const [requestErrorChannel] = useState(() => createRequestErrorChannel())

  // Apply a diagnosed config/CORS failure to the screen-takeover state. Shared
  // by the request handler and the auth store's `/users/me` probe (via
  // `requestFailureDiagnostics`), so both surface the same UI for the same
  // diagnosis. Takes the failing client so it can read its projectId/dataset.
  const applyRequestFailure = useCallback(
    (result: Exclude<RequestFailureResult, {type: 'unknown'}>, client: SanityClient) => {
      const clientConfig = client.config()
      const isStaging = Boolean(clientConfig.apiHost?.endsWith('.work'))
      if (result.type === 'cors') {
        // A CORS misconfiguration (allowlist missing the origin or disallowing
        // credentials) — can begin at any time, e.g. an admin editing the
        // allowlist in Manage.
        setConfigError(undefined)
        setCorsError({
          isStaging,
          projectId: clientConfig.projectId,
          allowed: result.allowed,
          withCredentials: result.withCredentials,
        })
        return
      }
      // A configuration error (missing project/dataset) makes the whole
      // workspace unusable and can't be recovered by retry — the user has to
      // fix their config. Take over the screen with guidance.
      setConfigError({
        error: {
          type: result.type === 'dataset-not-found' ? 'datasetNotFound' : 'projectNotFound',
        },
        isStaging,
        projectId: clientConfig.projectId,
        dataset: clientConfig.dataset,
        suggestedDataset: result.type === 'dataset-not-found' ? result.suggestedDataset : undefined,
      })
    },
    [],
  )

  // The request handler does two global things, both outside any caller's
  // reach:
  //  1. CORS / config detection: a misconfigured origin or a missing
  //     project/dataset makes the studio unusable and no plugin can recover
  //     from it — the studio claims this UX, replacing the workspace render
  //     with a guided full-screen view.
  //  2. invalid-session 401 → forced logout: only 401s the API explicitly
  //     tags as an invalid session (`SIO-401-AEX` expired, `SIO-401-ANF` not
  //     found — both sent by every endpoint) are handled globally.
  //     Untagged 401s are resource-level denials (some endpoints answer
  //     401, not 403, for authenticated users lacking a grant) and
  //     re-surface to the caller like any other caller-domain error.
  //
  // Everything else — network errors, 5xx, 429 — propagates to the caller
  // unchanged. Callers that cannot recover locally delegate explicitly via
  // `useStudioErrorHandler()`; the studio never decides on their behalf.
  // Diagnostics for the auth store's `/users/me` probe, which runs on a client
  // with this request handler stripped and so can't rely on it for CORS /
  // config detection. Same classifier + the same screen-takeover side effect.
  const requestFailureDiagnostics = useMemo(
    () => ({
      diagnose: (err: unknown, client: SanityClient) =>
        createRequestFailureProbe(client, corsCache, datasetListCache)(err),
      onRequestFailure: (
        result: Exclude<RequestFailureResult, {type: 'unknown'}>,
        client: SanityClient,
      ) => applyRequestFailure(result, client),
    }),
    [applyRequestFailure, corsCache, datasetListCache],
  )

  const createStudioRequestHandler = useCallback(
    (getClient: () => SanityClient, getAuthStore?: () => AuthStore | undefined) =>
      createStudioRequestHandlerFactory({
        channel: requestErrorChannel,
        diagnostics: requestFailureDiagnostics,
        getClient,
        getAuthStore,
        waitForCorsRetry: async () => {
          await firstValueFrom(corsRetry.pipe(take(1)))
          setCorsError(undefined)
        },
      }),
    [corsRetry, requestErrorChannel, requestFailureDiagnostics],
  )

  const workspaces = useDeferredValue(
    prepareConfig(config, {
      basePath,
      createStudioRequestHandler,
      requestErrorChannel,
      requestFailureDiagnostics,
    }).workspaces satisfies WorkspacesContextValue,
    null,
  )

  // Takes over the listeners that fail irrecoverably, so the studio shows the connection error
  // dialog for them instead of crashing the tool that listens. See `registerListenerErrorHandler`.
  useEffect(() => registerListenerErrorHandler(requestErrorChannel), [requestErrorChannel])

  // Survives the CORS (and loading) early returns. Those replace
  // `WorkspacesClaimProvider`, and `claim$` keeps the unauthorized claim
  // with no retry path that clears it, so a remount would log out again.
  const loggedOutClaim = useRef<Extract<RequestErrorClaim, {type: 'unauthorized'}> | undefined>(
    undefined,
  )
  const rememberLoggedOutClaim = useCallback(
    (unauthorizedClaim: Extract<RequestErrorClaim, {type: 'unauthorized'}>) => {
      loggedOutClaim.current = unauthorizedClaim
    },
    [],
  )
  const hasLoggedOutClaim = useCallback(
    (unauthorizedClaim: Extract<RequestErrorClaim, {type: 'unauthorized'}>) =>
      loggedOutClaim.current === unauthorizedClaim,
    [],
  )

  // After a forced logout, the first signed-in state the store emits once `logout()` has settled
  // counts as signing in again (in another tab, with a token in the URL, or with a new token from
  // the dashboard), and clears the `unauthorized` claim so a later expiry logs out again. The token
  // and user don't have to change: the dashboard store never shows signed out and only gets a new
  // token. Subscribed synchronously when logout starts (and owned here rather than in
  // `WorkspacesClaimProvider`) so fast refreshes and CORS takeovers cannot miss the emission.
  const forcedLogoutSubscription = useRef<Subscription | undefined>(undefined)
  useEffect(() => () => forcedLogoutSubscription.current?.unsubscribe(), [])

  const watchForcedLogout = useCallback(
    (
      claim: Extract<RequestErrorClaim, {type: 'unauthorized'}>,
      auth: AuthStore,
      loggedOut: Promise<void>,
    ) => {
      forcedLogoutSubscription.current?.unsubscribe()
      forcedLogoutSubscription.current = undefined
      if (!auth.state) return

      let logoutSettled = false
      const onSettled = () => {
        logoutSettled = true
      }
      void loggedOut.then(onSettled, onSettled)

      let subscription: Subscription | undefined
      subscription = auth.state.subscribe((state) => {
        if (!logoutSettled || !state.authenticated) return
        subscription?.unsubscribe()
        if (forcedLogoutSubscription.current === subscription) {
          forcedLogoutSubscription.current = undefined
        }
        requestErrorChannel.clearUnauthorized(claim)
      })
      forcedLogoutSubscription.current = subscription
    },
    [requestErrorChannel],
  )

  const handleCorsResolved = useCallback(() => {
    // Recheck succeeded — clear the error and let `caught` resubscribe.
    setCorsError(undefined)
    onCorsRetry()
  }, [onCorsRetry])

  if (workspaces === null) {
    return <LoadingComponent />
  }

  // CORS: full-screen takeover replaces the workspace render. Skipped when
  // a config error is active — a missing project/dataset takes precedence
  // (it can't be fixed by adding a CORS origin) and is rendered lower in
  // the tree via `ConfigErrorContext`, where the workspace-switcher hooks
  // are available.
  if (corsError && !configError) {
    return (
      <CorsOriginErrorView
        event={{
          isStaging: corsError.isStaging,
          projectId: corsError.projectId,
          allowed: corsError.allowed,
          withCredentials: corsError.withCredentials,
          // Recheck against the first matching workspace's client. If we
          // can't find one, the polling loop keeps showing the screen.
          // Returns `true` while still misconfigured. Resolved when the
          // endpoint reports both `allowed` and `withCredentials` true.
          recheck: async () => {
            const target = corsError.projectId
              ? workspaces.find((ws) => ws.projectId === corsError.projectId)
              : workspaces[0]
            if (!target) return true
            const {client} = await firstValueFrom(target.auth.state)
            const result = await checkCors(client, corsCache, {force: true})
            // `null` (inconclusive) or `'project-not-found'` — keep the
            // screen up; neither is a resolved CORS allowlist.
            if (result === null || result === 'project-not-found') return true
            return !(result.allowed && result.withCredentials)
          },
        }}
        onResolved={handleCorsResolved}
        primaryProjectId={primaryProjectId}
        basePath={getStudioBasePath(workspaces)}
      />
    )
  }

  return (
    <WorkspacesContext.Provider value={workspaces}>
      <ConfigErrorContext.Provider value={configError ?? null}>
        <StudioErrorHandlerContext value={requestErrorChannel}>
          <WorkspacesClaimProvider
            requestErrorChannel={requestErrorChannel}
            hasConfigError={!!configError}
            hasLoggedOutClaim={hasLoggedOutClaim}
            rememberLoggedOutClaim={rememberLoggedOutClaim}
            onForcedLogout={watchForcedLogout}
            workspaces={workspaces}
          >
            {children}
          </WorkspacesClaimProvider>
        </StudioErrorHandlerContext>
      </ConfigErrorContext.Provider>
    </WorkspacesContext.Provider>
  )
}

function loggedOutReasonOf(
  claim: Extract<RequestErrorClaim, {type: 'unauthorized'}>,
): 'session-expired' | 'session-not-found' {
  return getApiErrorCode(claim.error) === 'SIO-401-AEX' ? 'session-expired' : 'session-not-found'
}

function resolveUnauthorizedAuthStore(
  workspaces: WorkspaceSummary[] | null,
  unauthorizedClaim: Extract<RequestErrorClaim, {type: 'unauthorized'}>,
): AuthStore | undefined {
  if (!workspaces) return undefined
  // The claim names the auth store when the rejected request went
  // through one of its clients, which matters when workspaces of one
  // project have different stores (an OAuth workspace keeps its own
  // session). Otherwise, the first workspace matching the projectId: legacy
  // sessions are project-scoped, so any of them has the right logout.
  return (
    unauthorizedClaim.authStore ??
    (unauthorizedClaim.projectId
      ? workspaces.find((workspace) => workspace.projectId === unauthorizedClaim.projectId)?.auth
      : workspaces[0]?.auth)
  )
}

function WorkspacesClaimProvider({
  children,
  requestErrorChannel,
  hasConfigError,
  hasLoggedOutClaim,
  rememberLoggedOutClaim,
  onForcedLogout,
  workspaces,
}: {
  children: ReactNode
  requestErrorChannel: RequestErrorChannel
  hasConfigError: boolean
  hasLoggedOutClaim: (claim: Extract<RequestErrorClaim, {type: 'unauthorized'}>) => boolean
  rememberLoggedOutClaim: (claim: Extract<RequestErrorClaim, {type: 'unauthorized'}>) => void
  onForcedLogout: (
    claim: Extract<RequestErrorClaim, {type: 'unauthorized'}>,
    auth: AuthStore,
    loggedOut: Promise<void>,
  ) => void
  workspaces: WorkspaceSummary[] | null
}) {
  // `null` initial value (rather than undefined) so react-rx provides a
  // server snapshot — SSR renders without a dialog instead of warning
  // about a missing getServerSnapshot. Kept synchronous: the `unauthorized`
  // claim drives forced logout, and session teardown shouldn't wait for a
  // deferred re-render.
  const claim = useSyncObservable(requestErrorChannel.claim$, null) ?? undefined

  // Why we logged the user out, consumed by the login screen to surface a
  // toast. Derived from the live `unauthorized` claim, so it's present exactly
  // while the forced-logout state is — and clears on re-login (no persistence).
  // The reason mirrors the API's invalid-session code so the toast copy can
  // be accurate: "expired" only when the API actually said expired.
  const loggedOutReason = claim?.type === 'unauthorized' ? loggedOutReasonOf(claim) : undefined

  // Need access to the current `workspaces` without triggering setup/teardown on change
  const handleLogout = useEffectEvent(
    (unauthorizedClaim: Extract<RequestErrorClaim, {type: 'unauthorized'}>) => {
      const auth = resolveUnauthorizedAuthStore(workspaces, unauthorizedClaim)
      if (!auth?.logout) return
      const loggedOut = auth.logout({reason: loggedOutReasonOf(unauthorizedClaim)})
      loggedOut.catch((logoutErr) => {
        // The logout request itself failed (likely network). The channel's
        // dedupe prevents recursion; just log so a dev can diagnose.
        console.warn('[sanity] Forced logout failed:', logoutErr)
      })
      onForcedLogout(unauthorizedClaim, auth, loggedOut)
    },
  )

  // Fire forced logout on a verified `unauthorized` claim. Done in an
  // effect so the logout call doesn't run during a render commit.
  useEffect(() => {
    if (claim?.type !== 'unauthorized') return
    if (hasLoggedOutClaim(claim)) return
    rememberLoggedOutClaim(claim)
    handleLogout(claim)
  }, [claim, hasLoggedOutClaim, rememberLoggedOutClaim])

  return (
    <LoggedOutReasonContext value={loggedOutReason}>
      {/* A config error (missing project/dataset) and a request-error
      claim can fire from the same boot failure — the data request
      network-errors (claimed here) while the `/check/cors` probe
      separately resolves it to project-not-found. The config-error
      takeover wins, so suppress the dialog while one is active. */}
      {!hasConfigError && claim && claim.type !== 'unauthorized' && (
        <RequestErrorDialog claim={claim} onRetry={() => requestErrorChannel.retry()} />
      )}
      {children}
    </LoggedOutReasonContext>
  )
}
