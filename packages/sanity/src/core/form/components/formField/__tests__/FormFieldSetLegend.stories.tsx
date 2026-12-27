import {type Meta, type StoryObj} from '@storybook/react-vite'

import {FormFieldSetLegendStory} from './FormFieldSetLegendStory'

/** Collapsed and expanded legend states with the disclosure glyph in context. */
const meta = {
  title: 'Form/Fieldset Legend',
  component: FormFieldSetLegendStory,
} satisfies Meta<typeof FormFieldSetLegendStory>

export default meta
type Story = StoryObj<typeof meta>

export const DisclosureStates: Story = {}
