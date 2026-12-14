import {TextInput} from '@astryxdesign/core/TextInput'
import {VStack} from '@astryxdesign/core/VStack'
import {semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {SearchIcon} from '@sanity/icons/Search'
import * as stylex from '@stylexjs/stylex'
import {lazy, Suspense, useCallback, useState} from 'react'

import {Button} from '../../../../ui-components/button/Button'
import {Menu} from '../../../../ui-components/menu/Menu'
import {MenuButton} from '../../../../ui-components/menuButton/MenuButton'
import {menuOverflowScroller} from '../../../../ui-components/menuButton/menuOverflow'
import {useFocusSearchOnOpen} from '../../../../ui-components/menuButton/useFocusSearchOnOpen'
import {useMenuOverflow} from '../../../../ui-components/menuButton/useMenuOverflow'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {ReleaseDetailLinkClicked} from '../../../releases/__telemetry__/releases.telemetry'
import {ReleaseAvatarIcon} from '../../../releases/components/ReleaseAvatar'
import {useReleasesUpsell} from '../../../releases/contexts/upsell/useReleasesUpsell'
import {isReleaseDocument} from '../../../releases/store/types'
import {oversizedButtonStyles} from '../../oversizedButtonStyles'
import {type ReleasesNavMenuItemPropsGetter} from '../../types'
import {useGetDefaultPerspective} from '../../useGetDefaultPerspective'
import {useSetPerspective} from '../../useSetPerspective'
import {GlobalPerspectiveButton} from '../GlobalPerspectiveButton'
import {MenuSectionDivider} from '../MenuSectionDivider'
import {usePerspectiveDetailLinkTrigger} from '../PerspectiveDetailLink'
import {useStableMenuWidth} from '../useStableMenuWidth'
import {ReleasesList} from './ReleasesList'
import {useReleasesLabel} from './useReleasesLabel'
import {useScrollIndicatorVisibility} from './useScrollIndicatorVisibility'

/**
 * Keeps the filter pinned and scrolls the release list once the menu is full.
 *
 * `--perspective-menu-viewport-inset` is the space kept on each side. Both widths subtract it
 * twice so the menu fits a phone.
 */
const styles = stylex.create({
  menu: {
    '--perspective-menu-viewport-inset': '12px',
    'display': 'flex',
    'flexDirection': 'column',
    'maxWidth': 'min(360px, calc(100vw - (var(--perspective-menu-viewport-inset) * 2)))',
    'minWidth': 'min(280px, calc(100vw - (var(--perspective-menu-viewport-inset) * 2)))',
    'overflow': 'hidden',
  },
  // The variants beta's menu layout: the layer line runs through the centre of the 21px leading
  // column of each row, and section labels start where release titles start.
  variantsLayout: {
    '--releases-indicator-left': '16px',
    '--releases-label-indent': '33px',
  },
  filter: {
    flexShrink: 0,
  },
  filterClassic: {
    borderBottomColor: semantic['--sanity-color-surface-default-border'],
    borderBottomStyle: 'solid',
    borderBottomWidth: 1,
    padding: 8,
  },
  filterVariants: {
    paddingBlockEnd: 4,
    paddingBlockStart: 8,
    paddingInline: 8,
  },
  scroller: {
    overflowY: 'auto',
  },
  trigger: {
    borderRadius: '9999px',
  },
})

// Opened from the menu, so the dialog (form, date handling) is fetched on first use rather
// than with the navbar. Opening the menu starts the fetch, so the chunk is normally there by
// the time the item is clicked and the dialog opens without a wait.
const importCreateReleaseDialog = () =>
  import('../../../releases/components/dialog/CreateReleaseDialog.lazy')

const CreateReleaseDialog = lazy(importCreateReleaseDialog)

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
      fullText={fullTitle}
      fullWidth={fullWidth}
      handleClearPerspective={canClearPerspective ? handleClearPerspective : undefined}
      icon={<ReleaseAvatarIcon release={selectedPerspective} size="small" />}
      text={displayTitle}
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
  // The list pins Published and Drafts to its top and the actions to its bottom. Its scroll padding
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
            <Button
              aria-label={t('release.navbar.open-releases')}
              className={stylex.props(oversizedButtonStyles.root, styles.trigger).className}
              data-testid="global-perspective-menu-button"
              icon={ChevronDownIcon}
              mode="bleed"
              tooltipProps={null}
            />
          )
        }
        id="releases-menu"
        onClose={handleMenuClose}
        onOpen={handleOpen}
        ref={triggerRef}
        menu={
          <Menu
            className={
              stylex.props(styles.menu, variantsEnabled && styles.variantsLayout).className
            }
            data-testid="release-menu"
            ref={menuRef}
            padding={0}
            style={menuStyle}
          >
            {/* With variants: 4px below the field, the rule, then the first section's 4px top
            padding, an 8px gap to the first row */}
            <div
              {...stylex.props(
                styles.filter,
                variantsEnabled ? styles.filterVariants : styles.filterClassic,
              )}
            >
              <TextInput
                data-testid="global-perspective-filter"
                isLabelHidden
                label={filterPlaceholder}
                onChange={setFilterQuery}
                placeholder={filterPlaceholder}
                ref={focusSearchField}
                size="sm"
                startIcon={SearchIcon}
                value={filterQuery}
              />
              {variantsEnabled && <MenuSectionDivider placement="end" />}
            </div>
            <VStack
              ref={variantsEnabled ? menuScrollerRef : undefined}
              xstyle={[styles.scroller, variantsEnabled && menuOverflowScroller]}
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
            </VStack>
          </Menu>
        }
        popover={{
          __unstable_margins: [0, 0, 32, 0],
          constrainSize: true,
          fallbackPlacements: ['bottom-end'],
          placement: 'bottom-end',
          portal: true,
          overflow: 'hidden',
          tone: 'default',
          zOffset: 3000,
        }}
      />
      {createBundleDialogOpen && (
        <Suspense fallback={null}>
          <CreateReleaseDialog onCancel={handleClose} onSubmit={handleClose} origin="structure" />
        </Suspense>
      )}
    </>
  )
}
