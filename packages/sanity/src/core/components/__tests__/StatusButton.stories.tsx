import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {CircleIcon} from '@sanity/icons/Circle'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import {type Meta, type StoryObj} from '@storybook/react-vite'

import {type StateTone} from '../../../ui-components/_shared/tones'
import {StudioCard} from '../../astryx'
import {StatusButton} from '../StatusButton'

// The tones the status dot is tinted with, via `--card-badge-<tone>-dot-color`.
const TONES: StateTone[] = ['default', 'primary', 'positive', 'caution', 'critical']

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
    <VStack gap={8} padding={5}>
      <HStack align="center" gap={5}>
        {TONES.map((tone) => (
          <VStack gap={3} key={tone}>
            <StatusButton
              aria-label={`Status: ${tone}`}
              icon={CircleIcon}
              tone={tone}
              tooltipProps={null}
            />
            <Text
              as="div"
              type="supporting"
              size="xsm"
              color="secondary"
              hasCapsize
              justify="center"
            >
              {tone}
            </Text>
          </VStack>
        ))}
      </HStack>
      <HStack align="center" gap={5}>
        {STATES.map(({label, props}) => (
          <VStack gap={3} key={label}>
            <StudioCard border padding={1} radius={2}>
              <StatusButton
                aria-label={`Publish, ${label}`}
                icon={CircleIcon}
                tone="primary"
                tooltipProps={null}
                {...props}
              />
            </StudioCard>
            <Text
              as="div"
              type="supporting"
              size="xsm"
              color="secondary"
              hasCapsize
              justify="center"
            >
              {label}
            </Text>
          </VStack>
        ))}
      </HStack>
      <StudioCard padding={2} radius={2} shadow={1} style={{maxWidth: 420}}>
        <HStack align="center" gap={3} paddingInlineStart={2}>
          <VStack gap={2} style={{flex: 1}}>
            <Text
              as="div"
              type="label"
              color="inherit"
              hasCapsize
              maxLines={1}
              hasTruncateTooltip={false}
            >
              Anna Karenina
            </Text>
            <Text as="div" type="supporting" size="xsm" color="secondary" hasCapsize>
              Draft · edited just now
            </Text>
          </VStack>
          <StatusButton
            aria-label="Anna Karenina, 2 validation warnings"
            icon={WarningOutlineIcon}
            text="Publish"
            tone="caution"
          />
        </HStack>
      </StudioCard>
    </VStack>
  ),
}
