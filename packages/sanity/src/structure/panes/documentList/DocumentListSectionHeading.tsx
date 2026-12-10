import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {ChevronRightIcon} from '@sanity/icons/ChevronRight'
import {useTranslation} from 'sanity/i18n'
import {Box, Flex, Text} from 'ui5'

import {structureLocaleNamespace} from '../../i18n'
import {documentListSectionToggle} from './DocumentListSectionHeading.css'
import {type DocumentListSectionItem} from './variantSplit'

/**
 * A heading row of the variant split: "With this variant" over the documents that have a version
 * for the selected variant, "Without this variant" over the ones that show Default. The second
 * toggles its section open and closed. The first sits close under the search field; the second
 * leaves room above it, after the last row of the first.
 *
 * @internal
 */
export function DocumentListSectionHeading(props: {
  item: DocumentListSectionItem
  collapsed: boolean
  onToggle: () => void
}) {
  const {item, collapsed, onToggle} = props
  const {t} = useTranslation(structureLocaleNamespace)
  const isWith = item.section === 'with-variant'
  const label = t(
    isWith
      ? 'panes.document-list-pane.variant-split.with-variant'
      : 'panes.document-list-pane.variant-split.without-variant',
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
