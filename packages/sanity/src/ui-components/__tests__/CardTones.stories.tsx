import {Badge} from '@astryxdesign/core/Badge'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {type Meta, type StoryObj} from '@storybook/react-vite'

import {type StateTone} from '../_shared/tones'
import {Surface} from './storyLayout'

const TONES: (StateTone | 'transparent')[] = [
  'default',
  'transparent',
  'primary',
  'positive',
  'caution',
  'critical',
  'neutral',
  'suggest',
]

/**
 * Tone sentinel for the studio surface. A surface tone sets the background, text colour and
 * border that nested content inherits, so regressions here cascade everywhere.
 */
const meta = {
  title: 'Sanity UI/Card Tones',
  component: Surface,
} satisfies Meta<typeof Surface>

export default meta
type Story = StoryObj<typeof meta>

export const AllTones: Story = {
  render: () => (
    <div
      style={{
        display: 'grid',
        gap: 12,
        gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
        padding: 20,
      }}
    >
      {TONES.map((tone) => (
        <Surface border key={tone} padding={4} tone={tone}>
          <VStack gap={3}>
            <Text color="inherit" display="block" type="body" weight="medium">
              tone="{tone}"
            </Text>
            <Text color="inherit" display="block" type="supporting">
              Nested text inherits the surface tone.
            </Text>
            <Badge label="Badge" />
          </VStack>
        </Surface>
      ))}
    </div>
  ),
}
