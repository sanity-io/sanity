import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import * as stylex from '@stylexjs/stylex'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {StudioCard} from '../../../../astryx'
import {textStyles} from '../../textStyles'
import {MentionsMenu} from '../MentionsMenu'

const styles = stylex.create({
  frame: {
    maxWidth: '280px',
  },
})

/**
 * Chromatic sentinel for the empty-state padding on MentionsMenu.
 * The populated path renders MentionsMenuItem (useUser + skeleton) and is
 * skipped. Grid harness for the co-located Storybook CSF file.
 */
export function MentionsMenuStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <StudioCard padding={4} xstyle={styles.frame}>
        <VStack gap={2}>
          <Text as="div" color="inherit" hasCapsize type="label" xstyle={textStyles.muted}>
            no users
          </Text>
          <MentionsMenu loading={false} onSelect={() => null} options={[]} />
        </VStack>
      </StudioCard>
    </TestWrapper>
  )
}
