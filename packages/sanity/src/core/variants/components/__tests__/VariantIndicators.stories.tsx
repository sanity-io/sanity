import {type Meta, type StoryObj} from '@storybook/react-vite'
import {expect, userEvent, waitFor, within} from 'storybook/test'

import {VariantIndicatorsStory} from './VariantIndicatorsStory'

/**
 * Chromatic sentinel: variant overview row icons (legacy conditions format,
 * unknown condition key) after the ui5 Icon / ToneIcon migration. Play hovers
 * the mismatch icon so the critical tooltip is in the snapshot.
 */
const meta = {
  title: 'Variants/Condition Indicators',
  component: VariantIndicatorsStory,
  parameters: {chromatic: {delay: 300}},
} satisfies Meta<typeof VariantIndicatorsStory>

export default meta
type Story = StoryObj<typeof meta>

export const States: Story = {
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    await canvas.findByTestId('variant-needs-migration', {}, {timeout: 5_000})
    const mismatch = await canvas.findByTestId('variant-condition-mismatch', {}, {timeout: 5_000})
    await userEvent.hover(mismatch)
    const body = within(document.body)
    await waitFor(
      () => {
        expect(
          body.getByText('The condition "region" is not in the configured list.', {exact: false}),
        )
      },
      {timeout: 5_000},
    )
  },
}
