import {Flex, Text} from '@sanity/ui'
import {type Meta, type StoryObj} from '@storybook/react-vite'

import {SelectableCard} from '../SelectableCard'

/**
 * The studio's interactive surface, which replaces `@sanity/ui` 4's `Card` with `as="button"`,
 * `as="a"` or a link component. See "Sanity UI/Card Tones" for every tone and state.
 */
const meta = {
  title: 'UI Components/Selectable Card',
  component: SelectableCard,
} satisfies Meta<typeof SelectableCard>

export default meta
type Story = StoryObj<typeof meta>

export const AllVariants: Story = {
  render: () => (
    <Flex flexDirection="column" gap={2} padding={4} maxWidth="360px">
      <SelectableCard padding={3} radius={2}>
        <Text size={1}>Button</Text>
      </SelectableCard>
      <SelectableCard as="a" href="#link" padding={3} radius={2}>
        <Text size={1}>Link</Text>
      </SelectableCard>
      <SelectableCard padding={3} radius={2} selected>
        <Text size={1}>Selected</Text>
      </SelectableCard>
      <SelectableCard padding={3} pressed radius={2}>
        <Text size={1}>Pressed</Text>
      </SelectableCard>
      <SelectableCard disabled padding={3} radius={2}>
        <Text size={1}>Disabled</Text>
      </SelectableCard>
      <SelectableCard border padding={3} radius={2} tone="primary">
        <Text size={1}>Primary with a border</Text>
      </SelectableCard>
      <SelectableCard __unstable_focusRing border padding={3} radius={2}>
        <Text size={1}>With the studio focus ring</Text>
      </SelectableCard>
      <SelectableCard muted padding={3} radius={2}>
        <Text muted size={1}>
          Muted
        </Text>
      </SelectableCard>
    </Flex>
  ),
}
