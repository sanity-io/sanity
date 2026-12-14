import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {type Meta, type StoryObj} from '@storybook/react-vite'

import {StudioCard} from '../../astryx'
import {BetaBadge} from '../BetaBadge'

const LABELS = ['Beta', 'Alpha', 'New', 'Experimental']
const FONT_SIZES = [0, 1, 2, 3]

/**
 * The marker for a feature that has shipped but is not yet stable. A
 * `@sanity/ui` `Badge` with `tone="primary"` and `radius={2}` locked in and
 * `children` defaulting to "Beta"; `tone` and `mode` are deliberately omitted
 * from its props so every experimental marker in the studio looks the same.
 * `fontSize` is the only dial.
 */
const meta = {
  title: 'Studio/Beta Badge',
  component: BetaBadge,
  args: {fontSize: 1},
} satisfies Meta<typeof BetaBadge>

export default meta
type Story = StoryObj<typeof meta>

/**
 * The default label, alternate labels, the font-size scale, and the badge
 * trailing a feature name as it appears in navigation and headers.
 */
export const AllVariants: Story = {
  render: () => (
    <VStack gap={8} padding={5}>
      <HStack align="center" gap={3}>
        {LABELS.map((label) => (
          <BetaBadge key={label}>{label}</BetaBadge>
        ))}
      </HStack>
      <HStack align="center" gap={3}>
        {FONT_SIZES.map((fontSize) => (
          <VStack gap={3} key={fontSize} style={{textAlign: 'center'}}>
            <BetaBadge fontSize={fontSize} />
            <Text as="div" type="supporting" size="xsm" color="secondary" hasCapsize>
              fontSize {fontSize}
            </Text>
          </VStack>
        ))}
      </HStack>
      <StudioCard padding={3} radius={2} shadow={1} style={{maxWidth: 320}}>
        <HStack gap={2} wrap="wrap">
          <Text as="div" type="label" color="inherit" hasCapsize>
            Content Releases
          </Text>
          <BetaBadge />
        </HStack>
      </StudioCard>
    </VStack>
  ),
}
