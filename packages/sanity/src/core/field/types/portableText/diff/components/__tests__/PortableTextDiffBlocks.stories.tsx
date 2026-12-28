import {type Meta, type StoryObj} from '@storybook/react-vite'
import {within} from 'storybook/test'

import {PortableTextDiffBlocksStory} from './PortableTextDiffBlocksStory'

/**
 * Chromatic sentinel: Portable Text review-changes paragraph wrap and
 * blockquote margin reset after the Panda CSS migration. Headings are on
 * the sibling Portable Text Diff story.
 */
const meta = {
  title: 'Field/Portable Text Diff Blocks',
  component: PortableTextDiffBlocksStory,
} satisfies Meta<typeof PortableTextDiffBlocksStory>

export default meta
type Story = StoryObj<typeof meta>

export const States: Story = {
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    await canvas.findByText(
      'A short review-changes paragraph that should wrap without extra margin.',
      {},
      {timeout: 5_000},
    )
    await canvas.findByText(
      'Quoted portable-text that should keep the blockquote margin reset.',
      {},
      {timeout: 5_000},
    )
  },
}
