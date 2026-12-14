import {type SanityClient} from '@sanity/client'
import {type SubmitEvent, use, useId, useState, useTransition} from 'react'
import {type ObservablePromise, useObservablePromise} from 'react-rx'
import {catchError, combineLatest, defer, of} from 'rxjs'

import {
  fetchAccessRequestStatus,
  listMyAccessRequests,
  MAX_ACCESS_REQUEST_NOTE_LENGTH,
  submitAccessRequest,
} from './accessRequests'
import {defaultLabels, type RequestAccessLabels, type ResolvedRequestAccessLabels} from './labels'
import {getProviderTitle} from './providerTitle'
import {deriveRequestAccessViewState, type RequestAccessViewState} from './requestAccessViewState'
import {
  type AccessRequest,
  type AccessRequestEligibilityState,
  type AccessResourceType,
  type AccessUser,
  type SubmitAccessRequestResult,
} from './types'

/**
 * What the request-access screen needs to know about the resource and the
 * signed-in user.
 *
 * @public
 */
export interface RequestAccessOptions {
  /** Client authenticated as the requesting user. The Access API version is applied internally. */
  client: SanityClient
  resourceType?: AccessResourceType
  /** Project or organization id to request access to. */
  resourceId: string
  /** The signed-in user, rendered in the description and account footer. */
  currentUser?: AccessUser | null
  /** Called after a request is successfully submitted, e.g. for analytics. */
  onRequestSubmitted?: (details: {note?: string}) => void
  /** Label overrides for hosts with their own i18n stack. */
  labels?: Partial<RequestAccessLabels>
}

/**
 * What the Access API returned for the caller, read once the screen has
 * mounted.
 *
 * @public
 */
export interface LoadedAccessRequestData {
  accessRequestsHistory: AccessRequest[] | null
  accessRequestEligibilityState: AccessRequestEligibilityState
}

/** @public */
export interface RequestAccessLoad {
  loadPromise: ObservablePromise<LoadedAccessRequestData>
  /** Fetches again, e.g. when the server could not say whether access can be requested. */
  reload: () => void
}

/**
 * Fetches the caller's existing access requests and the server's verdict on
 * whether access can be requested.
 *
 * The fetch starts when the component that calls this hook commits, not while
 * it renders, so a host whose own `Suspense` boundary retries around it does
 * not refetch, and the result is kept while a hidden `<Activity>` conceals the
 * component. Read the promise with `use()` in a child below a `Suspense`
 * boundary, passed to {@link useRequestAccessForm}, never in the component that
 * calls this hook: suspending it would stop the commit that starts the fetch.
 * Remount with a `key` when `client` or `resourceId` change.
 *
 * @public
 */
export function useRequestAccessLoad(
  options: Pick<RequestAccessOptions, 'client' | 'resourceType' | 'resourceId'>,
): RequestAccessLoad {
  const {client, resourceType = 'project', resourceId} = options

  const [createLoad] = useState(
    () => () =>
      combineLatest({
        accessRequestsHistory: defer(() => listMyAccessRequests(client)).pipe(
          catchError(() => of(null)),
        ),
        accessRequestEligibilityState: defer(() =>
          fetchAccessRequestStatus({client, resourceType, resourceId, origin: getRequestUrl()}),
        ),
      }),
  )
  const [load$, setLoad$] = useState(createLoad)
  const loadPromise = useObservablePromise(load$)

  return {loadPromise, reload: () => setLoad$(createLoad())}
}

/** @public */
export interface RequestAccessFormState {
  /** The view to render, with the copy for it. */
  state: RequestAccessViewState
  labels: ResolvedRequestAccessLabels
  /** Id for the heading, which labels the form. */
  titleId: string
  resourceType: AccessResourceType
  note: string
  setNote: (note: string) => void
  maxNoteLength: number
  isSubmitting: boolean
  /** The last submit failed for a reason the views do not cover; show an inline error. */
  submitFailed: boolean
  /** `onSubmit` for the form element. */
  handleSubmit: (event: SubmitEvent<HTMLFormElement>) => void
  /** The title of the login provider of the signed-in user, if it is a known one. */
  providerTitle: string | undefined
}

/**
 * The state and actions of the request-access screen: which view to show, the
 * note being written, and the submit.
 *
 * Suspends on `loadPromise` with `use()`, so call it in a component below a
 * `Suspense` boundary.
 *
 * @public
 */
export function useRequestAccessForm(
  options: RequestAccessOptions & {loadPromise: RequestAccessLoad['loadPromise']},
): RequestAccessFormState {
  const {
    client,
    resourceType = 'project',
    resourceId,
    currentUser,
    onRequestSubmitted,
    loadPromise,
  } = options
  const {accessRequestsHistory, accessRequestEligibilityState} = use(loadPromise)

  // New labels are optional in the public type so existing complete label maps
  // remain source-compatible; the defaults make them present at runtime.
  const labels = {...defaultLabels, ...options.labels} as ResolvedRequestAccessLabels
  const titleId = useId()

  const [note, setNote] = useState('')
  const [submitAccessRequestResult, setSubmitAccessRequestResult] =
    useState<SubmitAccessRequestResult | null>(null)
  const [isSubmitting, startSubmit] = useTransition()

  const providerTitle = getProviderTitle(currentUser?.provider)
  const signedInWithSso = currentUser?.provider?.startsWith('saml-') === true
  const state = deriveRequestAccessViewState({
    accessRequestsHistory,
    accessRequestEligibilityState,
    resourceId,
    submitAccessRequestResult,
    currentUser,
    providerTitle: signedInWithSso ? undefined : providerTitle,
    signedInWithSso,
    labels,
  })

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSubmitting) return
    startSubmit(async () => {
      const trimmedNote = note.trim() || undefined
      const result = await submitAccessRequest({
        client,
        resourceType,
        resourceId,
        note: trimmedNote,
        requestUrl: getRequestUrl(),
      })
      setSubmitAccessRequestResult(result)
      if (result.type === 'submitted') onRequestSubmitted?.({note: trimmedNote})
    })
  }

  return {
    state,
    labels,
    titleId,
    resourceType,
    note,
    setNote,
    maxNoteLength: MAX_ACCESS_REQUEST_NOTE_LENGTH,
    isSubmitting,
    submitFailed: submitAccessRequestResult?.type === 'error',
    handleSubmit,
    providerTitle,
  }
}

// The URL fragment can carry auth tokens (e.g. the #token= login handoff),
// so it must never reach the Access API's logs.
function getRequestUrl(): string | undefined {
  if (typeof window === 'undefined') return undefined
  const url = new URL(window.location.href)
  url.hash = ''
  return url.toString()
}

/**
 * The initials of a user's name, or of their email when they have no name.
 *
 * @public
 */
export function getInitials(user: AccessUser): string | undefined {
  const source = user.name ?? user.email
  if (!source) return undefined
  const parts = source.trim().split(/\s+/)
  const initials = parts
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
  return initials ? initials.toUpperCase() : undefined
}
