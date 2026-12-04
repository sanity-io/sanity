import {type Meta, type StoryObj} from '@storybook/react-vite'

import {ArrayMemberErrorAlertsStory} from './ArrayMemberErrorAlertsStory'

/**
 * Chromatic sentinel: array-member error alerts (duplicate keys, missing
 * keys, mixed array) after the ui5 Text/Flex swap. Fixture schema only.
 */
const meta = {
  title: 'Form/Array Member Error Alerts',
  component: ArrayMemberErrorAlertsStory,
} satisfies Meta<typeof ArrayMemberErrorAlertsStory>

export default meta
type Story = StoryObj<typeof meta>

export const States: Story = {}
