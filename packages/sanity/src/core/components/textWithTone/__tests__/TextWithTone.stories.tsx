import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {CheckmarkCircleIcon} from '@sanity/icons/CheckmarkCircle'
import {ErrorOutlineIcon} from '@sanity/icons/ErrorOutline'
import {InfoOutlineIcon} from '@sanity/icons/InfoOutline'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import {type Meta, type StoryObj} from '@storybook/react-vite'

import {StudioCard} from '../../../astryx'
import {TextWithTone, type TextWithToneTone} from '../TextWithTone'

// The five tones the component styles; any other TextWithToneTone falls through to
// the inherited foreground colour.
const TONES: TextWithToneTone[] = ['default', 'primary', 'positive', 'caution', 'critical']

const STATUS_ROWS: {tone: TextWithToneTone; icon: typeof ErrorOutlineIcon; text: string}[] = [
  {tone: 'critical', icon: ErrorOutlineIcon, text: 'Required, cannot be empty'},
  {tone: 'caution', icon: WarningOutlineIcon, text: 'Publish date is in the past'},
  {tone: 'positive', icon: CheckmarkCircleIcon, text: 'Saved just now'},
  {tone: 'primary', icon: InfoOutlineIcon, text: 'Used in 3 other documents'},
]

/**
 * `@sanity/ui` `Text` tinted by `tone`: the component swaps `--card-fg-color`
 * for the matching `--card-badge-<tone>-fg-color`, so it inherits whatever
 * palette the enclosing `Card` provides. It is the primitive behind toned
 * inline copy across the studio (validation messages, filter labels, status
 * strips). `muted` suppresses the tone rule entirely and `dimmed` drops the
 * opacity to 0.3.
 */
const meta = {
  title: 'Studio/Text With Tone',
  component: TextWithTone,
  args: {tone: 'critical', size: 1, children: 'Required, cannot be empty'},
} satisfies Meta<typeof TextWithTone>

export default meta
type Story = StoryObj<typeof meta>

/**
 * The tone sweep, `dimmed` beside its normal counterpart, `muted` overriding
 * the tone, and the icon-plus-text pairing status messages use so the meaning
 * survives without colour. One snapshot covers every CSS branch.
 */
export const AllVariants: Story = {
  render: () => (
    <VStack gap={8} padding={5}>
      <StudioCard padding={3} radius={2} shadow={1} style={{maxWidth: 360}}>
        <VStack gap={3}>
          {TONES.map((tone) => (
            <HStack align="center" gap={3} justify="between" key={tone}>
              <TextWithTone size={1} tone={tone}>
                The quick brown fox
              </TextWithTone>
              <Text as="div" type="supporting" size="xsm" color="secondary" hasCapsize>
                {tone}
              </Text>
            </HStack>
          ))}
        </VStack>
      </StudioCard>
      <StudioCard padding={3} radius={2} shadow={1} style={{maxWidth: 360}}>
        <HStack gap={5} justify="between">
          {(['positive', 'caution', 'critical'] as const).map((tone) => (
            <VStack gap={2} key={tone} style={{textAlign: 'center'}}>
              <TextWithTone size={1} tone={tone}>
                Normal
              </TextWithTone>
              <TextWithTone dimmed size={1} tone={tone}>
                Dimmed
              </TextWithTone>
            </VStack>
          ))}
        </HStack>
      </StudioCard>
      <StudioCard padding={3} radius={2} shadow={1} style={{maxWidth: 360}}>
        <VStack gap={3}>
          <HStack align="center" gap={3} justify="between">
            <TextWithTone size={1} tone="critical">
              Toned critical
            </TextWithTone>
            <Text as="div" type="supporting" size="xsm" color="secondary" hasCapsize>
              tone applies
            </Text>
          </HStack>
          <HStack align="center" gap={3} justify="between">
            <TextWithTone muted size={1} tone="critical">
              Muted critical
            </TextWithTone>
            <Text as="div" type="supporting" size="xsm" color="secondary" hasCapsize>
              tone suppressed by muted
            </Text>
          </HStack>
        </VStack>
      </StudioCard>
      <StudioCard padding={3} radius={2} shadow={1} style={{maxWidth: 360}}>
        <VStack gap={3}>
          {STATUS_ROWS.map(({tone, icon: IconComponent, text}) => (
            <HStack align="center" gap={2} key={tone}>
              <TextWithTone size={1} tone={tone}>
                <Icon icon={IconComponent} size="sm" style={{margin: '-0.375rem'}} />
              </TextWithTone>
              <TextWithTone size={1} tone={tone}>
                {text}
              </TextWithTone>
            </HStack>
          ))}
        </VStack>
      </StudioCard>
    </VStack>
  ),
}
