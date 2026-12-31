import {type Meta, type StoryObj} from '@storybook/react-vite'
import {expect, within} from 'storybook/test'

import {ActorBadgeStory} from './ActorBadgeStory'

/**
 * Chromatic sentinel: sparkles badge on an avatar after a change through an
 * app. Size scale, unbadged control, and an overlapped pair as the History
 * list stacks them. Empty actorIds paints no badge and looks nothing up.
 */
const meta = {
  title: 'Studio/Actor Badge',
  component: ActorBadgeStory,
  parameters: {chromatic: {delay: 300}},
} satisfies Meta<typeof ActorBadgeStory>

export default meta
type Story = StoryObj<typeof meta>

/**
 * Four sizes plus two overlapped badges. TestWrapper suspends until the mock
 * workspace resolves, so wait for `actor-badge` rather than querying
 * synchronously.
 */
export const States: Story = {
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    const badges = await canvas.findAllByTestId('actor-badge', {}, {timeout: 5_000})
    await expect(badges).toHaveLength(6)
    await expect(await canvas.findAllByText('AL', {}, {timeout: 5_000})).toHaveLength(2)
    await expect(await canvas.findAllByText('GH', {}, {timeout: 5_000})).toHaveLength(5)
  },
}
