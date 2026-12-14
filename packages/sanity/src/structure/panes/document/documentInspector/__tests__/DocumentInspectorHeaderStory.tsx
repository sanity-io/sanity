import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {CommentIcon} from '@sanity/icons/Comment'
import * as stylex from '@stylexjs/stylex'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {StudioCard} from '../../../../../core/astryx'
import {Button} from '../../../../../ui-components/button/Button'
import {textStyles} from '../../textStyles'
import {DocumentInspectorHeader} from '../DocumentInspectorHeader'

const styles = stylex.create({
  card: {
    maxWidth: 420,
  },
})

const NOOP = () => undefined

const WRAPPING_TITLE =
  'A wrapping inspector title that is long enough to wrap onto a second line in the header'

/**
 * Chromatic sentinel for the post-migration ui5 inspector header. The title
 * is a wrapping `<Text color="inherit" as="h1">` (no textOverflow), so a long title grows
 * the header taller rather than truncating. The children slot is unused
 * in-repo; covered as public API on `sanity/structure` (plugins can fill
 * it). The actions slot renders before the close button; the disabled
 * action covers an action the caller has made inactive. Titles are fixtures
 * (no live inspector).
 */
export function DocumentInspectorHeaderStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <StudioCard padding={4} xstyle={styles.card}>
        <VStack gap={5}>
          <VStack gap={2}>
            <Text
              type="supporting"
              color="inherit"
              weight="medium"
              as="div"
              hasCapsize
              xstyle={textStyles.muted}
            >
              title only
            </Text>
            <DocumentInspectorHeader
              closeButtonLabel="Close inspector"
              onClose={NOOP}
              title="Validation"
            />
          </VStack>
          <VStack gap={2}>
            <Text
              type="supporting"
              color="inherit"
              weight="medium"
              as="div"
              hasCapsize
              xstyle={textStyles.muted}
            >
              wrapping title
            </Text>
            <DocumentInspectorHeader
              closeButtonLabel="Close inspector"
              onClose={NOOP}
              title={WRAPPING_TITLE}
            />
          </VStack>
          <VStack gap={2}>
            <Text
              type="supporting"
              color="inherit"
              weight="medium"
              as="div"
              hasCapsize
              xstyle={textStyles.muted}
            >
              title and actions
            </Text>
            <DocumentInspectorHeader
              actions={
                <>
                  <Button
                    aria-label="Enabled action"
                    icon={CommentIcon}
                    mode="bleed"
                    onClick={NOOP}
                    tooltipProps={{content: 'Enabled action'}}
                  />
                  <Button
                    aria-label="Disabled action"
                    disabled
                    icon={CommentIcon}
                    mode="bleed"
                    onClick={NOOP}
                    tooltipProps={{content: 'Disabled action'}}
                  />
                </>
              }
              closeButtonLabel="Close inspector"
              onClose={NOOP}
              title="Versions"
            />
          </VStack>
          <VStack gap={2}>
            <Text
              type="supporting"
              color="inherit"
              weight="medium"
              as="div"
              hasCapsize
              xstyle={textStyles.muted}
            >
              title and slot
            </Text>
            <DocumentInspectorHeader
              closeButtonLabel="Close inspector"
              onClose={NOOP}
              title="Review changes"
            >
              <StudioCard padding={3} tone="transparent">
                <Text
                  type="supporting"
                  color="inherit"
                  as="div"
                  hasCapsize
                  xstyle={textStyles.muted}
                >
                  Compare this draft with the published document.
                </Text>
              </StudioCard>
            </DocumentInspectorHeader>
          </VStack>
        </VStack>
      </StudioCard>
    </TestWrapper>
  )
}
