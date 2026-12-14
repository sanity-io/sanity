import {Badge, Box, Grid, Text, VStack} from '@sanity/ui'
import {type Meta, type StoryObj} from '@storybook/react-vite'

import {SelectableCard} from '../selectableCard/SelectableCard'
import {type CardTone, toneProps} from '../tones/tones'

const TONES: CardTone[] = [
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
 * Tone sentinel for the surfaces that replace `@sanity/ui` 4's `Card`: a `Box` in each tone, and a
 * `SelectableCard` in each tone, once resting and once selected. Surfaces propagate their tone to
 * all nested content through CSS custom properties, so regressions here cascade everywhere, which
 * is why card/tone coverage is prioritized during the ui5 migration.
 */
const meta = {
  title: 'Sanity UI/Card Tones',
  component: Box,
} satisfies Meta<typeof Box>

export default meta
type Story = StoryObj<typeof meta>

export const AllTones: Story = {
  render: () => (
    <Grid gap={3} gridTemplateColumns="repeat(2, minmax(0, 1fr))" padding={4}>
      {TONES.map((tone) => (
        <Box key={tone} {...toneProps(tone)} border padding={4} radius={2}>
          <VStack gap={3}>
            <Text weight="medium" as="div" trim={true} style={{color: 'var(--card-fg-color)'}}>
              tone="{tone}"
            </Text>
            <Text muted size={1} as="div" trim={true} style={{color: 'var(--card-muted-fg-color)'}}>
              Nested text inherits the tone via CSS custom properties.
            </Text>
            <Badge>Badge</Badge>
          </VStack>
        </Box>
      ))}
    </Grid>
  ),
}

/**
 * The interactive surface in every tone: resting, selected and disabled. The nested text reads
 * `--card-fg-color` and `--card-muted-fg-color`, which each state sets to its own colours.
 */
export const SelectableTones: Story = {
  render: () => (
    <Grid gap={3} gridTemplateColumns="repeat(3, minmax(0, 1fr))" padding={4}>
      {TONES.flatMap((tone) =>
        [{}, {selected: true}, {disabled: true}].map((state) => (
          <SelectableCard
            key={`${tone}-${Object.keys(state).join('')}`}
            border
            padding={3}
            radius={2}
            tone={tone}
            {...state}
          >
            <VStack gap={2}>
              <Text weight="medium" as="div" trim={true} style={{color: 'var(--card-fg-color)'}}>
                tone="{tone}" {Object.keys(state)[0] ?? 'enabled'}
              </Text>
              <Text
                muted
                size={1}
                as="div"
                trim={true}
                style={{color: 'var(--card-muted-fg-color)'}}
              >
                Muted text follows the state.
              </Text>
            </VStack>
          </SelectableCard>
        )),
      )}
    </Grid>
  ),
}
