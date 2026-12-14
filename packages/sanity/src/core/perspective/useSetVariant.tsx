import {use, useCallback} from 'react'
import {PaneSetVariantContext} from 'sanity/_singletons'
import {type RouterState, useRouter} from 'sanity/router'

import {type SystemBundle} from '../util/draftUtils'
import {type SystemVariant} from '../variants/types'
import {
  parseVariantStickyParam,
  serializeVariantStickyParam,
  updateVariantSelection,
} from '../variants/util/variantSelection'
import {DEFAULT_VARIANT_TYPE_KEY} from '../variants/util/variantType'
import {type ReleaseId} from './types'
import {useGetDefaultPerspective} from './useGetDefaultPerspective'
import {getPerspectiveParam} from './useSetPerspective'

type SetVariantOptions =
  | {
      variantId: SystemVariant['_id'] | undefined
      /** Variant type to update. Defaults to `variant`, preserving other types. */
      type?: string
      perspective?: SystemBundle | ReleaseId
      /** Router state to navigate to in the same navigation, eg to open a document pane. */
      state?: RouterState
      /**
       * Inside a document pane a pick is the pane's own by default (`pane`); `global` sets the
       * studio-wide variant there too. Outside a document pane every pick is global.
       */
      scope?: 'pane' | 'global'
    }
  | {
      variantId?: SystemVariant['_id']
      type?: string
      perspective: SystemBundle | ReleaseId
      state?: RouterState
      scope?: 'pane' | 'global'
    }

/**
 * @hidden
 * @alpha
 */
export type SetVariant = (options: SetVariantOptions) => void

/**
 * The sticky params {@link useSetVariant} navigates with: `variant` with the selection of one type
 * replaced, and the perspective params when a perspective is given. `null` removes a param.
 * For a navigation that changes other router state too, so it can update everything at once.
 *
 * @internal
 */
export function getVariantStickyParams(
  {variantId, type = DEFAULT_VARIANT_TYPE_KEY, perspective}: SetVariantOptions,
  currentVariantParam: string | undefined,
  defaultPerspective: SystemBundle,
): Record<string, string | null> {
  const current = parseVariantStickyParam(currentVariantParam)

  return {
    variant: serializeVariantStickyParam(updateVariantSelection(current, type, variantId)),
    ...(perspective
      ? {
          excludedPerspectives: null,
          perspective: getPerspectiveParam(perspective, defaultPerspective),
        }
      : {}),
  }
}

/**
 * React hook to set the variant in the router.
 * Optionally sets the perspective, and the router state (the panes), in the same navigation, so
 * they are updated atomically (a single history entry, no intermediate render).
 *
 * Inside a document pane (see `PaneSetVariantContext`) a pick is that pane's own variant, so the
 * document list and the other panes keep the navbar's: unless it navigates elsewhere (`state`) or
 * asks for `scope: 'global'`. Outside a document pane, as in the navbar, it sets the studio-wide
 * variant.
 * Do not use in production, this can change in any release.
 * @internal
 */
export function useSetVariant(): SetVariant {
  const router = useRouter()
  const defaultPerspective = useGetDefaultPerspective()
  const setPaneVariant = use(PaneSetVariantContext)

  return useCallback<SetVariant>(
    (options) => {
      if (setPaneVariant && !options.state && options.scope !== 'global') {
        setPaneVariant(options)
        return
      }
      router.navigate({
        ...(options.state ? {state: options.state} : {}),
        stickyParams: getVariantStickyParams(
          options,
          typeof router.stickyParams.variant === 'string' ? router.stickyParams.variant : undefined,
          defaultPerspective,
        ),
      })
    },
    [router, defaultPerspective, setPaneVariant],
  )
}
