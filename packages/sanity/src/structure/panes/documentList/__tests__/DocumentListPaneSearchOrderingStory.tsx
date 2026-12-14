import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import noop from 'lodash-es/noop.js'

import {TestWrapper} from '../../../../../test/browser/TestWrapper'
import {StudioCard} from '../../../../core/astryx'
import {
  DocumentListPaneSearchOrdering,
  RELEVANCE_ORDERING_ID,
} from '../DocumentListPaneSearchOrdering'
import {ORDERINGS} from './DocumentListPaneSearchOrdering.fixture'

/**
 * Chromatic sentinel for ui5 Box padding on the document-list search
 * ordering control. The menu stays closed (MenuButton animates). Grid
 * harness for the co-located Storybook CSF file.
 */
export function DocumentListPaneSearchOrderingStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <StudioCard padding={4} style={{maxWidth: 360}}>
        <VStack gap={8}>
          <VStack gap={2}>
            <Text as="div" color="secondary" hasCapsize type="label">
              no configured orderings
            </Text>
            <DocumentListPaneSearchOrdering
              onChange={noop}
              orderings={[]}
              value={RELEVANCE_ORDERING_ID}
            />
          </VStack>
          <VStack gap={2}>
            <Text as="div" color="secondary" hasCapsize type="label">
              relevance selected
            </Text>
            <DocumentListPaneSearchOrdering
              onChange={noop}
              orderings={ORDERINGS}
              value={RELEVANCE_ORDERING_ID}
            />
          </VStack>
          <VStack gap={2}>
            <Text as="div" color="secondary" hasCapsize type="label">
              configured ordering selected
            </Text>
            <DocumentListPaneSearchOrdering
              onChange={noop}
              orderings={ORDERINGS}
              value="updated-desc"
            />
          </VStack>
        </VStack>
      </StudioCard>
    </TestWrapper>
  )
}
