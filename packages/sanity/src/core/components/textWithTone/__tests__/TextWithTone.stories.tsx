import {CheckmarkCircleIcon} from '@sanity/icons/CheckmarkCircle'
import {ErrorOutlineIcon} from '@sanity/icons/ErrorOutline'
import {InfoOutlineIcon} from '@sanity/icons/InfoOutline'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import {Box, Flex, Icon, Text, VStack} from '@sanity/ui'
import {type Meta, type StoryObj} from '@storybook/react-vite'

import {type ButtonTone} from '../../../../ui-components/tones/tones'
import {TextWithTone} from '../TextWithTone'

// The five tones the component styles; any other ButtonTone falls through to
// the inherited foreground colour.
const TONES: ButtonTone[] = ['default', 'primary', 'positive', 'caution', 'critical']

const STATUS_ROWS: {tone: ButtonTone; icon: typeof ErrorOutlineIcon; text: string}[] = [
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
    <Flex flexDirection="column" gap={5} padding={4}>
      <Box tone="default" padding={3} radius={2} shadow={1} maxWidth="360px">
        <VStack gap={3}>
          {TONES.map((tone) => (
            <Flex alignItems="center" gap={3} justifyContent="space-between" key={tone}>
              <TextWithTone size={1} tone={tone}>
                The quick brown fox
              </TextWithTone>
              <Text muted size={0} as="div" trim={true}>
                {tone}
              </Text>
            </Flex>
          ))}
        </VStack>
      </Box>
      <Box tone="default" padding={3} radius={2} shadow={1} maxWidth="360px">
        <Flex gap={4} justifyContent="space-between">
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
        </Flex>
      </Box>
      <Box tone="default" padding={3} radius={2} shadow={1} maxWidth="360px">
        <VStack gap={3}>
          <Flex alignItems="center" gap={3} justifyContent="space-between">
            <TextWithTone size={1} tone="critical">
              Toned critical
            </TextWithTone>
            <Text muted size={0} as="div" trim={true}>
              tone applies
            </Text>
          </Flex>
          <Flex alignItems="center" gap={3} justifyContent="space-between">
            <TextWithTone muted size={1} tone="critical">
              Muted critical
            </TextWithTone>
            <Text muted size={0} as="div" trim={true}>
              tone suppressed by muted
            </Text>
          </Flex>
        </VStack>
      </Box>
      <Box tone="default" padding={3} radius={2} shadow={1} maxWidth="360px">
        <VStack gap={3}>
          {STATUS_ROWS.map(({tone, icon: IconComponent, text}) => (
            <Flex alignItems="center" gap={2} key={tone}>
              <TextWithTone size={1} tone={tone}>
                <Icon icon={IconComponent} size={1} style={{margin: '-0.375rem'}} />
              </TextWithTone>
              <TextWithTone size={1} tone={tone}>
                {text}
              </TextWithTone>
            </Flex>
          ))}
        </VStack>
      </Box>
    </Flex>
  ),
}
