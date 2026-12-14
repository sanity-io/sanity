import {Badge} from '@astryxdesign/core/Badge'
import {HStack} from '@astryxdesign/core/HStack'
import {VStack} from '@astryxdesign/core/VStack'
import {InfoOutlineIcon} from '@sanity/icons/InfoOutline'
import {type Meta, type StoryObj} from '@storybook/react-vite'

import {Caption, Surface} from '../../__tests__/storyLayout'
import {type StateTone} from '../../_shared/tones'
import {ToneIcon} from '../ToneIcon'

const TONES: StateTone[] = ['default', 'primary', 'positive', 'caution', 'critical']

const BADGE_VARIANTS = {
  default: 'neutral',
  neutral: 'neutral',
  primary: 'info',
  suggest: 'purple',
  positive: 'success',
  caution: 'warning',
  critical: 'error',
} as const

/**
 * The studio's `ui-components` ToneIcon, which colors an icon with the badge icon colour of a
 * theme tone.
 */
const meta = {
  title: 'UI Components/Tone Icon',
  component: ToneIcon,
} satisfies Meta<typeof ToneIcon>

export default meta
type Story = StoryObj<typeof meta>

export const AllTones: Story = {
  args: {tone: 'default', icon: InfoOutlineIcon},
  render: () => (
    <Surface padding={4}>
      <HStack gap={5}>
        {TONES.map((tone) => (
          <VStack align="center" gap={2} key={tone}>
            <Badge
              icon={<ToneIcon icon={InfoOutlineIcon} tone={tone} />}
              label=""
              variant={BADGE_VARIANTS[tone]}
            />
            <Caption>{tone}</Caption>
          </VStack>
        ))}
      </HStack>
    </Surface>
  ),
}
