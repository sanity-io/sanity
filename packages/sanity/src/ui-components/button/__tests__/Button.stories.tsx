import {HStack} from '@astryxdesign/core/HStack'
import {VStack} from '@astryxdesign/core/VStack'
import {AddIcon} from '@sanity/icons/Add'
import {PublishIcon} from '@sanity/icons/Publish'
import {type Meta, type StoryObj} from '@storybook/react-vite'

import {Caption} from '../../__tests__/storyLayout'
import {type StateTone} from '../../_shared/tones'
import {Button} from '../Button'

const TONES: StateTone[] = ['default', 'primary', 'positive', 'caution', 'critical']
const MODES = ['default', 'ghost', 'bleed'] as const

/**
 * The studio's `ui-components` wrapper around the Astryx Button.
 */
const meta = {
  title: 'UI Components/Button',
  component: Button,
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    text: 'Publish changes',
    tone: 'primary',
  },
}

/**
 * Every tone and mode combination, plus disabled and loading states, in one
 * snapshot. This is the tone sentinel for the button.
 */
export const AllVariants: Story = {
  args: {text: 'Button'},
  render: () => (
    <VStack padding={5} gap={8}>
      {MODES.map((mode) => (
        <VStack key={mode} gap={3}>
          <Caption weight="medium">mode="{mode}"</Caption>
          <div
            style={{
              display: 'grid',
              gap: 8,
              gridTemplateColumns: `repeat(${TONES.length}, minmax(0, 1fr))`,
              justifyItems: 'start',
            }}
          >
            {TONES.map((tone) => (
              <Button key={tone} mode={mode} tone={tone} text={tone} />
            ))}
            {TONES.map((tone) => (
              <Button key={`${tone}-disabled`} disabled mode={mode} tone={tone} text={tone} />
            ))}
            {TONES.map((tone) => (
              <Button key={`${tone}-icon`} icon={PublishIcon} mode={mode} tone={tone} text={tone} />
            ))}
          </div>
        </VStack>
      ))}
      <HStack gap={2}>
        <Button loading text="Loading" tone="primary" />
        <Button size="large" text="Large" tone="primary" />
        <Button icon={AddIcon} text={undefined} tooltipProps={null} tone="primary" />
      </HStack>
    </VStack>
  ),
}
