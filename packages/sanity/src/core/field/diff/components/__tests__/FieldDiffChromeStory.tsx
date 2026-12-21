import {DocumentIcon} from '@sanity/icons/Document'
import {Card} from '@sanity/ui'
import {Box, Text, VStack} from 'ui5'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {MissingSinceDocumentError} from '../../../../store/events/getDocumentChanges'
import {ChangeBreadcrumb} from '../ChangeBreadcrumb'
import {ChangesError} from '../ChangesError'
import {DiffCard} from '../DiffCard'
import {DiffErrorBoundary} from '../DiffErrorBoundary'
import {MetaInfo} from '../MetaInfo'
import {RevertChangesButton} from '../RevertChangesButton'
import {ValueError} from '../ValueError'

const NOOP = () => {}
const ANNOTATION = {author: 'user-ada', timestamp: '2024-01-01T00:00:00.000Z'}

const TYPE_ERROR = {
  messageKey: 'changes.error.incorrect-type-message' as const,
  expectedType: 'string',
  actualType: 'number',
  value: 42,
}

function ThrowingDiff(): never {
  throw new Error('Diff component fixture failure')
}

// DiffErrorBoundary takes `t` as a prop (it is a class component), so the
// translation hook has to live in a wrapper.
function DiffErrorBoundaryExample() {
  const {t} = useTranslation()
  return (
    <DiffErrorBoundary t={t}>
      <ThrowingDiff />
    </DiffErrorBoundary>
  )
}

/**
 * Chromatic sentinel for review-changes chrome after the Panda CSS migration:
 * critical ValueError, caution ChangesError, MetaInfo padding, ChangeBreadcrumb
 * title segments, the DiffErrorBoundary fallback, DiffCard annotation colors,
 * and RevertChangesButton (idle icon vs hover that reveals critical copy).
 */
export function FieldDiffChromeStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <Card padding={4} style={{maxWidth: 480}}>
        <VStack gap={5}>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              value error
            </Text>
            <ValueError error={TYPE_ERROR} />
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              changes error
            </Text>
            <ChangesError />
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              missing revision
            </Text>
            <ChangesError error={new MissingSinceDocumentError('revAbc123')} />
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              meta info
            </Text>
            <MetaInfo icon={DocumentIcon} title="report.pdf">
              24 kB
            </MetaInfo>
            <MetaInfo icon={DocumentIcon} markRemoved title="old-report.pdf">
              12 kB
            </MetaInfo>
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              change breadcrumb
            </Text>
            <ChangeBreadcrumb titlePath={['Article', 'Body', 'Image']} />
            <ChangeBreadcrumb
              titlePath={['Article', 'Body', 'Content', 'Block', 'Image', 'Alt text']}
            />
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              diff error boundary
            </Text>
            <DiffErrorBoundaryExample />
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              diff card
            </Text>
            <DiffCard>
              <Box padding={2}>
                <Text size={1} as="div" trim={true}>
                  Unannotated change
                </Text>
              </Box>
            </DiffCard>
            <DiffCard annotation={ANNOTATION}>
              <Box padding={2}>
                <Text size={1} as="div" trim={true}>
                  Annotated change
                </Text>
              </Box>
            </DiffCard>
            <DiffCard annotation={ANNOTATION} as="del" disableHoverEffect>
              <Box padding={2}>
                <Text size={1} as="div" trim={true}>
                  Removed change
                </Text>
              </Box>
            </DiffCard>
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              revert changes
            </Text>
            <RevertChangesButton changeCount={1} onClick={NOOP} />
            <RevertChangesButton
              changeCount={3}
              data-testid="revert-changes-hovered"
              onClick={NOOP}
            />
          </VStack>
        </VStack>
      </Card>
    </TestWrapper>
  )
}
