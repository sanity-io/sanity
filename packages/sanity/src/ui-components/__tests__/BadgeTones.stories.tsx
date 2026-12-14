import {Badge, Box, Flex, Text, VStack} from '@sanity/ui'
import {type Meta, type StoryObj} from '@storybook/react-vite'

import {badgeToneProps, type BadgeTone} from '../tones/tones'

const TONES: BadgeTone[] = ['default', 'primary', 'positive', 'caution', 'critical']

/**
 * Tone sentinel for `@sanity/ui` 5 Badge. Badges are nested inside cards, menus
 * and banners throughout the studio; explicit tones here catch token/radius
 * regressions the Box story's inherited (untinted) Badge would miss. `default`
 * is v5's `neutral`, and `primary` comes from the studio's `sanity-badge-primary`
 * class through `badgeToneProps`.
 */
const meta = {
  title: 'Sanity UI/Badge Tones',
  component: Badge,
} satisfies Meta<typeof Badge>

export default meta
type Story = StoryObj<typeof meta>

export const AllTones: Story = {
  render: () => (
    <Box padding={4} tone="default">
      <VStack gap={4}>
        <VStack gap={2}>
          <Text muted size={1} weight="medium" as="div" trim={true}>
            regular
          </Text>
          <Flex gap={2} flexWrap="wrap">
            {TONES.map((tone) => (
              <Badge key={tone} {...badgeToneProps(tone)}>
                {tone}
              </Badge>
            ))}
          </Flex>
        </VStack>
        <VStack gap={2}>
          <Text muted size={1} weight="medium" as="div" trim={true}>
            compact (menu badges)
          </Text>
          <Flex gap={2} flexWrap="wrap">
            {TONES.map((tone) => (
              <Badge key={`${tone}-sm`} density="compact" {...badgeToneProps(tone)}>
                {tone}
              </Badge>
            ))}
          </Flex>
        </VStack>
      </VStack>
    </Box>
  ),
}
