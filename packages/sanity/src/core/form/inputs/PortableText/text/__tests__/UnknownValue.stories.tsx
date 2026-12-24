import {type Meta, type StoryObj} from '@storybook/react-vite'
import {expect, userEvent, waitFor, within} from 'storybook/test'

import {UnknownValueStory} from './UnknownValueStory'

/**
 * Chromatic sentinel: Portable Text unknown-value dotted border (inline and
 * block) after the Panda CSS migration. Play hovers the first chip so the
 * mark-name tooltip is in the snapshot.
 */
const meta = {
  title: 'Portable Text/Unknown Value',
  component: UnknownValueStory,
  parameters: {chromatic: {delay: 300}},
} satisfies Meta<typeof UnknownValueStory>

export default meta
type Story = StoryObj<typeof meta>

/** TestWrapper suspends on the mock workspace. */
export const States: Story = {
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    const chips = await canvas.findAllByTestId('unknown-value', {}, {timeout: 5_000})
    await expect(chips).toHaveLength(3)
    await userEvent.hover(chips[0])
    const body = within(document.body)
    await waitFor(() => expect(body.getByText('unknown mark "em"')), {timeout: 5_000})
  },
}
