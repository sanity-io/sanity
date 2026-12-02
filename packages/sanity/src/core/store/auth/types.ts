import {type SanityClient} from '@sanity/client'
import {type CurrentUser} from '@sanity/types'
import {type ComponentType} from 'react'
import {type Observable} from 'rxjs'

import {type LegacyCallbackResult} from './legacy/types'
import {type OAuthCallbackResult} from './oauth/types'

/** @internal */
export type AuthProbeResult = {authenticated: false} | {authenticated: true; id: string}

/**
 * The interface used by the Studio that produces a `SanityClient` and
 * `CurrentUser` that gets passed to the resulting `Workspace`s and `Source`s.
 *
 * NOTE: This interface is primarily for internal use. Refer to
 * `createAuthStore` instead.
 *
 * @beta
 * @hidden
 */
export interface AuthStore {
  /**
   * Emits `AuthState`s. This should update when the user's auth state changes.
   * E.g. After a login, a new `AuthState` could be emitted with a non-null
   * `currentUser` and `authenticated: true`
   *
   * NOTE: all auth store implementations should emit on subscribe using
   * something like shareReplay(1) to ensure all new subscribers get an
   * `AuthState` value on subscribe
   */
  state: Observable<AuthState>

  /**
   * Emits auth tokens, or `null` if not configured to use them or they do not exist. Must replay
   * its latest value to new subscribers, like a `BehaviorSubject`: the realtime connection
   * subscribes again for every socket it opens.
   */
  token?: Observable<string | null>
  /**
   * Custom auth stores are expected to implement a UI that initiates the user's
   * authentication. For the typical case in `createAuthStore`, this means
   * loading the providers and showing them as options to the user.
   */
  LoginComponent?: ComponentType<LoginComponentProps>
  /**
   * Custom auth stores can implement a function that runs when the user logs
   * out. The implementation is expected to remove all credentials both locally
   * and on the server.
   *
   * `reason` is set when the Studio logs the user out because the API rejected
   * the session (`SIO-401-AEX` expired, `SIO-401-ANF` not found), and missing
   * when the user signed out.
   */
  logout?: (options?: {reason?: 'session-expired' | 'session-not-found'}) => Promise<void>
  /**
   * Custom auth stores can implement a function that is designated to run when
   * the Studio loads (e.g. to trade a session ID for a token in cookie-less
   * mode). Within the Studio, this is called within the `AuthBoundary`.
   *
   * The returned promise MUST always settle — promptly when there is no
   * callback to process: the `AuthBoundary` holds its loading screen on an
   * unauthenticated state until it does (the state may be a stale
   * pre-exchange probe result). A promise that never settles leaves
   * logged-out users on the loading screen indefinitely.
   */
  handleCallbackUrl?: () => Promise<HandleCallbackResult>
  /**
   * Optional. A lightweight check of who is signed in: the id of the user the API accepts the
   * store's current credential for, or `undefined` when signed out. Answers without the side
   * effects of `state` (no writes to storage or broadcast channels, no token renewals), and asks
   * again when the store sees its credential change.
   *
   * @internal
   */
  currentUserId?: Observable<string | undefined>
}

/**
 * The unit an `AuthStore` emits to determine the user's authentication state.
 *
 * @beta
 * @hidden
 */
export interface AuthState {
  /**
   * Similar to a logged-in flag. This state is used in places like the
   * `AuthBoundary` to determine whether or not it should render the
   * `NotAuthenticatedComponent`. Implementers may choose to set this to `true`
   * while also also emitting a `currentUser` of `null` if a `null` user is
   * accepted (e.g. a project that doesn't require a login)
   */
  authenticated: boolean
  /**
   * The value of the user logged in or `null` if none is provided
   */
  currentUser: CurrentUser | null
  /**
   * A client that is expected to be pre-configured to allow for any downstream
   * requests in the Studio
   */
  client: SanityClient
}

/**
 * @beta
 * @hidden
 */
export type LoginComponentProps =
  | {
      projectId: string
      /** @deprecated use redirectPath instead */
      basePath: string
      redirectPath?: string
      /**
       * Invoked when the user chooses to switch workspaces from the login screen
       * (e.g. when the active workspace has no usable login providers). Only
       * provided when more than one workspace is available to switch to.
       */
      onChooseAnotherWorkspace?: () => void
    }
  | {
      projectId: string
      redirectPath: string
      /** @deprecated use redirectPath instead */
      basePath?: string
      /**
       * Invoked when the user chooses to switch workspaces from the login screen
       * (e.g. when the active workspace has no usable login providers). Only
       * provided when more than one workspace is available to switch to.
       */
      onChooseAnotherWorkspace?: () => void
    }

/**
 * Result returned from `handleCallbackUrl` describing what happened during
 * the auth callback flow. Used for telemetry, diagnostics, and error handling
 * in the AuthBoundary. `loginMethod` tells the legacy store's result from the
 * OAuth store's.
 *
 * @internal
 */
export type HandleCallbackResult = LegacyCallbackResult | OAuthCallbackResult

export type {LegacyCallbackResult, OAuthCallbackResult}
