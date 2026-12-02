import {Card} from '@sanity/ui'
import noop from 'lodash-es/noop.js'
import {Text, VStack} from 'ui5'

import {TestWrapper} from '../../../../../test/browser/TestWrapper'
import {DocumentListPaneContent} from '../DocumentListPaneContent'
import {type DocumentListPaneItem} from '../types'

const FRAME_STYLE = {height: 280}

const EMPTY_ITEMS: DocumentListPaneItem[] = []

const SHARED = {
  error: null,
  hasSearchQuery: false,
  isConnected: true,
  isLazyLoading: false,
  isLoading: false,
  items: EMPTY_ITEMS,
  onEndReached: noop,
  paneTitle: 'Authors',
  searchInputElement: null,
  showIcons: true,
  canRetry: false,
  filterIsSimpleTypeConstraint: false,
}

const PANELS = [
  {
    label: 'error with retry',
    props: {
      ...SHARED,
      error: {message: 'list query failed'},
      canRetry: true,
      autoRetry: false,
      retryCount: 2,
      onRetry: noop,
    },
  },
  {
    label: 'no documents of this type',
    props: {
      ...SHARED,
      filterIsSimpleTypeConstraint: true,
    },
  },
  {
    label: 'no matching documents',
    props: {
      ...SHARED,
      filterIsSimpleTypeConstraint: false,
    },
  },
  {
    label: 'no search results',
    props: {
      ...SHARED,
      hasSearchQuery: true,
    },
  },
]

/**
 * Chromatic sentinel for the document-list pane empty and error chrome
 * after the ui5 Heading / Text / Flex / Box migration. Pins the error
 * heading plus retry actions, and the three empty copy paths (type,
 * matching, search). The 30-row loading skeleton is omitted because
 * placeholder previews churn. Grid harness for the co-located Storybook
 * CSF file.
 */
export function DocumentListPaneContentStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <Card padding={4}>
        <VStack gap={4}>
          {PANELS.map(({label, props}) => (
            <VStack key={label} gap={2}>
              <Text muted size={1} weight="medium" as="div" trim={true}>
                {label}
              </Text>
              <Card border radius={2} overflow="hidden">
                <div style={FRAME_STYLE}>
                  <DocumentListPaneContent {...props} />
                </div>
              </Card>
            </VStack>
          ))}
        </VStack>
      </Card>
    </TestWrapper>
  )
}
