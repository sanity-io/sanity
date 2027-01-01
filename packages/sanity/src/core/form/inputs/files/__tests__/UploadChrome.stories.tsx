import {type Meta, type StoryObj} from '@storybook/react-vite'
import {expect, within} from 'storybook/test'

import {UploadChromeStory} from './UploadChromeStory'

/**
 * Chromatic sentinel: upload placeholders (row, browse-only, collapsed
 * column), placeholder text states, upload progress, file asset rows, the
 * image access-restriction overlay, and FileButton's theme focus ring after
 * the ui5 Flex / Panda CSS migration. Studio i18n only; no network.
 */
const meta = {
  title: 'Inputs/Upload Chrome',
  component: UploadChromeStory,
  // The image preview settles on its error overlay after the broken image src fails to decode.
  parameters: {chromatic: {delay: 300}},
} satisfies Meta<typeof UploadChromeStory>

export default meta
type Story = StoryObj<typeof meta>

export const States: Story = {
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    const host = await canvas.findByTestId('file-button-focus-host', {}, {timeout: 5_000})
    const input = within(host).getByTestId('file-button-focus-input')
    input.focus()
    await expect(input).toHaveFocus()
  },
}
