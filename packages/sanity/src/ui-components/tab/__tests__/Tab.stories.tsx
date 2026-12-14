import {type Meta, type StoryObj} from '@storybook/react-vite'

import {TabStory} from './TabStory'

/**
 * The studio's `ui-components` tab, a bleed button with the tab role. Padding
 * and font size are fixed, and `iconRight` is a studio-only extension.
 */
const meta = {
  title: 'UI Components/Tab',
  component: TabStory,
} satisfies Meta<typeof TabStory>

export default meta
type Story = StoryObj<typeof meta>

export const AllVariants: Story = {}
