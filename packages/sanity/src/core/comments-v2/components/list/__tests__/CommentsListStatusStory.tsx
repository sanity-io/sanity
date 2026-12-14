import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import * as stylex from '@stylexjs/stylex'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {StudioCard} from '../../../../astryx'
import {commentsUsEnglishLocaleBundle} from '../../../i18n'
import {textStyles} from '../../textStyles'
import {CommentsListStatus} from '../CommentsListStatus'

const styles = stylex.create({
  root: {
    maxWidth: '420px',
  },
  frame: {
    display: 'flex',
    height: '200px',
  },
})
const LIST_ERROR = new Error('comments failed to load')

/**
 * Chromatic sentinel for comments-v2 list empty and error chrome. Centered muted copy depends on
 * the stack alignment plus the container padding — a mix TypeScript will not catch. Loading is
 * omitted (spinner). Copy is locale-fixture only.
 */
export function CommentsListStatusStory() {
  return (
    <TestWrapper i18nBundles={[commentsUsEnglishLocaleBundle]} schemaTypes={[]}>
      <StudioCard padding={4} xstyle={styles.root}>
        <VStack gap={8}>
          <VStack gap={2}>
            <Text as="div" color="inherit" hasCapsize type="label" xstyle={textStyles.muted}>
              empty open
            </Text>
            <div {...stylex.props(styles.frame)}>
              <CommentsListStatus error={null} hasNoComments loading={false} status="open" />
            </div>
          </VStack>
          <VStack gap={2}>
            <Text as="div" color="inherit" hasCapsize type="label" xstyle={textStyles.muted}>
              empty resolved
            </Text>
            <div {...stylex.props(styles.frame)}>
              <CommentsListStatus error={null} hasNoComments loading={false} status="resolved" />
            </div>
          </VStack>
          <VStack gap={2}>
            <Text as="div" color="inherit" hasCapsize type="label" xstyle={textStyles.muted}>
              error
            </Text>
            <div {...stylex.props(styles.frame)}>
              <CommentsListStatus error={LIST_ERROR} hasNoComments loading={false} status="open" />
            </div>
          </VStack>
        </VStack>
      </StudioCard>
    </TestWrapper>
  )
}
