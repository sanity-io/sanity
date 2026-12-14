import {ArrowTopRightIcon} from '@sanity/icons/ArrowTopRight'
import {CalendarIcon} from '@sanity/icons/Calendar'
import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {RhombusFilledIcon} from '@sanity/icons/RhombusFilled'
import {SearchIcon} from '@sanity/icons/Search'
// oxlint-disable-next-line no-restricted-imports -- the chevron trigger needs the hit-area style only @sanity/ui Button accepts
import {Button, TextInput} from '@sanity/ui'
import {clsx} from 'clsx'
import {type ChangeEvent, lazy, Suspense, useCallback, useRef, useState} from 'react'
import {styled} from 'styled-components'
import {Box, Flex, VStack} from 'ui5'

import {Menu} from '../../../../ui-components/menu/Menu'
import {MenuButton} from '../../../../ui-components/menuButton/MenuButton'
import {menuOverflowScroller} from '../../../../ui-components/menuButton/menuOverflow.css'
import {useMenuOverflow} from '../../../../ui-components/menuButton/useMenuOverflow'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {ReleaseDetailLinkClicked} from '../../../releases/__telemetry__/releases.telemetry'
import {CreateReleaseMenuItem} from '../../../releases/components/CreateReleaseMenuItem'
import {ReleaseAvatarIcon} from '../../../releases/components/ReleaseAvatar'
import {useReleasesUpsell} from '../../../releases/contexts/upsell/useReleasesUpsell'
import {isReleaseDocument} from '../../../releases/store/types'
import {useActiveReleases} from '../../../releases/store/useActiveReleases'
import {isCardinalityOneRelease} from '../../../util/releaseUtils'
import {VariantMark} from '../../../variants/components/VariantMark'
import {VariantsMark} from '../../../variants/components/VariantsMark'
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
import {
  NoReleaseMark,
  PerspectiveMenuGroupHeading,
  PerspectiveMenuSummaryRow,
  PerspectiveMenuViewHeader,
} from './PerspectiveMenuRows'
import {ReleasesList} from './ReleasesList'
import {
  globalPerspectiveMenu,
  releasesMenuItemIcon,
  releasesMenuScroller,
  releasesMenuVariantsLayout,
} from './ReleasesMenu.css'
import {useReleasesLabel} from './useReleasesLabel'
import {useScrollIndicatorVisibility} from './useScrollIndicatorVisibility'
import {
  NewVariantDefinitionMenuItem,
  ViewVariantDefinitionsMenuItem,
} from './VariantDefinitionMenuItems'
import {useSelectedVariantTitle, useVariantRows, VariantMenuSection} from './VariantMenuSection'
import {ViewContentReleasesMenuItem} from './ViewContentReleasesMenuItem'

const OversizedButton = styled(Button)`
  ${oversizedButtonStyle}
`

// Opened from the menu, so the dialog (form, date handling) is fetched on first use rather
// than with the navbar. Opening the menu starts the fetch, so the chunk is normally there by
// the time the item is clicked and the dialog opens without a wait.
/** The variant colour, as `VariantMark` paints it. */
const VARIANT_MARK_COLOR = 'var(--card-badge-suggest-icon-color)'
/** Default and No release: real but neutral (Default) or absent (No release), so muted. */
const MUTED_MARK_COLOR = 'var(--card-muted-fg-color)'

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
  // The chip names the whole view: the version or release, then the variant when one is picked
  const variantTitle = useSelectedVariantTitle()
  // The variant follows the version or release in the chip, led by its mark rather than a dot
  // Drafts disabled coerces the default name to `published`, so a truthy name
  // is not enough to tell a selection from the default perspective.
  // Clearing resets the variant too, so the chip's × always returns to the default view
  const canClearPerspective = selectedPerspective !== defaultPerspective || Boolean(variantTitle)
  // The tooltip names what kind of value the chip shows, as the variants chip names its type:
  // a release, or a version of the document (Drafts, Published)
  const pickerLabel = isReleaseDocument(selectedPerspective)
    ? t(
        variantTitle
          ? 'release.navbar.chip-label.release-and-variant'
          : 'release.navbar.chip-label.release',
      )
    : t(
        variantTitle
          ? 'release.navbar.chip-label.version-and-variant'
          : 'release.navbar.chip-label.version',
      )

  const setVariant = useSetVariant()
  const handleClearPerspective = useCallback(() => {
    if (variantTitle) {
      // One navigation for both, so the studio never shows the release without its variant
      setVariant({variantId: undefined, perspective: defaultPerspective})
    } else {
      setPerspective(undefined)
    }
  }, [defaultPerspective, setPerspective, setVariant, variantTitle])

  return (
    <GlobalPerspectiveButton
      data-testid="global-perspective-menu-button"
      fullText={fullTitle}
      fullWidth={fullWidth}
      handleClearPerspective={canClearPerspective ? handleClearPerspective : undefined}
      icon={
        <ReleaseAvatarIcon
          release={selectedPerspective}
          size="small"
          className={releasesMenuItemIcon}
        />
      }
      text={displayTitle}
      secondary={
        variantTitle ? {icon: <VariantMark size="inline" />, text: variantTitle} : undefined
      }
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
  // With variants the menu shows one dimension per row and opens a dimension's full list in place:
  // 'root' is the first view, 'variant' and 'release' the full lists
  const [view, setView] = useState<'root' | 'variant' | 'release'>('root')
  const {handleOpenDialog: handleOpenReleasesUpsellDialog, mode: releasesUpsellMode} =
    useReleasesUpsell()
  const {menuRef, menuStyle, lockMenuWidth, resetMenuWidth} = useStableMenuWidth()
  const {scrollerRef, onOpen: scrollListToSelection} = useMenuOverflow()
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
    setView('root')
  }, [resetMenuWidth, resetRangeVisibility])

  // The row or back button that switched the view unmounts with it, which would drop focus to the
  // page: the search field takes it, in every view, so typing filters the list in view
  const searchRef = useRef<HTMLInputElement | null>(null)
  const openView = useCallback((next: 'root' | 'variant' | 'release') => {
    setFilterQuery('')
    setView(next)
    requestAnimationFrame(() => searchRef.current?.focus())
  }, [])
  const variantTitle = useSelectedVariantTitle()
  const {displayTitle: perspectiveTitle, selectedPerspective} = useReleasesLabel()
  const selectedReleaseTitle = isReleaseDocument(selectedPerspective) ? perspectiveTitle : undefined
  const variantMatchCount = useVariantRows(view === 'root' ? filterQuery : '').length
  // Counts for the full lists' title bars: variant definitions (Default aside) and releases
  const variantDefinitionCount = Math.max(useVariantRows('').length - 1, 0)
  const {data: activeReleases} = useActiveReleases()
  const releaseCount = activeReleases.filter((release) => !isCardinalityOneRelease(release)).length
  const isFiltering = filterQuery.trim().length > 0
  // Each dimension keeps one mark on its row and on its full list's back row, so the two read as
  // one place: the variant mark, and the calendar the release links in the footer use
  // Marks as icon components, so they sit in the menu's icon column like every other icon
  const variantMark = RhombusFilledIcon
  // A picked release shows its own type icon, as a picked variant shows its rhombus; with none
  // picked, an empty ring says nothing is applied
  const releaseMark = isReleaseDocument(selectedPerspective) ? (
    <ReleaseAvatarIcon release={selectedPerspective} size="small" />
  ) : (
    NoReleaseMark
  )
  // With variants, the first view shows Published and Drafts and puts the releases behind their
  // row; a search lists every match
  const listSection: 'all' | 'system' | 'releases' = !variantsEnabled
    ? 'all'
    : view === 'release'
      ? 'releases'
      : isFiltering
        ? 'all'
        : 'system'
  const viewPlaceholder =
    view === 'variant'
      ? t('navbar.variant.menu.search-variants')
      : view === 'release'
        ? t('release.navbar.search-releases')
        : areReleasesEnabled
          ? t('release.navbar.filter-placeholder-with-variants')
          : filterPlaceholder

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
            // Wide enough for a release title and its date on one line each
            style={variantsEnabled ? {minWidth: 320, ...menuStyle} : menuStyle}
          >
            {/* With variants: 4px below the field, the rule, then the first section's 4px top
            padding, an 8px gap to the first row */}
            {variantsEnabled && view !== 'root' && (
              // The list's title bar, above its search: it names where you are and how to go back
              <Box flexShrink={0} paddingX={2} paddingTop={2}>
                <PerspectiveMenuViewHeader
                  backLabel={t('release.navbar.back')}
                  count={view === 'variant' ? variantDefinitionCount : releaseCount}
                  icon={view === 'variant' ? <VariantsMark /> : CalendarIcon}
                  iconColor={
                    view === 'variant' ? 'var(--card-badge-suggest-icon-color)' : undefined
                  }
                  label={
                    view === 'variant'
                      ? t('navbar.variant.menu.section-variant')
                      : t('release.navbar.section-release')
                  }
                  onBack={() => openView('root')}
                  testId={`perspective-menu-header-${view}`}
                />
              </Box>
            )}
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
                placeholder={variantsEnabled ? viewPlaceholder : filterPlaceholder}
                ref={searchRef}
                radius={2}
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
              {(!variantsEnabled || view !== 'variant') && (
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
                  section={listSection}
                  hideNoMatches={variantsEnabled && view === 'root' && variantMatchCount > 0}
                />
              )}
              {variantsEnabled && view === 'root' && !isFiltering && (
                // Option B: one group per dimension, each with its heading, its current value
                // (opens the full list in place), its links and its create action. Each group is
                // padded like the menu's other groups, with its rule first, so the space above
                // and below every rule is the same.
                <>
                  <Box paddingX={2} paddingY={1}>
                    <MenuSectionDivider placement="start" />
                    <VStack gap={1}>
                      <PerspectiveMenuGroupHeading
                        icon={<VariantsMark />}
                        iconColor="var(--card-badge-suggest-icon-color)"
                        label={t('navbar.variant.menu.section-variant')}
                        testId="perspective-menu-variant-group"
                      />
                      <PerspectiveMenuSummaryRow
                        mark={variantMark}
                        markColor={variantTitle ? VARIANT_MARK_COLOR : MUTED_MARK_COLOR}
                        onOpen={() => openView('variant')}
                        testId="perspective-menu-variant-row"
                        value={variantTitle ?? t('navbar.variant.default')}
                      />
                      <ViewVariantDefinitionsMenuItem
                        icon={ArrowTopRightIcon}
                        text={t('navbar.variant.menu.view-all-variant-definitions')}
                      />
                      <NewVariantDefinitionMenuItem onCreate={handleCreateVariantDefinition} />
                    </VStack>
                  </Box>
                  {areReleasesEnabled && (
                    <Box paddingX={2} paddingTop={1} paddingBottom={2}>
                      <MenuSectionDivider placement="start" />
                      <VStack gap={1}>
                        <PerspectiveMenuGroupHeading
                          icon={CalendarIcon}
                          label={t('release.navbar.section-release')}
                          testId="perspective-menu-release-group"
                        />
                        <PerspectiveMenuSummaryRow
                          mark={releaseMark}
                          markColor={selectedReleaseTitle ? undefined : MUTED_MARK_COLOR}
                          onOpen={() => openView('release')}
                          testId="perspective-menu-release-row"
                          value={selectedReleaseTitle ?? t('release.navbar.no-release')}
                        />
                        {/* One link to the Releases page, whose tabs hold releases and scheduled
                        drafts */}
                        <ViewContentReleasesMenuItem
                          icon={ArrowTopRightIcon}
                          text={t('release.menu.view-all-scheduled-content')}
                        />
                        <CreateReleaseMenuItem onCreateRelease={handleOpenBundleDialog} />
                      </VStack>
                    </Box>
                  )}
                </>
              )}
              {variantsEnabled && view === 'root' && isFiltering && (
                <VariantMenuSection
                  filterQuery={filterQuery}
                  withDividerAbove
                  withDividerBelow={false}
                />
              )}
              {variantsEnabled && view === 'variant' && (
                <VariantMenuSection
                  filterQuery={filterQuery}
                  showHeading={false}
                  withDividerAbove={false}
                  withDividerBelow={false}
                />
              )}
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
