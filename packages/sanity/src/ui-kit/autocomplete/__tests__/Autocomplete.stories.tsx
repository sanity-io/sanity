import {SearchIcon} from '@sanity/icons/Search'
import {type Meta, type StoryObj} from '@storybook/react-vite'
import {expect, userEvent, waitFor, within} from 'storybook/test'

import {withKitScheme} from '../../theme/__tests__/KitStory'
import {Autocomplete} from '../Autocomplete'

const OPTIONS = [
  {value: 'apple'},
  {value: 'apricot'},
  {value: 'banana'},
  {value: 'blueberry'},
  {value: 'cherry'},
]

/**
 * The autocomplete of the kit: a text field with suggestions, on Base UI's combobox. The `play`
 * functions type a query, so the snapshot has the popup.
 */
const meta = {
  title: 'UI Kit/Autocomplete',
  component: Autocomplete,
  args: {id: 'fruit', options: OPTIONS, placeholder: 'Search for a fruit', icon: SearchIcon},
  render: (args) => (
    <div style={{width: 320}}>
      <Autocomplete {...args} />
    </div>
  ),
  parameters: {chromatic: {delay: 300}},
} satisfies Meta<typeof Autocomplete>

export default meta
type Story = StoryObj<typeof meta>

async function type(canvasElement: HTMLElement, text: string) {
  const input = within(canvasElement).getByRole('combobox')
  await userEvent.click(input)
  await userEvent.type(input, text)
  await waitFor(() => expect(within(document.body).getByRole('listbox')).toBeInTheDocument())
}

export const Closed: Story = {decorators: [withKitScheme('light')]}

export const ClosedDark: Story = {decorators: [withKitScheme('dark')]}

export const WithValue: Story = {
  decorators: [withKitScheme('light')],
  args: {value: 'cherry', openButton: true},
}

export const Open: Story = {
  decorators: [withKitScheme('light')],
  play: async ({canvasElement}) => type(canvasElement, 'a'),
}

export const OpenDark: Story = {
  decorators: [withKitScheme('dark')],
  play: async ({canvasElement}) => type(canvasElement, 'a'),
}

export const OpenWithHighlight: Story = {
  decorators: [withKitScheme('light')],
  play: async ({canvasElement}) => {
    await type(canvasElement, 'b')
    await userEvent.keyboard('{ArrowDown}')
  },
}

export const Loading: Story = {
  decorators: [withKitScheme('light')],
  args: {loading: true},
}

export const Invalid: Story = {
  decorators: [withKitScheme('light')],
  args: {customValidity: 'Not a fruit', value: 'apple'},
}

export const Disabled: Story = {
  decorators: [withKitScheme('dark')],
  args: {disabled: true, value: 'apple'},
}
