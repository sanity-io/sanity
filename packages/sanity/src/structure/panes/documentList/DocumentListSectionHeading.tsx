import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {ChevronRightIcon} from '@sanity/icons/ChevronRight'
import {useTranslation} from 'sanity/i18n'
import {Box, Flex, Text} from 'ui5'

import {VersionInlineBadge} from '../../../core/releases/components/VersionInlineBadge'
import {VariantMark} from '../../../core/variants/components/VariantMark'
import {useAllVariants} from '../../../core/variants/store/useAllVariants'
import {getVariantTitle} from '../../../core/variants/tool/util'
import {structureLocaleNamespace} from '../../i18n'
import {variantChipMark} from '../document/documentPanel/banners/VariantBannerChips.css'
import {documentListSectionToggle} from './DocumentListSectionHeading.css'
import {type DocumentListSectionItem} from './variantSplit'

/**
 * A heading row of the variant split: "With" and the variant's chip over the documents that have a
 * version for the selected variant, "Without" and the chip over the ones that show Default. The
 * chip's diamond is filled over the first group and an outline over the second, as on the rows
 * below it: filled means a version exists, an outline that it doesn't. The second toggles its
 * section open and closed. The first sits close under the search field; the second leaves room
 * above it, after the last row of the first.
 *
 * @internal
 */
export function DocumentListSectionHeading(props: {
  item: DocumentListSectionItem
  collapsed: boolean
  onToggle: () => void
  /** The selected variant's document id, which names the variant in the chip. */
  variantDocumentId: string | undefined
}) {
  const {item, collapsed, onToggle, variantDocumentId} = props
  const {t} = useTranslation(structureLocaleNamespace)
  const {byId} = useAllVariants()
  const variant = variantDocumentId ? byId.get(variantDocumentId) : undefined
  const isWith = item.section === 'with-variant'
  const label = t(
    isWith
      ? 'panes.document-list-pane.variant-split.with'
      : 'panes.document-list-pane.variant-split.without',
  )
  const content = (
    <Flex alignItems="center" gap={2}>
      {isWith ? null : (
        <Text muted size={1}>
          {collapsed ? <ChevronRightIcon /> : <ChevronDownIcon />}
        </Text>
      )}
      <Text muted size={1} weight="medium">
        {label}
      </Text>
      {variant && (
        <Text size={1} as="span">
          <VersionInlineBadge
            $tone="suggest"
            data-testid={`document-list-section-variant-${item.section}`}
            icon={
              <VariantMark
                className={variantChipMark}
                fill={isWith ? 'filled' : 'outline'}
                size="inline"
              />
            }
          >
            {getVariantTitle(variant)}
          </VersionInlineBadge>
        </Text>
      )}
      <Text muted size={1}>
        {item.count}
      </Text>
    </Flex>
  )

  return (
    <Box
      data-testid={`document-list-section-${item.section}`}
      paddingBottom={2}
      paddingTop={isWith ? 2 : 4}
      paddingX={2}
    >
      {isWith ? (
        content
      ) : (
        <button
          aria-expanded={!collapsed}
          className={documentListSectionToggle}
          onClick={onToggle}
          type="button"
        >
          {content}
        </button>
      )}
    </Box>
  )
}
