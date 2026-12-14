// oxlint-disable-next-line no-restricted-imports -- variant rows lay out their own content (mark and title), which the ui-components MenuItem does not take
import {MenuItem as UIMenuItem} from '@sanity/ui/menu'
import {useCallback, useMemo, useState, type JSX} from 'react'
import {Box, Flex, Text} from 'ui5'

import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {VariantMark} from '../../../variants/components/VariantMark'
import {useAllVariants} from '../../../variants/store/useAllVariants'
import {getVariantId, getVariantTitle} from '../../../variants/tool/util'
import {type SystemVariant} from '../../../variants/types'
import {DEFAULT_VARIANT_TYPE_KEY, getVariantType} from '../../../variants/util/variantType'
import {getDefaultVariant} from '../../getDefaultVariant'
import {usePerspective} from '../../usePerspective'
import {useSetVariant} from '../../useSetVariant'
import {MenuSectionDivider} from '../MenuSectionDivider'
import {AudienceMenuItemContent} from '../variants/VariantsMenu'

/** Rows shown before "Show all": Default plus a handful, so the releases below stay in view. */
const COLLAPSED_ROW_COUNT = 6

function VariantRow(props: {
  id: string | undefined
  isSelected: boolean
  mark: JSX.Element | undefined
  onSelect: (documentId: SystemVariant['_id'] | undefined) => void
  documentId: SystemVariant['_id'] | undefined
  title: string
}) {
  const {documentId, id, isSelected, mark, onSelect, title} = props
  return (
    <UIMenuItem
      aria-checked={isSelected}
      data-testid={id ? `navbar-variant-${id}` : 'navbar-variant-default'}
      onClick={() => onSelect(documentId)}
      padding={1}
      pressed={isSelected}
      role="menuitemradio"
      selected={isSelected}
    >
      <AudienceMenuItemContent mark={mark} title={title} />
    </UIMenuItem>
  )
}

/**
 * The Variant section of the navbar perspective menu: Default, then each variant definition. The
 * pick applies to the whole studio (the sticky `variant` param), so the document lists can group
 * by it. A document can still show another variant in its own pane, from its header.
 *
 * One section for the one variant type of the open beta; more types would each get a section.
 *
 * @internal
 */
export function VariantMenuSection(props: {
  filterQuery: string
  /** Draws the rule above the section, when a group comes before it without its own rule. */
  withDividerAbove: boolean
  /** Draws the rule below the section, when groups follow it. */
  withDividerBelow: boolean
}): JSX.Element | null {
  const {filterQuery, withDividerAbove, withDividerBelow} = props
  const {t} = useTranslation()
  const setVariant = useSetVariant()
  const {data: variants} = useAllVariants()
  const {selectedVariantNames} = usePerspective()
  const selectedId = getDefaultVariant(selectedVariantNames)
  const defaultTitle = t('navbar.variant.default')

  const normalizedQuery = filterQuery.trim().toLowerCase()
  const rows = useMemo(() => {
    const all = [
      {id: undefined, documentId: undefined, title: defaultTitle},
      ...variants
        .filter((variant) => getVariantType(variant) === DEFAULT_VARIANT_TYPE_KEY)
        .map((variant) => ({
          id: getVariantId(variant._id),
          documentId: variant._id,
          title: getVariantTitle(variant),
        })),
    ]
    return normalizedQuery
      ? all.filter((row) => row.title.toLowerCase().includes(normalizedQuery))
      : all
  }, [defaultTitle, normalizedQuery, variants])

  const handleSelect = useCallback(
    (documentId: SystemVariant['_id'] | undefined) =>
      setVariant({type: DEFAULT_VARIANT_TYPE_KEY, variantId: documentId}),
    [setVariant],
  )

  const [expanded, setExpanded] = useState(false)
  // Searching shows every match; otherwise the first rows, plus the picked one when it is further
  // down, so the menu always shows what the studio shows
  const isFiltering = normalizedQuery.length > 0
  const collapsed = !isFiltering && !expanded && rows.length > COLLAPSED_ROW_COUNT
  const visibleRows = collapsed
    ? [
        ...rows.slice(0, COLLAPSED_ROW_COUNT),
        ...rows.slice(COLLAPSED_ROW_COUNT).filter((row) => row.id === selectedId),
      ]
    : rows
  const hiddenCount = rows.length - visibleRows.length

  // Without variant definitions there is nothing to pick: Default is the only view
  if (variants.length === 0 || rows.length === 0) return null

  return (
    <Box paddingX={2} paddingY={1} data-testid="navbar-variant-section">
      {withDividerAbove && <MenuSectionDivider placement="start" />}
      <Box paddingX={2} paddingTop={2} paddingBottom={1}>
        <Flex alignItems="center" gap={2}>
          <Text size={1} weight="medium" as="div" trim>
            {t('navbar.variant.menu.section-variant')}
          </Text>
        </Flex>
      </Box>
      {visibleRows.map((row) => (
        <VariantRow
          documentId={row.documentId}
          id={row.id}
          isSelected={row.id === selectedId}
          key={row.id ?? 'default'}
          mark={row.id ? <VariantMark size="row" style={{marginInline: '-0.375rem'}} /> : undefined}
          onSelect={handleSelect}
          title={row.title}
        />
      ))}
      {collapsed && hiddenCount > 0 && (
        <UIMenuItem
          data-testid="navbar-variant-show-all"
          onClick={(event) => {
            // Keep the menu open: this only reveals more rows
            event.preventDefault()
            event.stopPropagation()
            setExpanded(true)
          }}
          padding={1}
        >
          <Box paddingX={3} paddingY={2}>
            <Text muted size={1} as="div" trim style={{color: 'var(--card-muted-fg-color)'}}>
              {t('navbar.variant.menu.show-all-variants', {count: hiddenCount})}
            </Text>
          </Box>
        </UIMenuItem>
      )}
      {withDividerBelow && <MenuSectionDivider placement="end" />}
    </Box>
  )
}

/**
 * The title of the variant the whole studio shows, or undefined for Default. Names the variant in
 * the navbar chip beside the version or release.
 *
 * @internal
 */
export function useSelectedVariantTitle(): string | undefined {
  const {data: variants} = useAllVariants()
  const {selectedVariantNames} = usePerspective()
  const selectedId = getDefaultVariant(selectedVariantNames)
  if (!selectedId) return undefined
  const variant = variants.find((item) => getVariantId(item._id) === selectedId)
  return variant ? getVariantTitle(variant) : undefined
}
