import {Badge} from '@astryxdesign/core/Badge'
import {HStack} from '@astryxdesign/core/HStack'
import {VStack} from '@astryxdesign/core/VStack'
import {type Meta, type StoryObj} from '@storybook/react-vite'

import {type StateTone} from '../_shared/tones'
import {Caption, Surface} from './storyLayout'

const TONES: StateTone[] = ['default', 'primary', 'positive', 'caution', 'critical']

const VARIANTS = {
  default: 'neutral',
  neutral: 'neutral',
  primary: 'info',
  suggest: 'purple',
  positive: 'success',
  caution: 'warning',
  critical: 'error',
} as const

/**
 * Tone sentinel for the Astryx Badge. Badges are nested inside cards, menus and banners
 * throughout the studio; explicit tones here catch token/radius regressions the Card story's
 * inherited (untinted) Badge would miss.
 */
const meta = {
  title: 'Sanity UI/Badge Tones',
  component: Badge,
} satisfies Meta<typeof Badge>

export default meta
type Story = StoryObj<typeof meta>

export const AllTones: Story = {
  args: {label: 'Badge'},
  render: () => (
    <Surface padding={4}>
      <VStack gap={5}>
        <VStack gap={2}>
          <Caption weight="medium">default size</Caption>
          <HStack gap={2} wrap="wrap">
            {TONES.map((tone) => (
              <Badge key={tone} label={tone} variant={VARIANTS[tone]} />
            ))}
          </HStack>
        </VStack>
      </VStack>
    </Surface>
  ),
}
