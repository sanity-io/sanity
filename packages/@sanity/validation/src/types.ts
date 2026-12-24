import {
  type ValidationContext as BaseValidationContext,
  type Path,
  type ValidationMarker,
} from '@sanity/types'

import {type LocaleSource} from './i18n/types'
import {type Pace} from './util/pace'

declare module '@sanity/types' {
  /**
   * Extended validation context that includes internationalization
   *
   * Why is this not directly part of `@sanity/types`, you ask?
   * Because `@sanity/types` shouldn't need to depend on the `i18next` package, which it needs
   * for the `TFunction` type. The `ValidationContext` should never have been part of the types
   * module in the first place, but is now unfortunately part of the public API and thus cannot
   * be changed easily.
   *
   * This is a temporary solution until we can remove the `ValidationContext` from the types module,
   * which is likely to happen at the next major version.
   *
   * @public
   */
  interface ValidationContext {
    /**
     * Internationalization utilities, for translation of validation messages
     *
     * See {@link LocaleSource} for details.
     */
    i18n: LocaleSource
  }
}

export type {ValidationContext} from '@sanity/types'

export type LocalReferenceTypeLookup = (id: string) => string | undefined

/**
 * A check that could not run: `client-unavailable` needs a client the run did not get, and
 * `current-user-unavailable` read `currentUser` where there is none.
 *
 * @internal
 */
export interface SkippedValidationCheck {
  path: Path
  reason: 'client-unavailable' | 'current-user-unavailable'
}

export interface InternalValidationContext extends BaseValidationContext {
  __internal?: {
    getDocumentType?: (id: string) => Promise<string | undefined>
    getLocalReferenceType?: LocalReferenceTypeLookup
    customValidation?: boolean
    customValidationConcurrencyLimiter?: {
      ready: (signal?: AbortSignal) => Promise<void>
      release: () => void
      run: <T>(work: () => PromiseLike<T> | T, signal?: AbortSignal) => Promise<T>
    }
    markIncomplete?: () => void
    /** Called for a check that could not run, with the path it validates. */
    onSkippedCheck?: (check: SkippedValidationCheck) => void
    /**
     * Called for a validator that the schema's author wrote, at the path it validates. It returns
     * what to call with the markers, which only happens if the validator runs to the end or throws.
     * Reading `currentUser` where there is none counts as throwing, and is not a skipped check then.
     */
    onCustomCheck?: (path: Path) => (markers: ValidationMarker[]) => void
    /** The run's pacer: what every node of the run waits for before it runs. */
    pace?: Pace
  }
}
