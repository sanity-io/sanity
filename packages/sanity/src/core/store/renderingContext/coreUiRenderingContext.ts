import {catchError, map, type Observable, of, type OperatorFunction, switchMap, tap} from 'rxjs'

import {isRenderedInFrame} from './listCapabilities'
import {
  type CoreUiRenderingContext,
  isCoreUiRenderingContext,
  type StudioRenderingContext,
} from './types'

// Core UI Rendering Context is provided via the URL query string, and remains static the entire
// duration Studio is rendered inside the Core UI iframe.
//
// However, the URL query string is liable to be lost during Studio's lifecycle (for example, when
// the user navigates to a different tool). Therefore, the URL query string is captured as soon as
// this code is evaluated, and later referenced when a consumer subscribes to the store.
const INITIAL_URL_SEARCH = typeof location === 'object' ? location.search : ''

const CORE_UI_MODE_NAME = 'core-ui'
const CORE_UI_CONTEXT_SEARCH_PARAM = '_context'

// The URL query string is also lost across a reload of the frame (for example, Studio's own reload
// buttons), which would otherwise boot Studio outside the Core UI rendering context. The context
// is therefore kept in session storage, which survives a reload of the frame.
const CORE_UI_CONTEXT_STORAGE_KEY = 'sanity-studio:core-ui-rendering-context'

/**
 * Resolves the Core UI rendering context from the URL query string, and keeps it for
 * `storedCoreUiRenderingContext`.
 *
 * @internal
 */
export function coreUiRenderingContext(
  urlSearch: string = INITIAL_URL_SEARCH,
): OperatorFunction<StudioRenderingContext | undefined, StudioRenderingContext | undefined> {
  return switchMap((renderingContext) => {
    if (renderingContext) {
      return of(renderingContext)
    }

    const serializedContext = new URLSearchParams(urlSearch).get(CORE_UI_CONTEXT_SEARCH_PARAM)

    return parseCoreUiRenderingContext(serializedContext).pipe(
      tap((coreUiContext) => {
        if (coreUiContext && serializedContext !== null) {
          writeStoredContext(serializedContext)
        }
      }),
    )
  })
}

/**
 * Falls back to the Core UI rendering context kept by `coreUiRenderingContext` when the URL query
 * string had none. Only trusted inside a frame, so a standalone tab never inherits it.
 *
 * @internal
 */
export function storedCoreUiRenderingContext(): OperatorFunction<
  StudioRenderingContext | undefined,
  StudioRenderingContext | undefined
> {
  return switchMap((renderingContext) => {
    if (renderingContext || !isRenderedInFrame()) {
      return of(renderingContext)
    }

    return parseCoreUiRenderingContext(readStoredContext())
  })
}

function parseCoreUiRenderingContext(
  serializedContext: string | null,
): Observable<CoreUiRenderingContext | undefined> {
  return of(serializedContext).pipe(
    map((serialized) => {
      if (serialized === null) {
        return undefined
      }

      const {mode, env} = JSON.parse(serialized)

      const coreUirenderingContext = {
        name: mode === CORE_UI_MODE_NAME ? 'coreUi' : undefined,
        metadata: {
          environment: env,
        },
      }

      if (isCoreUiRenderingContext(coreUirenderingContext)) {
        return coreUirenderingContext
      }

      return undefined
    }),
    catchError((error) => {
      console.warn('Error parsing rendering context:', error)
      return of(undefined)
    }),
  )
}

// Session storage may be unavailable (for example, blocked in a third-party frame), in which case
// a reload boots Studio without the Core UI rendering context, as it did before it was kept.
function readStoredContext(): string | null {
  try {
    return sessionStorage.getItem(CORE_UI_CONTEXT_STORAGE_KEY)
  } catch {
    return null
  }
}

function writeStoredContext(serializedContext: string): void {
  try {
    sessionStorage.setItem(CORE_UI_CONTEXT_STORAGE_KEY, serializedContext)
  } catch {
    // See `readStoredContext`.
  }
}
