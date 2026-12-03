import {useEffect, useRef, useState} from 'react'
import {exhaustMap, filter, fromEvent, merge, of, Subject, takeUntil, tap, timer} from 'rxjs'

import {useClient} from '../../hooks/useClient'
import {getAuthTokenStorageKey} from '../../store/auth/legacy/constants'
import {
  clearUnclaimedProjectRecord,
  clearUnclaimedProjectSnooze,
  readUnclaimedProjectRecord,
  type UnclaimedProjectRecord,
  writeUnclaimedProjectRecord,
} from '../../store/auth/legacy/unclaimedProjectStorage'
import {withoutRequestHandler} from '../../store/auth/utils/getCurrentUser'
import {isInvalidSessionError} from '../../util/apiErrors'
import {supportsLocalStorage} from '../../util/supportsLocalStorage'
import {useWorkspace} from '../workspace'

const API_VERSION = 'v2026-11-24'
const PROVISION_API_VERSION = 'v2026-12-01'

/** Unclaimed projects are hard-deleted this long after mint. */
const UNCLAIMED_PROJECT_TTL_MS = 72 * 3_600_000

/** Focus-driven project reads are throttled to this window. */
const PROJECT_CHECK_INTERVAL_MS = 5 * 60_000

/** While a claim is in progress, recheck often enough for the Studio to transition live. */
const CLAIM_STATUS_POLL_INTERVAL_MS = 10_000

/** Stop elevated polling if the claim flow is abandoned. */
const CLAIM_STATUS_POLL_DURATION_MS = 10 * 60_000

/** The unauthenticated provision lookup shares a ~20/hour per-IP budget with the CLI. */
const CLAIM_LOOKUP_INTERVAL_MS = 30 * 60_000

/** Identity provider of the pre-claim robot token. @internal */
export const ROBOT_PROVIDER = 'sanity-token'

/** Role held by a pre-claim minted robot until the project is claimed. */
const ANONYMOUS_ROBOT_ROLE = 'anonymous-robot'

/** @internal */
export type UnclaimedProjectState =
  | {
      status: 'unclaimed'
      claimUrl: string | undefined
      expiresAt: Date
      /** The lookup reported the claim link spent or gone — don't point the user at it. */
      claimLinkSpent?: boolean
    }
  | {status: 'expired'}

interface ProjectResponse {
  createdAt?: string
}

interface CurrentUserRolesResponse {
  roles?: unknown
}

interface ClaimLookupResponse {
  expiresAt?: string | null
  state?: 'claimable' | 'claimed' | 'expired'
}

interface UseUnclaimedProjectOptions {
  /** Timestamp set when the claim flow is opened for this project. */
  claimAttemptedAt?: number
}

// Claim tokens are base64url; anything else must not reach the lookup URL we build from it.
function claimTokenFromClaimUrl(claimUrl: string): string | undefined {
  try {
    const token = new URL(claimUrl).pathname.split('/').findLast(Boolean)
    return token && /^[\w-]+$/.test(token) ? token : undefined
  } catch {
    return undefined
  }
}

function getStatusCode(error: unknown): number | undefined {
  if (!error || typeof error !== 'object' || !('statusCode' in error)) return undefined
  return typeof error.statusCode === 'number' ? error.statusCode : undefined
}

function parseDate(value: string | undefined): Date | undefined {
  if (!value) return undefined
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? undefined : date
}

function hasAnonymousRobotRole(roles: unknown[], projectId: string): boolean {
  return roles.some(
    (role) =>
      typeof role === 'object' &&
      role !== null &&
      'name' in role &&
      role.name === ANONYMOUS_ROBOT_ROLE &&
      (!('resourceId' in role) || role.resourceId === undefined || role.resourceId === projectId),
  )
}

/**
 * Claim lifecycle of the current project.
 * Defaults to `undefined` when the project wasn't created via `sanity new` or public provisioning APIs.
 *
 * @internal
 */
export function useUnclaimedProject({claimAttemptedAt}: UseUnclaimedProjectOptions = {}):
  | UnclaimedProjectState
  | undefined {
  const {auth, currentUser, projectId} = useWorkspace()
  const client = useClient({apiVersion: API_VERSION})
  const isRobot = currentUser?.provider === ROBOT_PROVIDER
  const sessionKey = `${projectId}:${isRobot}`
  const provenanceRef = useRef({sessionKey, seenUnclaimed: false})
  const knownExpiresAtRef = useRef<{sessionKey: string; expiresAt: Date} | undefined>(undefined)
  const [sessionState, setSessionState] = useState<{
    sessionKey: string
    value: UnclaimedProjectState
  }>()
  // A workspace switch can swap the project or identity under the mounted layout. Tagging the
  // async state makes the previous session disappear immediately without setting state in render.
  const state = sessionState?.sessionKey === sessionKey ? sessionState.value : undefined

  useEffect(() => {
    if (provenanceRef.current.sessionKey !== sessionKey) {
      provenanceRef.current = {sessionKey, seenUnclaimed: false}
      knownExpiresAtRef.current = undefined
      setSessionState(undefined)
    }
  }, [sessionKey])

  useEffect(() => {
    if (!isRobot) return undefined

    const probeClient = withoutRequestHandler(client)
    let disposed = false
    let terminal = false
    let lastCheckedAt = 0
    let lookupSawNotFound = false
    let claimLinkSpent = false
    let checkInFlight = false
    let logoutInFlight = false
    const claimPollingStopped$ = new Subject<void>()

    const stopClaimPolling = () => {
      claimPollingStopped$.next()
      claimPollingStopped$.complete()
    }

    const getRemainingClaimPollingDuration = () => {
      if (claimAttemptedAt === undefined) return 0
      const elapsed = Math.max(0, Date.now() - claimAttemptedAt)
      return Math.max(0, CLAIM_STATUS_POLL_DURATION_MS - elapsed)
    }

    const isClaimPollingActive = () => getRemainingClaimPollingDuration() > 0

    const hasSeenUnclaimed = () =>
      provenanceRef.current.sessionKey === sessionKey && provenanceRef.current.seenUnclaimed

    const getKnownExpiresAt = () =>
      knownExpiresAtRef.current?.sessionKey === sessionKey
        ? knownExpiresAtRef.current.expiresAt
        : undefined

    const rememberExpiresAt = (expiresAt: Date) => {
      knownExpiresAtRef.current = {sessionKey, expiresAt}
    }

    const update = (next: UnclaimedProjectState) => {
      if (!disposed) setSessionState({sessionKey, value: next})
    }

    const finishClaimed = async () => {
      if (!auth.logout || logoutInFlight) return
      logoutInFlight = true

      try {
        await auth.logout()
      } catch {
        logoutInFlight = false
        return
      }

      terminal = true
      knownExpiresAtRef.current = undefined
      stopClaimPolling()
      clearUnclaimedProjectRecord(projectId)
      clearUnclaimedProjectSnooze(projectId)
      if (!disposed) setSessionState(undefined)
    }

    const finishExpired = () => {
      terminal = true
      knownExpiresAtRef.current = undefined
      stopClaimPolling()
      clearUnclaimedProjectRecord(projectId)
      clearUnclaimedProjectSnooze(projectId)
      if (supportsLocalStorage) {
        try {
          localStorage.removeItem(getAuthTokenStorageKey(projectId))
        } catch {
          // best-effort
        }
      }
      update({status: 'expired'})
      void auth.logout?.()
    }

    const dropClaimRecord = () => {
      claimLinkSpent = true
      clearUnclaimedProjectRecord(projectId)
      if (!disposed) {
        setSessionState((prev) => {
          const value = prev?.sessionKey === sessionKey ? prev.value : undefined
          return value?.status === 'unclaimed'
            ? {
                sessionKey,
                value: {...value, claimUrl: undefined, claimLinkSpent: true},
              }
            : prev
        })
      }
    }

    const refineFromLookup = async (record: UnclaimedProjectRecord, localExpiry?: number) => {
      const claimToken = claimTokenFromClaimUrl(record.claimUrl)
      if (!claimToken) return
      const lastLookupAt = record.lastLookupAt ? new Date(record.lastLookupAt).getTime() : 0
      if (Date.now() - lastLookupAt < CLAIM_LOOKUP_INTERVAL_MS) return

      const throttled = {...record, lastLookupAt: new Date().toISOString()}

      let response: Response
      try {
        const {apiHost} = client.config()
        response = await fetch(`${apiHost}/${PROVISION_API_VERSION}/provision/${claimToken}/lookup`)
      } catch {
        if (!disposed && !terminal) writeUnclaimedProjectRecord(projectId, throttled)
        return
      }

      if (disposed || terminal) return

      writeUnclaimedProjectRecord(projectId, throttled)

      if (response.status === 404) {
        if (lookupSawNotFound || (localExpiry !== undefined && Date.now() > localExpiry)) {
          dropClaimRecord()
        }
        lookupSawNotFound = true
        return
      }

      if (!response.ok) return

      let data: ClaimLookupResponse
      try {
        data = await response.json()
      } catch {
        return
      }
      if (disposed || terminal) return
      if (data.state === 'claimed') {
        await finishClaimed()
      } else if (data.state === 'expired') {
        dropClaimRecord()
      } else if (data.state === 'claimable' && data.expiresAt) {
        const expiresAt = parseDate(data.expiresAt)
        if (!expiresAt) return
        claimLinkSpent = false
        rememberExpiresAt(expiresAt)
        writeUnclaimedProjectRecord(projectId, {...throttled, expiresAt: data.expiresAt})
        update({status: 'unclaimed', claimUrl: record.claimUrl, expiresAt, claimLinkSpent: false})
      }
    }

    const performCheck = async () => {
      let user: CurrentUserRolesResponse
      try {
        user = await probeClient.request({
          url: '/users/me',
          query: {includeRoles: 'true'},
          tag: 'unclaimed-project',
        })
      } catch (err) {
        if (disposed || terminal) return
        const hasMintProvenance =
          hasSeenUnclaimed() || Boolean(readUnclaimedProjectRecord(projectId))
        if (hasMintProvenance && (isInvalidSessionError(err) || getStatusCode(err) === 404)) {
          finishExpired()
        }
        return
      }
      if (disposed || terminal) return
      // A response without roles is unverifiable, not a claim: fail open.
      if (!Array.isArray(user?.roles) || user.roles.length === 0) return
      const record = readUnclaimedProjectRecord(projectId)
      if (!hasAnonymousRobotRole(user.roles, projectId)) {
        if (hasSeenUnclaimed() || record) await finishClaimed()
        return
      }

      provenanceRef.current = {sessionKey, seenUnclaimed: true}
      let expiresAt = parseDate(record?.expiresAt) ?? getKnownExpiresAt()
      if (!expiresAt) {
        try {
          const project = await probeClient.request<ProjectResponse>({
            url: `/projects/${projectId}`,
            tag: 'unclaimed-project',
          })
          if (disposed || terminal) return
          const createdAt = parseDate(project?.createdAt)
          if (createdAt) expiresAt = new Date(createdAt.getTime() + UNCLAIMED_PROJECT_TTL_MS)
        } catch (err) {
          if (disposed || terminal) return
          if (isInvalidSessionError(err) || getStatusCode(err) === 404) {
            finishExpired()
            return
          }
        }
      }
      if (expiresAt) rememberExpiresAt(expiresAt)
      if (expiresAt && !disposed) {
        setSessionState((prev) => {
          const value = prev?.sessionKey === sessionKey ? prev.value : undefined
          return {
            sessionKey,
            value: {
              status: 'unclaimed',
              claimUrl: record?.claimUrl,
              expiresAt: !record && value?.status === 'unclaimed' ? value.expiresAt : expiresAt,
              claimLinkSpent,
            },
          }
        })
      }
      if (record) await refineFromLookup(record, expiresAt?.getTime())
    }

    const check = async () => {
      if (terminal || checkInFlight) return
      checkInFlight = true
      lastCheckedAt = Date.now()

      try {
        await performCheck()
      } catch {
        // Lifecycle checks are best-effort. Keep the nudge quiet and allow a later trigger to retry.
      }
      checkInFlight = false
    }

    const remainingClaimPollingDuration = getRemainingClaimPollingDuration()
    const initialAndPolling$ = remainingClaimPollingDuration
      ? timer(0, CLAIM_STATUS_POLL_INTERVAL_MS).pipe(
          takeUntil(timer(remainingClaimPollingDuration)),
          takeUntil(claimPollingStopped$),
        )
      : of(0)
    const focus$ = fromEvent(window, 'focus').pipe(
      exhaustMap(() => {
        if (isClaimPollingActive()) return of(0)
        return timer(Math.max(0, PROJECT_CHECK_INTERVAL_MS - (Date.now() - lastCheckedAt)))
      }),
    )
    const visibleDuringClaim$ = fromEvent(document, 'visibilitychange').pipe(
      filter(() => document.visibilityState === 'visible' && isClaimPollingActive()),
    )
    const checkSubscription = merge(initialAndPolling$, focus$, visibleDuringClaim$)
      .pipe(tap(() => void check()))
      .subscribe()

    // The auth store consumes a `#claim=` fragment pasted into the open tab and writes the
    // record (see hashClaim.ts); pick it up here without waiting for the next check.
    const onHashChange = () => {
      const record = readUnclaimedProjectRecord(projectId)
      if (!record || disposed) return
      const recordExpiresAt = parseDate(record.expiresAt)
      if (recordExpiresAt) rememberExpiresAt(recordExpiresAt)
      claimLinkSpent = false
      setSessionState((prev) => {
        const value = prev?.sessionKey === sessionKey ? prev.value : undefined
        return value?.status === 'unclaimed'
          ? {
              sessionKey,
              value: {
                ...value,
                claimUrl: record.claimUrl,
                expiresAt: recordExpiresAt ?? value.expiresAt,
                claimLinkSpent: false,
              },
            }
          : prev
      })
    }
    const hashSubscription = fromEvent(window, 'hashchange').pipe(tap(onHashChange)).subscribe()

    return () => {
      disposed = true
      stopClaimPolling()
      checkSubscription.unsubscribe()
      hashSubscription.unsubscribe()
    }
  }, [auth, claimAttemptedAt, client, isRobot, projectId, sessionKey])

  return state
}
