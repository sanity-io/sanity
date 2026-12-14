import {CircleIcon} from '@sanity/icons/Circle'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import {Box, Flex, Text, VStack} from '@sanity/ui'
import {type Meta, type StoryObj} from '@storybook/react-vite'

import {type ButtonTone} from '../../../ui-components/tones/tones'
import {StatusButton} from '../StatusButton'

// The tones the status dot is tinted with, via `--card-badge-<tone>-dot-color`.
const TONES: ButtonTone[] = ['default', 'primary', 'positive', 'caution', 'critical']

const STATES = [
  {label: 'resting', props: {}},
  {label: 'selected', props: {selected: true}},
  {label: 'loading', props: {loading: true}},
  {label: 'disabled', props: {disabled: true}},
] as const

/**
 * A `Button` that also reports state: the `ui-components` button forced into
 * `mode="bleed"` with a 4×4px dot pinned to its top-right corner and tinted by
 * `tone`. The navbar and document header use it wherever a control carries a
 * status (validation warnings, a live connection). `aria-label` is a required
 * prop so the state the dot conveys always has a programmatic name.
 */
const meta = {
  title: 'Studio/Status Button',
  component: StatusButton,
  args: {'aria-label': 'Status', 'text': 'Status'},
} satisfies Meta<typeof StatusButton>

export default meta
type Story = StoryObj<typeof meta>

/**
 * The dot in every tone, the four interaction states, and a labelled
 * in-context example. The dot is the only thing `tone` changes, so this one
 * grid is the tone-cascade sentinel for the component.
 */
export const AllVariants: Story = {
  render: () => (
    <Flex flexDirection="column" gap={5} padding={4}>
      <Flex alignItems="center" gap={4}>
        {TONES.map((tone) => (
          <VStack gap={3} key={tone}>
            <StatusButton
              aria-label={`Status: ${tone}`}
              icon={CircleIcon}
              tone={tone}
              tooltipProps={null}
            />
            <Text align="center" muted size={0} as="div" trim={true}>
              {tone}
            </Text>
          </VStack>
        ))}
      </Flex>
      <Flex alignItems="center" gap={4}>
        {STATES.map(({label, props}) => (
          <VStack gap={3} key={label}>
            <Box tone="default" border padding={1} radius={2}>
              <StatusButton
                aria-label={`Publish, ${label}`}
                icon={CircleIcon}
                tone="primary"
                tooltipProps={null}
                {...props}
              />
            </Box>
            <Text align="center" muted size={0} as="div" trim={true}>
              {label}
            </Text>
          </VStack>
        ))}
      </Flex>
      <Box tone="default" padding={2} radius={2} shadow={1} maxWidth="420px">
        <Flex alignItems="center" gap={3} paddingLeft={2}>
          <Box flexBasis="0%" flexGrow={1}>
            <VStack gap={2}>
              <Text size={1} truncate={1} weight="medium" as="div" trim={true}>
                Anna Karenina
              </Text>
              <Text muted size={0} as="div" trim={true}>
                Draft · edited just now
              </Text>
            </VStack>
          </Box>
          <StatusButton
            aria-label="Anna Karenina, 2 validation warnings"
            icon={WarningOutlineIcon}
            text="Publish"
            tone="caution"
          />
        </Flex>
      </Box>
    </Flex>
  ),
}
