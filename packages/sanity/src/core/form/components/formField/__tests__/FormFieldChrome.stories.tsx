import {type Meta, type StoryObj} from '@storybook/react-vite'
import {expect, within} from 'storybook/test'

import {FormFieldChromeStory} from './FormFieldChromeStory'

/**
 * Chromatic sentinel: form-field header and fieldset chrome after the Panda
 * CSS migration. Titled, untitled, described, deprecated, collapsible
 * fieldset, hovered field-actions floating card, and the base-variant gutter
 * mark. Validation and field-action tooltips stay closed.
 */
const meta = {
  title: 'Form/Field Chrome',
  component: FormFieldChromeStory,
} satisfies Meta<typeof FormFieldChromeStory>

export default meta
type Story = StoryObj<typeof meta>

/** TestWrapper suspends on the mock workspace. */
export const States: Story = {
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    await canvas.findByText('Article title', {}, {timeout: 5_000})
    await canvas.findByText('Untitled', {}, {timeout: 5_000})
    await canvas.findByText('Used in the site header.', {}, {timeout: 5_000})
    await canvas.findByText('optional', {}, {timeout: 5_000})
    await canvas.findByTestId('deprecated-badge-Canonical title', {}, {timeout: 5_000})
    await canvas.findByTestId('input-validation-icon-error', {}, {timeout: 5_000})
    const nested = await canvas.findAllByText('Nested field content', {}, {timeout: 5_000})
    await expect(nested).toHaveLength(2)
    await canvas.findByRole('button', {name: 'Collapsed fieldset'}, {timeout: 5_000})
    await canvas.findByText('Details', {}, {timeout: 5_000})
    await canvas.findByText('Hovered field', {}, {timeout: 5_000})
    await canvas.findByTestId('field-actions-menu-hovered-field', {}, {timeout: 5_000})
    await canvas.findByTestId('field-actions-trigger', {}, {timeout: 5_000})
    await canvas.findByText('Differs from base', {}, {timeout: 5_000})
    await canvas.findByTestId('base-variant-diff-mark', {}, {timeout: 5_000})
  },
}
