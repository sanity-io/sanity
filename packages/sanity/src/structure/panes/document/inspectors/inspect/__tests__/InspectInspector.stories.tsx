import {type Meta, type StoryObj} from '@storybook/react-vite'

import {InspectInspectorStory} from './InspectInspectorStory'

/**
 * Chromatic sentinel: the "Inspect" document inspector on its default Parsed tab, at the inspector
 * panel width. Fixture document only.
 */
const meta = {
  title: 'Structure/Inspect Inspector',
  component: InspectInspectorStory,
} satisfies Meta<typeof InspectInspectorStory>

export default meta
type Story = StoryObj<typeof meta>

export const Parsed: Story = {}
