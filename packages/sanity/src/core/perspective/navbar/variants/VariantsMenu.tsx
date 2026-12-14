import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {TextInput} from '@astryxdesign/core/TextInput'
import {VStack} from '@astryxdesign/core/VStack'
import {semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {AddIcon} from '@sanity/icons/Add'
import {ErrorOutlineIcon} from '@sanity/icons/ErrorOutline'
import {SearchIcon} from '@sanity/icons/Search'
import * as stylex from '@stylexjs/stylex'
import {Suspense, use, useCallback, useMemo, useState, type JSX} from 'react'
import {VariantsModePromiseContext} from 'sanity/_singletons'
import {useIntentLink} from 'sanity/router'

import {Menu} from '../../../../ui-components/menu/Menu'
import {MenuButton} from '../../../../ui-components/menuButton/MenuButton'
import {menuOverflowScroller} from '../../../../ui-components/menuButton/menuOverflow'
import {useFocusSearchOnOpen} from '../../../../ui-components/menuButton/useFocusSearchOnOpen'
import {useMenuOverflow} from '../../../../ui-components/menuButton/useMenuOverflow'
import {MenuItem} from '../../../../ui-components/menuItem/MenuItem'
import {Tooltip} from '../../../../ui-components/tooltip/Tooltip'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {VariantDetailLinkClicked} from '../../../variants/__telemetry__/variants.telemetry'
import {getConditionMismatchMessage} from '../../../variants/components/ConditionMismatchIndicator'
import {CreateVariantDialog} from '../../../variants/components/dialog/CreateVariantDialog'
import {VariantMark} from '../../../variants/components/VariantMark'
import {useVariantsUpsell} from '../../../variants/contexts/upsell/useVariantsUpsell'
import {useVariantConditionMismatches} from '../../../variants/hooks/useVariantConditions'
import {VARIANTS_INTENT} from '../../../variants/plugin'
import {useAllVariants} from '../../../variants/store/useAllVariants'
import {
  filterVariantsForSearch,
  getVariantId,
  getVariantTitle,
  isDefaultVariant,
} from '../../../variants/tool/util'
import {isVariantId, type SystemVariant} from '../../../variants/types'
import {DEFAULT_VARIANT_TYPE_KEY, getVariantType} from '../../../variants/util/variantType'
import {usePerspective} from '../../usePerspective'
import {useSetVariant} from '../../useSetVariant'
import {FilterNoMatches} from '../FilterNoMatches'
import {MenuSectionDivider} from '../MenuSectionDivider'
import {
  PerspectiveDetailLink,
  renderWithDetailLinkSpace,
  usePerspectiveDetailLink,
  usePerspectiveDetailLinkTrigger,
} from '../PerspectiveDetailLink'
import {useStableMenuWidth} from '../useStableMenuWidth'
import {AudienceMenuItemContent} from './AudienceMenuItemContent'

const styles = stylex.create({
  // Caps the menu to the popover height and scrolls the list section. `--perspective-menu-viewport-
  // inset` is the space kept on each side: both widths subtract it twice so the menu fits a phone.
  menu: {
    '--perspective-menu-viewport-inset': '12px',
    'display': 'flex',
    'flex': 1,
    'flexDirection': 'column',
    'maxHeight': '100%',
    'maxWidth': 'min(360px, calc(100vw - (var(--perspective-menu-viewport-inset) * 2)))',
    'minHeight': 0,
    'minWidth': 'min(280px, calc(100vw - (var(--perspective-menu-viewport-inset) * 2)))',
    'overflow': 'hidden',
  },
  // 4px below the field plus the list's 4px top padding: an 8px gap to the first row
  filter: {
    flexShrink: 0,
    paddingBlockEnd: 4,
    paddingBlockStart: 8,
    paddingInline: 8,
  },
  scroller: {
    flexGrow: 1,
    flexShrink: 1,
    minHeight: 0,
    overflowY: 'auto',
  },
  // Menu items are flex children with min-height: 0, so they collapse when they sit directly in
  // the scroller. Keep them in a column that sizes to its content.
  list: {
    flexShrink: 0,
    paddingBlockStart: 4,
    paddingInline: 8,
  },
  listWithFooter: {
    paddingBlockEnd: 4,
  },
  // With the footer hidden by a filter, the last row is 8px from the menu's bottom
  listFiltering: {
    paddingBlockEnd: 8,
  },
  // 8px below the last row: the menu's bottom inset
  footer: {
    flexShrink: 0,
    paddingBlockEnd: 8,
    paddingBlockStart: 4,
    paddingInline: 8,
  },
  // Positions a variant's detail link over its menu item
  row: {
    position: 'relative',
  },
  mismatchIcon: {
    color: semantic['--sanity-color-badge-critical-icon'],
    margin: '-0.375rem',
  },
})

function VariantMenuItem(props: {
  isSelected: boolean
  onNavigate: () => void
  onSelect: (variant: SystemVariant) => void
  variant: SystemVariant
}) {
  const {isSelected, onNavigate, onSelect, variant} = props
  const {t} = useTranslation()
  const mismatches = useVariantConditionMismatches(variant.conditions, getVariantType(variant))
  const mismatchMessage =
    mismatches.length > 0 ? getConditionMismatchMessage(t, mismatches) : undefined
  const {menuItemProps: detailLinkMenuItemProps, linkProps: detailLinkProps} =
    usePerspectiveDetailLink({selected: isSelected})
  const variantId = getVariantId(variant._id)
  const title = getVariantTitle(variant)

  const menuItem = (
    <MenuItem
      {...detailLinkMenuItemProps}
      aria-checked={isSelected}
      data-testid={`variant-${variantId}`}
      onClick={() => onSelect(variant)}
      padding={1}
      pressed={isSelected}
      renderMenuItem={() =>
        renderWithDetailLinkSpace(
          <AudienceMenuItemContent
            mark={<VariantMark size="row" style={{marginInline: '-0.375rem'}} />}
            title={title}
            trailing={
              mismatches.length > 0 ? (
                <Icon
                  data-testid="variant-condition-mismatch"
                  icon={ErrorOutlineIcon}
                  size="md"
                  xstyle={styles.mismatchIcon}
                />
              ) : undefined
            }
          />,
        )
      }
      role="menuitemradio"
      selected={isSelected}
    />
  )

  return (
    <div data-detail-link-row="" {...stylex.props(styles.row, stylex.defaultMarker())}>
      {mismatchMessage ? (
        <Tooltip
          content={
            <Text as="div" color="secondary" hasCapsize type="supporting">
              {mismatchMessage}
            </Text>
          }
          portal
        >
          {/* The tooltip needs an element of its own around the menu item */}
          <div>{menuItem}</div>
        </Tooltip>
      ) : (
        menuItem
      )}
      <PerspectiveDetailLink
        {...detailLinkProps}
        aria-label={t('navbar.variant.menu.view-variant-aria-label', {title})}
        data-testid={`variant-detail-link-${variantId}`}
        intent={VARIANTS_INTENT}
        onNavigate={onNavigate}
        padding={1}
        paddingRight={2}
        params={{id: variantId}}
        tooltip={t('navbar.variant.menu.view-variant')}
      />
    </div>
  )
}

/**
 * Opens the create variant dialog, or the upsell dialog when the plan lacks content variants.
 * Hidden when the feature check failed, so nothing creates a variant the plan may not include.
 */
function NewVariantMenuItem({onCreate}: {onCreate: () => void}) {
  const {t} = useTranslation()
  const {handleOpenDialog} = useVariantsUpsell()
  const modePromise = use(VariantsModePromiseContext)
  // The navbar renders outside the variants plugin; without its provider there is no check to read
  const mode = modePromise ? use(modePromise) : 'default'

  if (mode === null) return null

  return (
    <MenuItem
      data-testid="new-audience"
      onClick={mode === 'upsell' ? () => handleOpenDialog('navbar') : onCreate}
      icon={AddIcon}
      text={t('navbar.variant.menu.new-audience')}
    />
  )
}

/**
 * @internal
 */
export function VariantsMenu({
  allowCreate = true,
  trigger,
  typeKey = DEFAULT_VARIANT_TYPE_KEY,
}: {
  /** Shows the "New audience" item, which opens the create variant dialog. */
  allowCreate?: boolean
  trigger: JSX.Element
  typeKey?: string
}): React.JSX.Element {
  const {t} = useTranslation()
  const setVariant = useSetVariant()
  const {data: variants} = useAllVariants()
  const [filterQuery, setFilterQuery] = useState('')
  const {menuRef, menuStyle, lockMenuWidth, resetMenuWidth} = useStableMenuWidth()
  const {scrollerRef, onOpen: scrollListToSelection} = useMenuOverflow()
  // The same focus-on-open as every searchable perspective menu (the document header's too)
  const focusSearchField = useFocusSearchOnOpen()
  const handleOpen = useCallback(() => {
    lockMenuWidth()
    scrollListToSelection()
  }, [lockMenuWidth, scrollListToSelection])
  const {selectedVariants} = usePerspective()
  const typeVariants = useMemo(
    () => variants.filter((variant) => getVariantType(variant) === typeKey),
    [typeKey, variants],
  )
  const [creatingVariant, setCreatingVariant] = useState(false)
  const selectedVariant = useMemo(
    () =>
      typeVariants.find((variant) =>
        selectedVariants.some((selected) => selected?._id === variant._id),
      ),
    [selectedVariants, typeVariants],
  )

  const defaultVariantTitle = t('document-group.base-variant')
  const filteredVariants = useMemo(
    () => filterVariantsForSearch(typeVariants, filterQuery, defaultVariantTitle),
    [defaultVariantTitle, filterQuery, typeVariants],
  )

  const handleSelectDefault = useCallback(() => {
    setVariant({type: typeKey, variantId: undefined})
    setFilterQuery('')
  }, [setVariant, typeKey])

  const handleSelectVariant = useCallback(
    (variant: SystemVariant) => {
      setVariant({type: typeKey, variantId: variant._id})
      setFilterQuery('')
    },
    [setVariant, typeKey],
  )

  const handleMenuClose = useCallback(() => {
    resetMenuWidth()
    setFilterQuery('')
  }, [resetMenuWidth])

  const {triggerRef, handleNavigate: handleNavigateToVariant} = usePerspectiveDetailLinkTrigger(
    VariantDetailLinkClicked,
    {location: 'navbar_menu'},
  )

  const isDefaultSelected = !selectedVariant
  const isFiltering = filterQuery.trim().length > 0

  const {href: viewAllHref, onClick: handleViewAll} = useIntentLink({
    intent: VARIANTS_INTENT,
  })

  const handleNewAudience = useCallback(() => {
    setCreatingVariant(true)
  }, [])

  const handleCancelCreate = useCallback(() => {
    setCreatingVariant(false)
  }, [])

  const handleCreated = useCallback(
    (createdVariantId: string, createdType: string) => {
      setCreatingVariant(false)

      if (isVariantId(createdVariantId)) {
        setVariant({type: createdType, variantId: createdVariantId})
      }
    },
    [setVariant],
  )

  return (
    <>
      <MenuButton
        button={trigger}
        id={`variants-nav-menu-${typeKey}`}
        onClose={handleMenuClose}
        onOpen={handleOpen}
        ref={triggerRef}
        menu={
          <Menu
            className={stylex.props(styles.menu).className}
            data-testid={
              typeKey === DEFAULT_VARIANT_TYPE_KEY
                ? 'variants-nav-menu'
                : `variants-nav-menu-${typeKey}`
            }
            padding={0}
            ref={menuRef}
            style={menuStyle}
          >
            {/* 4px below the field plus the list's 4px top padding: an 8px gap to the first row */}
            <div {...stylex.props(styles.filter)}>
              <TextInput
                isLabelHidden
                label={t('navbar.variant.filter-placeholder')}
                onChange={setFilterQuery}
                placeholder={t('navbar.variant.filter-placeholder')}
                ref={focusSearchField}
                size="sm"
                startIcon={SearchIcon}
                value={filterQuery}
              />
            </div>
            {filteredVariants.length === 0 ? (
              <FilterNoMatches filter={filterQuery.trim()} variantsEnabled />
            ) : (
              <VStack ref={scrollerRef} xstyle={[menuOverflowScroller, styles.scroller]}>
                <VStack
                  gap={1}
                  xstyle={[styles.list, isFiltering ? styles.listFiltering : styles.listWithFooter]}
                >
                  {filteredVariants.map((variant) =>
                    isDefaultVariant(variant) ? (
                      <MenuItem
                        aria-checked={isDefaultSelected}
                        data-testid="variant-default"
                        key={variant._id}
                        onClick={handleSelectDefault}
                        padding={1}
                        pressed={isDefaultSelected}
                        renderMenuItem={() => (
                          <AudienceMenuItemContent
                            // The same diamond as every other variant row and the navbar chip
                            mark={<VariantMark size="row" style={{marginInline: '-0.375rem'}} />}
                            title={variant.title}
                          />
                        )}
                        role="menuitemradio"
                        selected={isDefaultSelected}
                      />
                    ) : (
                      <VariantMenuItem
                        key={variant._id}
                        isSelected={selectedVariant?._id === variant._id}
                        onNavigate={handleNavigateToVariant}
                        onSelect={handleSelectVariant}
                        variant={variant}
                      />
                    ),
                  )}
                </VStack>
              </VStack>
            )}
            {!isFiltering && (
              <div {...stylex.props(styles.footer)}>
                <MenuSectionDivider placement="start" />
                <VStack gap={1}>
                  <MenuItem
                    as="a"
                    data-testid="view-all"
                    href={viewAllHref}
                    icon={<VariantMark size="row" />}
                    onClick={handleViewAll}
                    text={t('navbar.variant.menu.view-all')}
                  />
                  {allowCreate && (
                    <Suspense fallback={null}>
                      <NewVariantMenuItem onCreate={handleNewAudience} />
                    </Suspense>
                  )}
                </VStack>
              </div>
            )}
          </Menu>
        }
        popover={{
          __unstable_margins: [0, 0, 32, 0],
          constrainSize: true,
          fallbackPlacements: ['bottom-end'],
          overflow: 'hidden',
          placement: 'bottom-end',
          portal: true,
          tone: 'default',
          zOffset: 3000,
        }}
      />
      {creatingVariant ? (
        <CreateVariantDialog
          location="navbar_menu"
          onCancel={handleCancelCreate}
          onSubmit={handleCreated}
          type={typeKey}
        />
      ) : null}
    </>
  )
}
