import {type ReactNode} from 'react'

import {deriveAccessRequestState} from './deriveAccessRequestState'
import {type ResolvedRequestAccessLabels} from './labels'
import {
  type AccessRequest,
  type AccessRequestEligibilityState,
  type AccessUser,
  type SubmitAccessRequestResult,
} from './types'

/**
 * The view the request-access card is currently showing.
 *
 * @public
 */
export type RequestAccessView = 'form' | 'sent' | 'pending' | 'blocked' | 'sso-enforced'

/**
 * Everything the card renders, copy included: the same state that picks a view
 * is the only thing that knows which words that view needs. Keying copy off
 * `view` alone cannot work, because `blocked` covers a prior decline, a gone
 * resource and four submit failures, each with its own copy.
 *
 * @public
 */
export type RequestAccessViewState = {title: ReactNode; description: ReactNode | null} & (
  | {view: 'form'; expired: boolean}
  | {view: 'sent'}
  | {view: 'pending'}
  | {view: 'blocked'; message: ReactNode; retryable?: boolean}
  | {view: 'sso-enforced'; message: ReactNode; redirectUrl?: string}
)

/**
 * The server's verdict. `null` hands the decision back to the caller's own
 * request history, which resolves the states this endpoint does not.
 */
function deriveServerViewState(
  status: AccessRequestEligibilityState,
  labels: ResolvedRequestAccessLabels,
  providerTitle?: string,
  signedInWithSso?: boolean,
): RequestAccessViewState | null {
  switch (status.state) {
    case 'saml-required':
      return ssoEnforcedState({
        labels,
        providerTitle,
        signedInWithSso,
        redirectUrl: status.redirectUrl,
      })
    case 'resource-not-available':
      // Nothing was submitted, so the submit-failure copy would misdescribe it.
      return {
        view: 'blocked',
        title: labels.resourceNotAvailableTitle,
        description: null,
        message: labels.resourceNotAvailableMessage,
      }
    case 'already-member':
      return blockedState(labels.alreadyMemberTitle, labels.alreadyMemberMessage)
    case 'pending':
      return {view: 'pending', title: labels.sentTitle, description: labels.pendingMessage}
    case 'recently-declined':
      return blockedState(labels.deniedTitle, labels.deniedMessage({}))
    case 'requests-disabled':
      return blockedState(labels.requestsDisabledTitle, labels.requestsDisabledMessage)
    case 'saml-roles-managed':
      return {
        view: 'sso-enforced',
        title: labels.samlRolesManagedTitle,
        description: null,
        message: labels.samlRolesManagedMessage(),
        redirectUrl: status.redirectUrl,
      }
    case 'temporarily-unavailable':
      return unavailableState(labels)
    case 'eligible':
      return null
    default:
      return unavailableState(labels)
  }
}

function unavailableState(labels: ResolvedRequestAccessLabels): RequestAccessViewState {
  return {
    ...blockedState(labels.temporarilyUnavailableTitle, labels.temporarilyUnavailableMessage),
    retryable: true,
  }
}

function blockedState(
  title: ReactNode,
  message: ReactNode,
): Extract<RequestAccessViewState, {view: 'blocked'}> {
  return {view: 'blocked', title, description: null, message}
}

// Reached on mount and after a submit 403, so the title claims neither.
function ssoEnforcedState(options: {
  labels: ResolvedRequestAccessLabels
  providerTitle?: string
  signedInWithSso?: boolean
  redirectUrl?: string
}): RequestAccessViewState {
  const {labels, providerTitle, signedInWithSso, redirectUrl} = options
  return {
    view: 'sso-enforced',
    title: labels.ssoEnforcedTitle,
    description: null,
    message: labels.ssoEnforcedMessage({providerTitle, signedInWithSso}),
    redirectUrl,
  }
}

/** @internal */
export function deriveRequestAccessViewState(options: {
  accessRequestsHistory: AccessRequest[] | null
  accessRequestEligibilityState: AccessRequestEligibilityState
  resourceId: string
  submitAccessRequestResult: SubmitAccessRequestResult | null
  currentUser?: AccessUser | null
  providerTitle?: string
  signedInWithSso?: boolean
  labels: ResolvedRequestAccessLabels
}): RequestAccessViewState {
  const {
    accessRequestsHistory,
    accessRequestEligibilityState,
    resourceId,
    submitAccessRequestResult,
    currentUser,
    providerTitle,
    signedInWithSso,
    labels,
  } = options
  const submitFailure = (message: ReactNode): RequestAccessViewState => ({
    view: 'blocked',
    title: labels.errorTitle,
    description: null,
    message,
  })

  if (submitAccessRequestResult) {
    switch (submitAccessRequestResult.type) {
      case 'submitted':
        return {view: 'sent', title: labels.sentTitle, description: labels.sentDescription}
      case 'sso-enforced':
        return ssoEnforcedState({
          labels,
          providerTitle,
          signedInWithSso,
          redirectUrl: submitAccessRequestResult.redirectUrl,
        })
      case 'denied':
        return submitFailure(labels.deniedMessage({message: submitAccessRequestResult.message}))
      case 'over-limit':
        return submitFailure(labels.overLimitMessage({message: submitAccessRequestResult.message}))
      case 'email-domain-blocked':
      case 'requests-disabled':
        return submitFailure(submitAccessRequestResult.message)
      case 'error':
        // Fall through to the fetched state; the form stays up with an inline error.
        break
      default:
    }
  }

  // The server's verdict outranks the request history: a pending request in an
  // enforced org is already dead, so "pending approval" would be a false
  // promise. It answers `eligible` when it has nothing to say.
  const serverState = deriveServerViewState(
    accessRequestEligibilityState,
    labels,
    providerTitle,
    signedInWithSso,
  )
  if (serverState) return serverState

  // TODO: `pending` and `denied` will be replaced by future content in `accessRequestEligibilityState`
  const state = deriveAccessRequestState(accessRequestsHistory, resourceId)
  if (state === 'pending') {
    return {view: 'pending', title: labels.sentTitle, description: labels.pendingMessage}
  }
  // Derived from prefetch: the user hasn't submitted anything this session,
  // so the title must describe the prior decline, not a failed send.
  if (state === 'denied') {
    return {
      view: 'blocked',
      title: labels.deniedTitle,
      description: null,
      message: labels.deniedMessage({}),
    }
  }
  return {
    view: 'form',
    title: labels.title,
    description: labels.describeNoAccess({email: currentUser?.email}),
    expired: state === 'expired',
  }
}
