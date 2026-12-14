import {Text} from '@astryxdesign/core/Text'
import {TextInput} from '@astryxdesign/core/TextInput'
import {VStack} from '@astryxdesign/core/VStack'
import {type Meta, type StoryObj} from '@storybook/react-vite'

import {TestWrapper} from '../../../../test/browser/TestWrapper'
import {StudioCard} from '../../astryx'
import {ElementWithChangeBar} from '../ElementWithChangeBar'

const NOOP = () => undefined

/**
 * Static-styles migration sentinel: the change indicator bar was one of the
 * first components migrated from styled-components to static styles (now StyleX in
 * `ElementWithChangeBar.tsx`), so this story guards that styling path.
 * Rendered inside `TestWrapper` because the component needs the review
 * changes context, layers and studio i18n.
 */
const meta = {
  title: 'Change Indicators/Element With Change Bar',
  component: ElementWithChangeBar,
  decorators: [
    (Story) => (
      <TestWrapper schemaTypes={[]}>
        <Story />
      </TestWrapper>
    ),
  ],
} satisfies Meta<typeof ElementWithChangeBar>

export default meta
type Story = StoryObj<typeof meta>

export const States: Story = {
  args: {isChanged: true, children: null},
  render: () => (
    <StudioCard padding={4}>
      <VStack gap={5}>
        <VStack gap={2}>
          <Text as="div" color="secondary" type="supporting" hasCapsize>
            changed
          </Text>
          <ElementWithChangeBar isChanged>
            <TextInput
              isLabelHidden
              isReadOnly
              label="Changed field"
              onChange={NOOP}
              value="Changed field"
            />
          </ElementWithChangeBar>
        </VStack>
        <VStack gap={2}>
          <Text as="div" color="secondary" type="supporting" hasCapsize>
            changed + focus
          </Text>
          <ElementWithChangeBar hasFocus isChanged>
            <TextInput
              isLabelHidden
              isReadOnly
              label="Changed field with focus"
              onChange={NOOP}
              value="Changed field with focus"
            />
          </ElementWithChangeBar>
        </VStack>
        <VStack gap={2}>
          <Text as="div" color="secondary" type="supporting" hasCapsize>
            unchanged
          </Text>
          <ElementWithChangeBar isChanged={false}>
            <TextInput
              isLabelHidden
              isReadOnly
              label="Unchanged field"
              onChange={NOOP}
              value="Unchanged field"
            />
          </ElementWithChangeBar>
        </VStack>
      </VStack>
    </StudioCard>
  ),
}
