import {type Meta, type StoryObj} from '@storybook/react-vite'
import {within} from 'storybook/test'

import {FormLayoutStory} from './FormLayoutStory'

/**
 * Chromatic sentinel: form gutter tracks, nested-row collapse, the change
 * indicator start cell, and `SuppressFormRowGutter` after the Panda CSS
 * form-layout migration. Theme space tokens drive the CSS variables.
 */
const meta = {
  title: 'Form/Layout',
  component: FormLayoutStory,
} satisfies Meta<typeof FormLayoutStory>

export default meta
type Story = StoryObj<typeof meta>

export const Gutter: Story = {
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    await canvas.findByText('gutter on', {}, {timeout: 5_000})
    await canvas.findByText('Nested field', {}, {timeout: 5_000})
    await canvas.findByTestId('form-gutter-start', {}, {timeout: 5_000})
  },
}
