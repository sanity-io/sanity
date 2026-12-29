import {type Meta, type StoryObj} from '@storybook/react-vite'
import {expect, userEvent, waitFor, within} from 'storybook/test'

import {FormFieldValidationStatusStory, LONG_URL_MESSAGE} from './FormFieldValidationStatusStory'

/**
 * Reuses the in-package harness: the field validation tooltip, hovered open
 * in `play` so the snapshot shows how a long URL wraps.
 */
const meta = {
  title: 'Form/Field Validation Status',
  component: FormFieldValidationStatusStory,
  parameters: {chromatic: {delay: 300}},
} satisfies Meta<typeof FormFieldValidationStatusStory>

export default meta
type Story = StoryObj<typeof meta>

export const LongUrlMessage: Story = {
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    await userEvent.hover(await canvas.findByTestId('input-validation-icon-warning'))
    const body = within(document.body)
    await waitFor(() => expect(body.getByText(LONG_URL_MESSAGE)).toBeVisible(), {timeout: 3000})
  },
}
