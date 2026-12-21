import {type Meta, type StoryObj} from '@storybook/react-vite'
import {userEvent, within} from 'storybook/test'

import {FieldDiffChromeStory} from './FieldDiffChromeStory'

/**
 * Reuses the in-package harness: review-changes chrome (ValueError,
 * ChangesError, MetaInfo, ChangeBreadcrumb, the DiffErrorBoundary fallback,
 * DiffCard annotation colors, RevertChangesButton idle vs hover) after the
 * Panda CSS migration. Play hovers the plural revert control so the critical
 * copy is visible; the singular control stays idle (icon only).
 */
const meta = {
  title: 'Field/Diff Chrome',
  component: FieldDiffChromeStory,
} satisfies Meta<typeof FieldDiffChromeStory>

export default meta
type Story = StoryObj<typeof meta>

export const States: Story = {
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    await canvas.findByText('Unannotated change', {}, {timeout: 5_000})
    const hovered = await canvas.findByTestId('revert-changes-hovered')
    await userEvent.hover(hovered)
    await within(hovered).findByText('Revert changes')
  },
}
