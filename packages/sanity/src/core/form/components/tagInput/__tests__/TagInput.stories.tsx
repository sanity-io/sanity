import {type Meta, type StoryObj} from '@storybook/react-vite'
import {expect, within} from 'storybook/test'

import {TagInputStory} from './TagInputStory'

/**
 * Chromatic sentinel: tags input after the Panda CSS migration. Empty
 * placeholder, enabled pills with remove buttons, read-only (symmetric
 * padding without the remove button), and disabled muted pills. Fixture
 * placeholder so Chromatic does not depend on ontouchstart.
 */
const meta = {
  title: 'Form/Tag Input',
  component: TagInputStory,
} satisfies Meta<typeof TagInputStory>

export default meta
type Story = StoryObj<typeof meta>

export const States: Story = {
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    const drafts = await canvas.findAllByText('Draft', {}, {timeout: 5_000})
    await expect(drafts).toHaveLength(3)
    await canvas.findByText('Review')
  },
}
