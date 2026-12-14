import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {type Meta, type StoryObj} from '@storybook/react-vite'
import * as stylex from '@stylexjs/stylex'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {StudioCard} from '../../../../astryx'
import {textStyles} from '../../textStyles'
import {CommentOriginBadge} from '../CommentOriginBadge'

const styles = stylex.create({
  frame: {
    maxWidth: '420px',
  },
})

/**
 * Draft vs published origin pills on comments-v2 list items. Chromatic sentinel for caution /
 * positive badge dot colors on the ring and disc.
 */
const meta = {
  title: 'Comments (v2)/Origin Badge',
  component: CommentOriginBadge,
  decorators: [
    (Story) => (
      <TestWrapper schemaTypes={[]}>
        <Story />
      </TestWrapper>
    ),
  ],
} satisfies Meta<typeof CommentOriginBadge>

export default meta
type Story = StoryObj<typeof meta>

export const States: Story = {
  args: {origin: 'draft'},
  render: () => (
    <StudioCard padding={4} xstyle={styles.frame}>
      <VStack gap={8}>
        <VStack gap={2}>
          <Text as="div" color="inherit" hasCapsize type="label" xstyle={textStyles.muted}>
            from draft
          </Text>
          <CommentOriginBadge origin="draft" />
        </VStack>
        <VStack gap={2}>
          <Text as="div" color="inherit" hasCapsize type="label" xstyle={textStyles.muted}>
            from published
          </Text>
          <CommentOriginBadge origin="published" />
        </VStack>
      </VStack>
    </StudioCard>
  ),
}
