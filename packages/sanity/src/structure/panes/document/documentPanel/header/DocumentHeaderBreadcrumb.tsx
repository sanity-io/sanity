import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {ArrowRightIcon} from '@sanity/icons/ArrowRight'
import * as stylex from '@stylexjs/stylex'
import {Fragment} from 'react'

import {LOADING_PANE} from '../../../../constants'
import {type Panes} from '../../../../structureResolvers/useResolvedPanes'
import {DocumentHeaderBreadcrumbItem} from './DocumentHeaderBreadcrumbItem'

const styles = stylex.create({
  separator: {
    display: 'flex',
    padding: primitives['--sanity-space-1'],
  },
})

export function DocumentHeaderBreadcrumb({
  paneDataItems,
  currentPaneIndex,
}: {
  paneDataItems: Panes['paneDataItems']
  currentPaneIndex: number
}): React.JSX.Element {
  return (
    <HStack align="center" data-testid="document-header-breadcrumb">
      {paneDataItems.map((paneData, idx) => {
        if (idx > currentPaneIndex) return null
        const isDocumentPane = paneData.pane !== LOADING_PANE && paneData.pane.type === 'document'
        return (
          <Fragment key={`breadcrumb-item-${paneData.key}-${idx}`}>
            <DocumentHeaderBreadcrumbItem paneData={paneData} index={idx} />

            {idx < currentPaneIndex &&
              (isDocumentPane ? (
                <div {...stylex.props(styles.separator)}>
                  <ArrowRightIcon />
                </div>
              ) : (
                <Text as="div" color="inherit" hasCapsize>
                  /
                </Text>
              ))}
          </Fragment>
        )
      })}
    </HStack>
  )
}
