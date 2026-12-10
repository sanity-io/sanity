import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {SearchIcon} from '@sanity/icons/Search'
// oxlint-disable-next-line no-restricted-imports -- the chevron trigger needs the hit-area style only @sanity/ui Button accepts
import {Button, TextInput} from '@sanity/ui'
import {clsx} from 'clsx'
import {type ChangeEvent, lazy, Suspense, useCallback, useState} from 'react'
import {styled} from 'styled-components'
import {Box, Flex} from 'ui5'

import {Menu} from '../../../../ui-components/menu/Menu'
import {MenuButton} from '../../../../ui-components/menuButton/MenuButton'
import {menuOverflowScroller} from '../../../../ui-components/menuButton/menuOverflow.css'
import {useFocusSearchOnOpen} from '../../../../ui-components/menuButton/useFocusSearchOnOpen'
import {useMenuOverflow} from '../../../../ui-components/menuButton/useMenuOverflow'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {ReleaseDetailLinkClicked} from '../../../releases/__telemetry__/releases.telemetry'
import {ReleaseAvatarIcon} from '../../../releases/components/ReleaseAvatar'
import {useReleasesUpsell} from '../../../releases/contexts/upsell/useReleasesUpsell'
import {isReleaseDocument} from '../../../releases/store/types'
import {isVariantId} from '../../../variants/types'
import {DEFAULT_VARIANT_TYPE_KEY} from '../../../variants/util/variantType'
import {oversizedButtonStyle} from '../../styles'
import {type ReleasesNavMenuItemPropsGetter} from '../../types'
import {useGetDefaultPerspective} from '../../useGetDefaultPerspective'
import {useSetPerspective} from '../../useSetPerspective'
import {useSetVariant} from '../../useSetVariant'
import {GlobalPerspectiveButton} from '../GlobalPerspectiveButton'
import {MenuSectionDivider} from '../MenuSectionDivider'
import {usePerspectiveDetailLinkTrigger} from '../PerspectiveDetailLink'
import {useStableMenuWidth} from '../useStableMenuWidth'
import {DimensionColumns, useAppliedAddress} from '../variants/DimensionColumns'
import {ReleasesList, ReleasesMenuFooter} from './ReleasesList'
import {
  globalPerspectiveMenu,
  releasesMenuItemIcon,
  releasesMenuScroller,
  releasesMenuVariantsLayout,
} from './ReleasesMenu.css'
import {useReleasesLabel} from './useReleasesLabel'
import {useScrollIndicatorVisibility} from './useScrollIndicatorVisibility'

const OversizedButton = styled(Button)`
  ${oversizedButtonStyle}
`

// Opened from the menu, so the dialog (form, date handling) is fetched on first use rather
// than with the navbar. Opening the menu starts the fetch, so the chunk is normally there by
// the time the item is clicked and the dialog opens without a wait.
const importCreateReleaseDialog = () =>
  import('../../../releases/components/dialog/CreateReleaseDialog.lazy')

const CreateReleaseDialog = lazy(importCreateReleaseDialog)
const CreateVariantDialog = lazy(
  () => import('../../../variants/components/dialog/CreateVariantDialog.lazy'),
)

function preloadCreateReleaseDialog() {
  importCreateReleaseDialog().catch(() => {
    // Ignored: rendering the lazy dialog surfaces load failures through the error boundary.
  })
}

/**
 * Labelled chip used when variants are on. The classic pill keeps its own
 * label beside a chevron, so this hook work stays off that path.
 */
function ReleasesMenuChip({
  fullWidth,
  ...rest
}: {fullWidth?: boolean} & React.HTMLAttributes<HTMLButtonElement>) {
  const {t} = useTranslation()
  const setPerspective = useSetPerspective()
  const defaultPerspective = useGetDefaultPerspective()
  const {displayTitle, fullTitle, selectedPerspective} = useReleasesLabel()
  // Tooling branch: one menu for the whole address, so the chip names the version and every dimension value.
  const {titles: addressTitles} = useAppliedAddress()
  const addressText = [displayTitle, ...addressTitles].join(' · ')
  // Drafts disabled coerces the default name to `published`, so a truthy name
  // is not enough to tell a selection from the default perspective.
  const canClearPerspective = selectedPerspective !== defaultPerspective
  // The tooltip names what kind of value the chip shows, as the variants chip names its type:
  // a release, or a version of the document (Drafts, Published)
  const pickerLabel = isReleaseDocument(selectedPerspective)
    ? t('release.navbar.chip-label.release')
    : t('release.navbar.chip-label.version')

  const handleClearPerspective = useCallback(() => {
    setPerspective(undefined)
  }, [setPerspective])

  return (
    <GlobalPerspectiveButton
      data-testid="global-perspective-menu-button"
      data-tour-anchor="navbar-releases-menu"
      fullText={addressTitles.length ? [fullTitle, ...addressTitles].join(' · ') : fullTitle}
      fullWidth={fullWidth}
      handleClearPerspective={canClearPerspective ? handleClearPerspective : undefined}
      icon={
        <ReleaseAvatarIcon
          release={selectedPerspective}
          size="small"
          className={releasesMenuItemIcon}
        />
      }
      text={addressText}
      pickerLabel={pickerLabel}
      {...rest}
    />
  )
}

export function ReleasesMenu({
  fullWidth,
  selectedPerspectiveName,
  areReleasesEnabled = true,
  menuItemProps,
  showDetailLinks = false,
  variantsEnabled = false,
}: {
  /** Stretches the trigger to its parent's width. */
  fullWidth?: boolean
  selectedPerspectiveName: string | undefined
  areReleasesEnabled: boolean
  menuItemProps?: ReleasesNavMenuItemPropsGetter
  /**
   * Shows a link to each release's page next to it. Only the navbar's global perspective picker
   * does: a picker that chooses a perspective for something else must not navigate away.
   */
  showDetailLinks?: boolean
  /**
   * Which trigger and layout to render. Variants studios get the labelled chip and the beta's
   * menu layout. Everyone else gets the chevron that sits in the classic releases pill, and the
   * menu as it was before the beta.
   */
  variantsEnabled?: boolean
}): React.JSX.Element {
  const {t} = useTranslation()
  // With releases off the menu lists no releases, so the search doesn't offer to find any.
  const filterPlaceholder = !variantsEnabled
    ? t('release.navbar.filter-placeholder')
    : areReleasesEnabled
      ? t('release.navbar.filter-placeholder-variants')
      : t('release.navbar.filter-placeholder-no-releases')
  const [createBundleDialogOpen, setCreateBundleDialogOpen] = useState(false)
  const [filterQuery, setFilterQuery] = useState('')
  const {handleOpenDialog: handleOpenReleasesUpsellDialog, mode: releasesUpsellMode} =
    useReleasesUpsell()
  const {menuRef, menuStyle, lockMenuWidth, resetMenuWidth} = useStableMenuWidth()
  const {scrollerRef, onOpen: scrollListToSelection} = useMenuOverflow()
  // The same focus-on-open as every searchable perspective menu (the document header's too)
  const focusSearchField = useFocusSearchOnOpen()
  // Without variants, the list pins Published and Drafts to its top and the actions to its bottom
  // (with variants, nothing is pinned and the actions sit below the list). Its scroll padding
  // is their height plus the list's 4px, so a row scrolled into view (the selected release when
  // the menu opens, or by the keyboard) stops clear of them instead of under them.
  const menuScrollerRef = useCallback(
    (element: HTMLDivElement | null) => {
      const releaseOverflow = scrollerRef(element)
      if (!element) return releaseOverflow
      const pinnedHeight = (edge: 'top' | 'bottom') =>
        element.querySelector<HTMLElement>(`[data-menu-pinned="${edge}"]`)?.offsetHeight ?? 0
      const updateScrollPadding = () => {
        element.style.scrollPaddingTop = `${pinnedHeight('top') + 4}px`
        element.style.scrollPaddingBottom = `${pinnedHeight('bottom') + 4}px`
      }
      const resizeObserver = new ResizeObserver(updateScrollPadding)
      resizeObserver.observe(element)
      for (const child of Array.from(element.children)) resizeObserver.observe(child)
      updateScrollPadding()
      return () => {
        resizeObserver.disconnect()
        releaseOverflow?.()
      }
    },
    [scrollerRef],
  )
  const handleOpen = useCallback(() => {
    lockMenuWidth()
    preloadCreateReleaseDialog()
    if (variantsEnabled) scrollListToSelection()
  }, [lockMenuWidth, scrollListToSelection, variantsEnabled])

  const {isRangeVisible, resetRangeVisibility, setScrollContainer, scrollElementRef} =
    useScrollIndicatorVisibility()
  const handleOpenBundleDialog = useCallback(() => {
    if (releasesUpsellMode === 'upsell') {
      handleOpenReleasesUpsellDialog()
      return
    }
    setCreateBundleDialogOpen(true)
  }, [releasesUpsellMode, handleOpenReleasesUpsellDialog])

  const handleClose = useCallback(() => {
    setCreateBundleDialogOpen(false)
  }, [])

  // New variant definition, at the foot of the menu while the navbar has no variants menu: a
  // created variant is selected, as the variants menu's New audience does
  const [creatingVariantDefinition, setCreatingVariantDefinition] = useState(false)
  const setVariant = useSetVariant()
  const handleCreateVariantDefinition = useCallback(() => setCreatingVariantDefinition(true), [])
  const handleCancelVariantDefinition = useCallback(() => setCreatingVariantDefinition(false), [])
  const handleVariantDefinitionCreated = useCallback(
    (createdVariantId: string, createdType: string) => {
      setCreatingVariantDefinition(false)
      if (isVariantId(createdVariantId)) {
        setVariant({type: createdType, variantId: createdVariantId})
      }
    },
    [setVariant],
  )

  const handleFilterChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setFilterQuery(event.currentTarget.value)
  }, [])

  const handleMenuClose = useCallback(() => {
    resetRangeVisibility()
    resetMenuWidth()
    setFilterQuery('')
  }, [resetMenuWidth, resetRangeVisibility])

  const {triggerRef, handleNavigate: handleNavigateToRelease} = usePerspectiveDetailLinkTrigger(
    ReleaseDetailLinkClicked,
    {location: 'navbar_menu'},
  )

  return (
    <>
      <MenuButton
        button={
          variantsEnabled ? (
            <ReleasesMenuChip fullWidth={fullWidth} />
          ) : (
            <OversizedButton
              aria-label={t('release.navbar.open-releases')}
              data-testid="global-perspective-menu-button"
              iconRight={ChevronDownIcon}
              mode="bleed"
              padding={2}
              radius="full"
            />
          )
        }
        id="releases-menu"
        onClose={handleMenuClose}
        onOpen={handleOpen}
        ref={triggerRef}
        menu={
          <Menu
            className={clsx(globalPerspectiveMenu, variantsEnabled && releasesMenuVariantsLayout)}
            data-testid="release-menu"
            ref={menuRef}
            padding={0}
            style={menuStyle}
          >
            {/* Tooling branch: ONE menu for the address. The version column (search, Published, Drafts, releases,
            actions) stays as it was; the dimension columns sit beside it, filtered by the same search. */}
            <Flex flexDirection="row" overflow="hidden">
              <Flex
                flexDirection="column"
                overflow="hidden"
                style={variantsEnabled ? {width: 320, flexShrink: 0} : {flex: 1}}
              >
                {/* With variants: 4px below the field, the rule, then the first section's 4px top
            padding, an 8px gap to the first row */}
                <Box
                  flexShrink={0}
                  borderBottom={!variantsEnabled}
                  padding={variantsEnabled ? undefined : 2}
                  paddingX={variantsEnabled ? 2 : undefined}
                  paddingTop={variantsEnabled ? 2 : undefined}
                  paddingBottom={variantsEnabled ? 1 : undefined}
                >
                  <TextInput
                    aria-label={filterPlaceholder}
                    data-testid="global-perspective-filter"
                    fontSize={1}
                    icon={SearchIcon}
                    onChange={handleFilterChange}
                    placeholder={filterPlaceholder}
                    radius={2}
                    ref={focusSearchField}
                    value={filterQuery}
                  />
                  {variantsEnabled && <MenuSectionDivider placement="end" />}
                </Box>
                <Flex
                  className={
                    variantsEnabled ? clsx(menuOverflowScroller, releasesMenuScroller) : undefined
                  }
                  flexDirection="column"
                  overflowY="auto"
                  ref={variantsEnabled ? menuScrollerRef : undefined}
                >
                  <ReleasesList
                    areReleasesEnabled={areReleasesEnabled}
                    filterQuery={filterQuery}
                    setScrollContainer={setScrollContainer}
                    isRangeVisible={isRangeVisible}
                    scrollElementRef={scrollElementRef}
                    selectedPerspectiveName={selectedPerspectiveName}
                    handleOpenBundleDialog={handleOpenBundleDialog}
                    menuItemProps={menuItemProps}
                    onNavigateToRelease={showDetailLinks ? handleNavigateToRelease : undefined}
                    variantsEnabled={variantsEnabled}
                  />
                </Flex>
                {variantsEnabled && filterQuery.trim().length === 0 && (
                  <ReleasesMenuFooter
                    areReleasesEnabled={areReleasesEnabled}
                    handleOpenBundleDialog={handleOpenBundleDialog}
                    onCreateVariantDefinition={handleCreateVariantDefinition}
                  />
                )}
              </Flex>
              {variantsEnabled && <DimensionColumns filterQuery={filterQuery} />}
            </Flex>
          </Menu>
        }
        popover={{
          __unstable_margins: [0, 0, 32, 0],
          constrainSize: true,
          fallbackPlacements: ['bottom-end'],
          placement: 'bottom-end',
          portal: true,
          // @ts-expect-error PopoverProps doesn't include `style`, but the Popover implementation accepts it via React.HTMLProps<HTMLDivElement>
          style: {overflow: 'hidden'} as React.CSSProperties,
          tone: 'default',
          zOffset: 3000,
        }}
      />
      {createBundleDialogOpen && (
        <Suspense fallback={null}>
          <CreateReleaseDialog onCancel={handleClose} onSubmit={handleClose} origin="structure" />
        </Suspense>
      )}
      {creatingVariantDefinition && (
        <Suspense fallback={null}>
          <CreateVariantDialog
            location="navbar_menu"
            onCancel={handleCancelVariantDefinition}
            onSubmit={handleVariantDefinitionCreated}
            type={DEFAULT_VARIANT_TYPE_KEY}
          />
        </Suspense>
      )}
    </>
  )
}
