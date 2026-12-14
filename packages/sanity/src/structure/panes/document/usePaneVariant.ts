import {useCallback, useEffect, useMemo} from 'react'
import {useRouter} from 'sanity/router'

import {useGetDefaultPerspective} from '../../../core/perspective/useGetDefaultPerspective'
import {getPerspectiveParam} from '../../../core/perspective/useSetPerspective'
import {type SetVariant} from '../../../core/perspective/useSetVariant'
import {
  parseVariantStickyParam,
  serializeVariantStickyParam,
  updateVariantSelection,
} from '../../../core/variants/util/variantSelection'
import {DEFAULT_VARIANT_TYPE_KEY} from '../../../core/variants/util/variantType'
import {usePaneRouter} from '../../components/paneRouter/usePaneRouter'

/** The pane param that holds a document pane's own variant selection. */
export const LOCAL_VARIANT_PARAM = 'localVariant'

/** The pane param's value for an explicit Default: the pane shows Default whatever the navbar picks. */
export const LOCAL_VARIANT_NONE = '-'

/**
 * The variant selection a document pane shows, in the sticky `variant` param's format:
 * - no pane param: the pane follows the navbar (the global `variant` sticky param);
 * - the pane param `-`: the pane shows Default, whatever the navbar picks;
 * - any other pane param: the pane shows that selection, whatever the navbar picks.
 *
 * @internal
 */
export function resolvePaneVariant(
  localParam: string | undefined,
  globalParam: string | undefined,
): {local: boolean; variant: string | undefined} {
  if (localParam === undefined) {
    return {local: false, variant: globalParam || undefined}
  }
  if (localParam === LOCAL_VARIANT_NONE || localParam === '') {
    return {local: true, variant: undefined}
  }
  return {local: true, variant: localParam}
}

/** Two selections in the sticky param's format are the same when they select the same variants. */
export function isSameVariantSelection(a: string | undefined, b: string | undefined): boolean {
  return (
    serializeVariantStickyParam(parseVariantStickyParam(a || undefined)) ===
    serializeVariantStickyParam(parseVariantStickyParam(b || undefined))
  )
}

/**
 * A document pane's own variant. The pane starts by following the navbar. Picking a variant in the
 * pane (its header's Variant picker, the document inventory, a banner) holds that variant for this
 * pane only, in the pane's router params, so other panes and the document list keep the navbar's.
 * `follow` clears the pane's own variant, and the pane follows the navbar again.
 *
 * With `keepInStep` (the pane's perspective provider passes it, so it runs once per pane), the pane
 * also follows again by itself once its variant and the navbar's are the same, whichever side moved.
 *
 * @internal
 */
export function usePaneVariant(keepInStep = false): {
  /** The pane holds a variant of its own. */
  local: boolean
  /** The pane's selection, in the sticky `variant` param's format; `undefined` is Default. */
  variant: string | undefined
  /** The navbar's selection, in the same format. */
  globalVariant: string | undefined
  /** Picks a variant for this pane. A perspective given with it still changes the navbar's. */
  setVariant: SetVariant
  /** Clears the pane's own variant: the pane follows the navbar again. */
  follow: () => void
} {
  const router = useRouter()
  const {params, setParams} = usePaneRouter()
  const defaultPerspective = useGetDefaultPerspective()

  const globalVariant =
    typeof router.stickyParams.variant === 'string' && router.stickyParams.variant
      ? router.stickyParams.variant
      : undefined
  const localParam = params?.[LOCAL_VARIANT_PARAM]
  const {local, variant} = useMemo(
    () => resolvePaneVariant(localParam, globalVariant),
    [globalVariant, localParam],
  )

  const withoutLocal = useCallback(() => {
    const rest: Record<string, string | undefined> = {...params}
    delete rest[LOCAL_VARIANT_PARAM]
    return rest
  }, [params])

  const follow = useCallback(() => setParams(withoutLocal()), [setParams, withoutLocal])

  const setVariant = useCallback<SetVariant>(
    (options) => {
      const {type = DEFAULT_VARIANT_TYPE_KEY, variantId, perspective} = options
      const next = serializeVariantStickyParam(
        updateVariantSelection(parseVariantStickyParam(variant), type, variantId),
      )
      const nextParams = withoutLocal()
      // A scheduled draft open in this pane only holds a version of the variant it was opened for
      delete nextParams.scheduledDraft
      // The navbar's selection: the pane follows it again
      if (!isSameVariantSelection(next ?? undefined, globalVariant)) {
        nextParams[LOCAL_VARIANT_PARAM] = next ?? LOCAL_VARIANT_NONE
      }
      // A version picked with the variant (the document inventory) still moves the navbar's
      // perspective: the pane keeps only its variant. Both change in one navigation.
      const sticky = perspective
        ? {
            excludedPerspectives: '',
            perspective: getPerspectiveParam(perspective, defaultPerspective),
          }
        : undefined
      setParams(nextParams, sticky)
    },
    [defaultPerspective, globalVariant, setParams, variant, withoutLocal],
  )

  // The navbar reached the pane's variant, or the pane picked the navbar's: follow again, quietly
  const inStep = keepInStep && local && isSameVariantSelection(variant, globalVariant)
  useEffect(() => {
    if (inStep) setParams(withoutLocal())
  }, [inStep, setParams, withoutLocal])

  return {local, variant, globalVariant, setVariant, follow}
}
