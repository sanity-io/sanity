import {Box, Flex, Text, VStack} from '@sanity/ui'
import {type Meta, type StoryObj} from '@storybook/react-vite'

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
    <Flex flexDirection="column" gap={5} padding={4}>
      <Flex alignItems="center" gap={3}>
        {LABELS.map((label) => (
          <BetaBadge key={label}>{label}</BetaBadge>
        ))}
      </Flex>
      <Flex alignItems="center" gap={3}>
        {FONT_SIZES.map((fontSize) => (
          <VStack gap={3} key={fontSize} style={{textAlign: 'center'}}>
            <BetaBadge fontSize={fontSize} />
            <Text muted size={0} as="div" trim={true}>
              fontSize {fontSize}
            </Text>
          </VStack>
        ))}
      </Flex>
      <Box tone="default" padding={3} radius={2} shadow={1} maxWidth="320px">
        <Flex flexWrap="wrap" alignItems="center" gap={2}>
          <Text size={1} weight="medium" as="div" trim={true}>
            Content Releases
          </Text>
          <BetaBadge />
        </Flex>
      </Box>
    </Flex>
  ),
}
