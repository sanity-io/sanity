import {type Meta, type StoryObj} from '@storybook/react-vite'

import {NoItemsPlaceholderStory} from './NoItemsPlaceholderStory'

/**
 * Chromatic sentinel: empty primitive-array Card plus ui5 Text, including
 * the critical tone when the field is invalid. Studio locale; no live
 * documents.
 */
const meta = {
  title: 'Inputs/No Items Placeholder',
  component: NoItemsPlaceholderStory,
} satisfies Meta<typeof NoItemsPlaceholderStory>

export default meta
type Story = StoryObj<typeof meta>

export const States: Story = {}
