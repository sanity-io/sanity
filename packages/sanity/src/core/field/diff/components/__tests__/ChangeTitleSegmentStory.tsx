import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {StudioCard} from '../../../../astryx'
import {LocaleProvider} from '../../../../i18n/components/LocaleProvider'
import {type Annotation} from '../../../types'
import {ChangeBreadcrumb} from '../ChangeBreadcrumb'
import {ChangeTitleSegment} from '../ChangeTitleSegment'

// A fixed past timestamp so the annotation color is deterministic and no
// relative-time text can drift.
const ANNOTATION: Annotation = {author: 'doug', timestamp: '2020-06-15T12:00:00.000Z'}

/**
 * Chromatic sentinel for array index segments in review-changes breadcrumbs:
 * ui5 Box padding on `#n`, added, removed, and moved items, plus the bare
 * ChangeTitleSegment variants (string title, annotated added / removed /
 * moved DiffCards). DiffCard tooltips stay closed. Shared with Storybook via
 * a thin CSF wrapper.
 */
export function ChangeTitleSegmentStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      {/* A tooltip mounts its text while it is closed, and the text reads the locale */}
      <LocaleProvider>
        <StudioCard padding={4} style={{maxWidth: 480}}>
          <VStack gap={8}>
            <VStack gap={2}>
              <Text as="div" color="secondary" hasCapsize type="label">
                unchanged index
              </Text>
              <ChangeBreadcrumb
                titlePath={['Authors', {hasMoved: false, fromIndex: 1, toIndex: 1}, 'Name']}
              />
            </VStack>
            <VStack gap={2}>
              <Text as="div" color="secondary" hasCapsize type="label">
                item added
              </Text>
              <ChangeBreadcrumb titlePath={['Authors', {hasMoved: false, toIndex: 0}]} />
            </VStack>
            <VStack gap={2}>
              <Text as="div" color="secondary" hasCapsize type="label">
                item removed
              </Text>
              <ChangeBreadcrumb titlePath={['Authors', {hasMoved: false, fromIndex: 3}]} />
            </VStack>
            <VStack gap={2}>
              <Text as="div" color="secondary" hasCapsize type="label">
                item moved
              </Text>
              <ChangeBreadcrumb
                titlePath={['Authors', {hasMoved: true, fromIndex: 4, toIndex: 1}]}
              />
            </VStack>
            <VStack gap={2}>
              <Text as="div" color="secondary" hasCapsize type="label">
                bare segments (string, annotated added / removed / moved)
              </Text>
              <HStack gap={3}>
                <ChangeTitleSegment segment="Authors" />
                <ChangeTitleSegment
                  segment={{hasMoved: false, toIndex: 0, annotation: ANNOTATION}}
                />
                <ChangeTitleSegment
                  segment={{hasMoved: false, fromIndex: 3, annotation: ANNOTATION}}
                />
                <ChangeTitleSegment
                  segment={{hasMoved: true, fromIndex: 1, toIndex: 4, annotation: ANNOTATION}}
                />
              </HStack>
            </VStack>
          </VStack>
        </StudioCard>
      </LocaleProvider>
    </TestWrapper>
  )
}
