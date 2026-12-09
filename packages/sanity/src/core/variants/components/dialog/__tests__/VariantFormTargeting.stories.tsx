import {type Meta, type StoryObj} from '@storybook/react-vite'
import {expect, waitFor, within} from 'storybook/test'

import {
  ConditionMappedRowStatesStory,
  FreeformTargetingStory,
  MappedTargetingStory,
} from './VariantFormStory'

/**
 * The Targeting block of the variant create/edit form, which reads the way the definition's page
 * shows it: each condition a sentence, the conditions joined by "and", and the priority as the
 * block's last line. The priority holds a negative decimal, the widest value its field must fit.
 */
const meta = {
  title: 'Variants/Form Targeting',
  component: MappedTargetingStory,
} satisfies Meta<typeof MappedTargetingStory>

export default meta
type Story = StoryObj<typeof meta>

async function waitForTargeting() {
  const body = within(document.body)
  await waitFor(() => expect(body.getByTestId('variant-form-targeting')).toBeVisible(), {
    timeout: 5000,
  })
  await expect(body.getByTestId('variant-form-priority')).toHaveValue(-1000.5)
  return body
}

/** Configured conditions: two dropdowns per row, the key's icon in the first. */
export const Mapped: Story = {
  play: async () => {
    const body = await waitForTargeting()
    // `useVariantConditions` first paints the rows disabled while it loads
    await waitFor(
      () => expect(body.queryByTestId('variant-form-conditions-loading')).not.toBeInTheDocument(),
      {timeout: 5000},
    )
    await expect(body.getByText('Members')).toBeVisible()
  },
}

/** Free-text conditions: two autocomplete inputs per row. */
export const Freeform: Story = {
  render: () => <FreeformTargetingStory />,
  play: async () => {
    const body = await waitForTargeting()
    await expect(body.getAllByTestId('variant-form-condition-key')).toHaveLength(2)
  },
}

/** One configured condition row: chosen, empty, a value no longer configured, and loading. */
export const MappedRowStates: Story = {
  render: () => <ConditionMappedRowStatesStory />,
  play: async () => {
    const body = within(document.body)
    await waitFor(() => expect(body.getByTestId('variant-form-condition-mismatch')).toBeVisible(), {
      timeout: 5000,
    })
  },
}
