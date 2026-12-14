import {ArrowRightIcon} from '@sanity/icons/ArrowRight'
import {Fragment} from 'react'
import {Text, Flex, Box} from 'ui5'

import {LOADING_PANE} from '../../../../constants'
import {type Panes} from '../../../../structureResolvers/useResolvedPanes'
import {DocumentHeaderBreadcrumbItem} from './DocumentHeaderBreadcrumbItem'

export function DocumentHeaderBreadcrumb({
  paneDataItems,
  currentPaneIndex,
}: {
  paneDataItems: Panes['paneDataItems']
  currentPaneIndex: number
}): React.JSX.Element {
  return (
    <Flex
      flexDirection="row"
      alignItems="center"
      data-testid="document-header-breadcrumb"
      // Stable CSS hook for hiding the document breadcrumb. Public contract: do not rename or remove.
      data-sanity-document-breadcrumb=""
    >
      {paneDataItems.map((paneData, idx) => {
        if (idx > currentPaneIndex) return null
        const isDocumentPane = paneData.pane !== LOADING_PANE && paneData.pane.type === 'document'
        return (
          <Fragment key={`breadcrumb-item-${paneData.key}-${idx}`}>
            <DocumentHeaderBreadcrumbItem paneData={paneData} index={idx} />

            {idx < currentPaneIndex &&
              (isDocumentPane ? (
                <Box padding={1}>
                  <ArrowRightIcon />
                </Box>
              ) : (
                <Text as="div" trim={true}>
                  /
                </Text>
              ))}
          </Fragment>
        )
      })}
    </Flex>
  )
}
