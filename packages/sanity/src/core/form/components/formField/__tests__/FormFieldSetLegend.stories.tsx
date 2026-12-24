import {type Meta, type StoryObj} from '@storybook/react-vite'
import {within} from 'storybook/test'

import {FormFieldSetLegendStory} from './FormFieldSetLegendStory'

/**
 * Collapsed and expanded legend states with the disclosure glyph, plus the
 * field-status avatar slot (top vs bottom, one vs four max avatars).
 */
const meta = {
  title: 'Form/Fieldset Legend',
  component: FormFieldSetLegendStory,
} satisfies Meta<typeof FormFieldSetLegendStory>

export default meta
type Story = StoryObj<typeof meta>

export const DisclosureStates: Story = {
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    await canvas.findByText('Collapsed fieldset', {}, {timeout: 5_000})
    await canvas.findByText('status bottom', {}, {timeout: 5_000})
  },
}
