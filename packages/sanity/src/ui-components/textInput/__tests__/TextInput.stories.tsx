import {SearchIcon} from '@sanity/icons/Search'
import {SpinnerIcon} from '@sanity/icons/Spinner'
import {Flex, Text} from '@sanity/ui'
import {type Meta, type StoryObj} from '@storybook/react-vite'

import {TextInput} from '../TextInput'

/**
 * The studio's `TextInput`: `@sanity/ui` 5's plain input with the v4 `icon`, `iconRight`, `prefix`,
 * `suffix`, clear button and `customValidity` the studio relies on.
 */
const meta = {
  title: 'UI Components/Text Input',
  component: TextInput,
  args: {placeholder: 'Placeholder'},
} satisfies Meta<typeof TextInput>

export default meta
type Story = StoryObj<typeof meta>

export const AllVariants: Story = {
  render: (args) => (
    <Flex flexDirection="column" gap={3} padding={4} maxWidth="420px">
      <TextInput {...args} aria-label="Plain" />
      <TextInput {...args} aria-label="Value" defaultValue="A value" />
      <TextInput {...args} aria-label="Icon" icon={SearchIcon} />
      <TextInput {...args} aria-label="Icon right" icon={SearchIcon} iconRight={SpinnerIcon} />
      <TextInput
        {...args}
        aria-label="Clear button"
        clearButton
        defaultValue="Clear me"
        icon={SearchIcon}
      />
      <TextInput {...args} aria-label="Prefix and suffix" prefix="https://" suffix=".com" />
      <TextInput {...args} aria-label="Without a border" border={false} icon={SearchIcon} />
      <TextInput {...args} aria-label="Loose" padding={3} />
      <TextInput {...args} aria-label="Invalid" customValidity="Invalid" defaultValue="Invalid" />
      <TextInput {...args} aria-label="Read only" defaultValue="Read only" readOnly />
      <TextInput {...args} aria-label="Disabled" defaultValue="Disabled" disabled />
      <Text muted size={1}>
        The error message is up to the caller.
      </Text>
    </Flex>
  ),
}
