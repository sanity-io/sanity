// oxlint-disable-next-line no-restricted-imports -- variant rows lay out their own content (mark and title), which the ui-components MenuItem does not take
import {MenuItem as UIMenuItem} from '@sanity/ui/menu'
import {type CSSProperties, useCallback, useMemo, type JSX} from 'react'
import {Box, Flex, Icon, Text} from 'ui5'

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
import {MENU_ICON_STYLE, MenuMarkSlot} from './PerspectiveMenuRows'

/** The muted colour Default's mark takes, set on the mark itself over the variant colour. */
const DEFAULT_MARK_STYLE = {
  'color': 'var(--card-muted-fg-color)',
  '--sui-icon-color': 'var(--card-muted-fg-color)',
  '--card-icon-color': 'var(--card-muted-fg-color)',
} as CSSProperties

/**
 * Default's mark: the variant rhombus in grey. Default is a version like the variants, the base
 * every variant starts from and falls back to, so it shares their mark, muted.
 *
 * @internal
 */
export function DefaultVariantMark(): JSX.Element {
  return <VariantMark size="row" style={DEFAULT_MARK_STYLE} />
}

function VariantRow(props: {
  id: string | undefined
  isSelected: boolean
  mark: JSX.Element | undefined
  onSelect: (documentId: SystemVariant['_id'] | undefined) => void
  documentId: SystemVariant['_id'] | undefined
  title: string
}) {
  const {documentId, id, isSelected, mark, onSelect, title} = props
  // Laid out like the menu's other rows (`ui-components/menuItem/MenuItem`): the mark in the icon
  // column, then the title, so variants line up with versions, releases and the footer
  return (
    <UIMenuItem
      aria-checked={isSelected}
      data-testid={id ? `navbar-variant-${id}` : 'navbar-variant-default'}
      onClick={() => onSelect(documentId)}
      paddingLeft={3}
      paddingRight={3}
      paddingY={3}
      pressed={isSelected}
      role="menuitemradio"
      selected={isSelected}
    >
      <Flex alignItems="center" gap={2}>
        <MenuMarkSlot>
          <Icon icon={mark ?? <DefaultVariantMark />} size={1} style={MENU_ICON_STYLE} />
        </MenuMarkSlot>
        <Text
          as="div"
          size={1}
          style={{color: 'var(--card-fg-color)'}}
          trim
          truncate={1}
          weight="medium"
        >
          {title}
        </Text>
      </Flex>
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
  /** Shows the "Variant" heading. The variant view of the menu names it in its back row instead. */
  showHeading?: boolean
  /** Draws the rule above the section, when a group comes before it without its own rule. */
  withDividerAbove: boolean
  /** Draws the rule below the section, when groups follow it. */
  withDividerBelow: boolean
}): JSX.Element | null {
  const {filterQuery, showHeading = true, withDividerAbove, withDividerBelow} = props
  const {t} = useTranslation()
  const setVariant = useSetVariant()
  const {selectedVariantNames} = usePerspective()
  const selectedId = getDefaultVariant(selectedVariantNames)

  const rows = useVariantRows(filterQuery)

  const handleSelect = useCallback(
    (documentId: SystemVariant['_id'] | undefined) =>
      setVariant({type: DEFAULT_VARIANT_TYPE_KEY, variantId: documentId}),
    [setVariant],
  )

  // Without variant definitions there is nothing to pick: Default is the only view
  if (rows.length === 0) return null

  return (
    <Box paddingX={2} paddingY={1} data-testid="navbar-variant-section">
      {withDividerAbove && <MenuSectionDivider placement="start" />}
      {showHeading && (
        <Box paddingX={3} paddingTop={2} paddingBottom={1}>
          <Text size={1} weight="medium" as="div" trim>
            {t('navbar.variant.menu.section-variant')}
          </Text>
        </Box>
      )}
      {rows.map((row) => (
        <VariantRow
          documentId={row.documentId}
          id={row.id}
          isSelected={row.id === selectedId}
          key={row.id ?? 'default'}
          mark={row.id ? <VariantMark size="row" /> : undefined}
          onSelect={handleSelect}
          title={row.title}
        />
      ))}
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

/**
 * The rows of the Variant section: Default, then each variant definition of the default type,
 * filtered by the menu search.
 *
 * @internal
 */
export function useVariantRows(
  filterQuery: string,
): {id: string | undefined; documentId: SystemVariant['_id'] | undefined; title: string}[] {
  const {t} = useTranslation()
  const {data: variants} = useAllVariants()
  const defaultTitle = t('navbar.variant.default')
  const normalizedQuery = filterQuery.trim().toLowerCase()
  return useMemo(() => {
    if (variants.length === 0) return []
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
}
