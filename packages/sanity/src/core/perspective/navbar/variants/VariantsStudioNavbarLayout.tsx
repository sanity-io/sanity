import {lazy, Suspense, useCallback, useMemo} from 'react'
import {useRouter} from 'sanity/router'

import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {VariantMark} from '../../../variants/components/VariantMark'
import {
  parseVariantStickyParam,
  type VariantSelection,
} from '../../../variants/util/variantSelection'
import {DEFAULT_VARIANT_TYPE_KEY} from '../../../variants/util/variantType'
import {useSetVariant} from '../../useSetVariant'
import {GlobalPerspectiveButton} from '../GlobalPerspectiveButton'

const VariantsStudioNavbar = lazy(() => import('./VariantsStudioNavbar'))

/**
 * What the bar shows while the filters' chunk loads: the chip the filters render on their first
 * pass, before variant types and titles resolve. That is one filter for the default type labelled
 * "Default", with the clear control when the sticky param selects a variant, so the filters
 * replace it without changing its size or moving anything beside it.
 * @internal
 */
export function VariantsStudioNavbarFallback(props: {
  fullWidth?: boolean
  variantSelections: VariantSelection[]
}) {
  const {fullWidth, variantSelections} = props
  const {t} = useTranslation()
  const setVariant = useSetVariant()
  const isSelected = variantSelections.some(
    (selection) => selection.type === DEFAULT_VARIANT_TYPE_KEY,
  )
  const handleClear = useCallback(() => {
    setVariant({type: DEFAULT_VARIANT_TYPE_KEY, variantId: undefined})
  }, [setVariant])

  return (
    <GlobalPerspectiveButton
      data-testid="variants-nav-fallback"
      fullWidth={fullWidth}
      handleClearPerspective={isSelected ? handleClear : undefined}
      icon={<VariantMark size="inline" />}
      text={t('navbar.variant.default')}
    />
  )
}

/**
 * The variants perspective filters, rendered by `StudioNavbar` when variants are enabled.
 * Imported eagerly, since the bar's filters are what load lazily, behind the `Suspense`
 * here, so the bar itself paints with the navbar.
 * @internal
 */
export function VariantsStudioNavbarLayout(props: {
  /**
   * Stretches each filter to its parent's width and leaves "New audience" out of its menu, as in
   * the mobile nav drawer, where the create variant dialog does not fit.
   */
  fullWidth?: boolean
}) {
  const {fullWidth} = props
  const router = useRouter()
  const variantSelections = useMemo(
    () =>
      parseVariantStickyParam(
        typeof router.stickyParams.variant === 'string' ? router.stickyParams.variant : undefined,
      ),
    [router.stickyParams.variant],
  )
  return (
    <Suspense
      fallback={
        <VariantsStudioNavbarFallback fullWidth={fullWidth} variantSelections={variantSelections} />
      }
    >
      <VariantsStudioNavbar fullWidth={fullWidth} variantSelections={variantSelections} />
    </Suspense>
  )
}
