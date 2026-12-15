import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {ChevronRightIcon} from '@sanity/icons/ChevronRight'
import {Translate, useTranslation} from 'sanity/i18n'
import {Box, Flex, Text} from 'ui5'

import {VersionInlineBadge} from '../../../core/releases/components/VersionInlineBadge'
import {VariantMark} from '../../../core/variants/components/VariantMark'
import {useAllVariants} from '../../../core/variants/store/useAllVariants'
import {getVariantTitle} from '../../../core/variants/tool/util'
import {structureLocaleNamespace} from '../../i18n'
import {variantChipMark} from '../document/documentPanel/banners/VariantBannerChips.css'
import {
  documentListGroupedByChip,
  documentListSectionChevron,
  documentListSectionToggle,
} from './DocumentListSectionHeading.css'
import {type DocumentListSectionItem} from './variantSplit'

/** The variant's chip inside the one-line note, as `<Variant>` in the string. */
function VariantChip(props: {children?: React.ReactNode}) {
  return (
    <VersionInlineBadge
      $tone="suggest"
      data-testid="document-list-note-variant"
      icon={<VariantMark className={variantChipMark} size="inline" />}
    >
      {props.children}
    </VersionInlineBadge>
  )
}

const NOTE_COMPONENTS = {Variant: VariantChip}

/**
 * A heading row of the variant split. The variant is named once, in a "Grouped by" line above the
 * first heading; the headings are then short, "With variant" and "Without variant", each led by the
 * mark its rows end with: filled means a version exists, an outline that it doesn't. Both toggle
 * their section open and closed, with the count at the end. An empty section can't toggle: its
 * heading says so in a muted note instead.
 *
 * @internal
 */
export function DocumentListSectionHeading(props: {
  item: DocumentListSectionItem
  onToggle: (section: DocumentListSectionItem['section']) => void
  /** The selected variant's document id, which names the variant in the "Grouped by" line. */
  variantDocumentId: string | undefined
  /** The list's schema type title, for the one-line note; undefined when the list mixes types. */
  typeTitle: string | undefined
}) {
  const {item, onToggle, typeTitle, variantDocumentId} = props
  const {t} = useTranslation(structureLocaleNamespace)
  const {byId} = useAllVariants()
  const variant = variantDocumentId ? byId.get(variantDocumentId) : undefined
  const variantTitle = variant ? getVariantTitle(variant) : undefined
  if (item.note) {
    // One side would be empty, so the list is not split: say so in one line, the type in the singular
    return (
      <Box data-testid={`document-list-note-${item.note}`} paddingX={2} paddingY={2}>
        <Text muted size={1}>
          <Translate
            components={NOTE_COMPONENTS}
            i18nKey={`panes.document-list-pane.variant-split.${item.note}`}
            t={t}
            values={{
              type: typeTitle ?? t('panes.document-list-pane.variant-split.type-fallback'),
              variant: variantTitle ?? '',
            }}
          />
        </Text>
      </Box>
    )
  }
  const isWith = item.section === 'with-variant'
  const isEmpty = item.count === 0
  const label = t(
    isWith
      ? 'panes.document-list-pane.variant-split.with-variant-heading'
      : 'panes.document-list-pane.variant-split.without-variant-heading',
  )
  const markFill = isWith ? 'filled' : 'outline'
  const chipTestId = 'document-list-grouped-by-variant'

  const heading = (
    <Flex alignItems="center" gap={2}>
      {/* Chevron and mark as one lead group, 4px apart, the chevron starting on the same edge as
          "Grouped by". Its column stays when the section is empty, so both labels start at one x. */}
      <Flex alignItems="center" flexShrink={0} gap={1}>
        <span
          aria-hidden
          className={documentListSectionChevron}
          style={{visibility: isEmpty ? 'hidden' : undefined}}
        >
          {item.collapsed ? <ChevronRightIcon /> : <ChevronDownIcon />}
        </span>
        <Flex alignItems="center" justifyContent="center" style={{width: 13, height: 13}}>
          <VariantMark className={variantChipMark} fill={markFill} size="inline" />
        </Flex>
      </Flex>
      <Text muted size={1} weight="medium">
        {label}
      </Text>
      <Box flexGrow={1} />
      <Text muted size={1}>
        {item.count}
      </Text>
    </Flex>
  )

  return (
    <Box data-testid={`document-list-section-${item.section}`} paddingX={2}>
      {isWith && variantTitle && (
        // The variant, named once for both sections
        <Flex alignItems="center" gap={2} paddingTop={2} paddingBottom={1} title={variantTitle}>
          <Text muted size={1}>
            {t('panes.document-list-pane.variant-split.grouped-by')}
          </Text>
          <Box className={documentListGroupedByChip} flexBasis="0%" flexGrow={1} minWidth="0">
            <Text size={1} as="span">
              <VersionInlineBadge
                $tone="suggest"
                data-testid={chipTestId}
                icon={<VariantMark className={variantChipMark} size="inline" />}
              >
                {variantTitle}
              </VersionInlineBadge>
            </Text>
          </Box>
        </Flex>
      )}
      <Box paddingBottom={2} paddingTop={isWith ? 2 : 4}>
        {isEmpty ? (
          heading
        ) : (
          <button
            aria-expanded={!item.collapsed}
            className={documentListSectionToggle}
            onClick={() => onToggle(item.section)}
            type="button"
          >
            {heading}
          </button>
        )}
      </Box>
    </Box>
  )
}
