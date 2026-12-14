import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {type PortableTextBlock} from '@sanity/types'
import {type Meta, type StoryObj} from '@storybook/react-vite'
import * as stylex from '@stylexjs/stylex'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {StudioCard} from '../../../../astryx'
import {textStyles} from '../../textStyles'
import {CommentsListItemReferencedValue} from '../CommentsListItemReferencedValue'

const styles = stylex.create({
  frame: {
    maxWidth: '420px',
  },
})

const QUOTE: PortableTextBlock[] = [
  {
    _key: 'quote',
    _type: 'block',
    children: [{_key: 'span', _type: 'span', marks: [], text: 'The referenced paragraph'}],
    markDefs: [],
    style: 'normal',
  },
]

/**
 * Chromatic sentinel for the quote (referenced vs missing). Quote
 * text is a static portable-text fixture (no timestamps).
 */
const meta = {
  title: 'Comments (v2)/Referenced Value',
  component: CommentsListItemReferencedValue,
  decorators: [
    (Story) => (
      <TestWrapper schemaTypes={[]}>
        <Story />
      </TestWrapper>
    ),
  ],
} satisfies Meta<typeof CommentsListItemReferencedValue>

export default meta
type Story = StoryObj<typeof meta>

export const States: Story = {
  args: {hasReferencedValue: true, value: QUOTE},
  render: () => (
    <StudioCard padding={4} xstyle={styles.frame}>
      <VStack gap={8}>
        <VStack gap={2}>
          <Text as="div" color="inherit" hasCapsize type="label" xstyle={textStyles.muted}>
            referenced
          </Text>
          <CommentsListItemReferencedValue hasReferencedValue value={QUOTE} />
        </VStack>
        <VStack gap={2}>
          <Text as="div" color="inherit" hasCapsize type="label" xstyle={textStyles.muted}>
            missing referenced value
          </Text>
          <CommentsListItemReferencedValue hasReferencedValue={false} value={QUOTE} />
        </VStack>
      </VStack>
    </StudioCard>
  ),
}
