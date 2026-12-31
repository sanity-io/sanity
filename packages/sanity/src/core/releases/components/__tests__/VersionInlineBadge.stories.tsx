import {type BadgeTone, Card} from '@sanity/ui'
import {type Meta, type StoryObj} from '@storybook/react-vite'
import {Text, VStack, Flex} from 'ui5'

import {VariantMark} from '../../../variants/components/VariantMark'
import {VersionInlineBadge} from '../VersionInlineBadge'

const TONES: BadgeTone[] = [
  'default',
  'neutral',
  'primary',
  'suggest',
  'positive',
  'caution',
  'critical',
]

/**
 * Chromatic sentinel for version/perspective name chips after the Panda CSS
 * migration: badge-tone tokens, the truncating chip layout, and the variant
 * diamond glyph. Fixture names only.
 */
const meta = {
  title: 'Releases/Version Inline Badge',
  component: VersionInlineBadge,
} satisfies Meta<typeof VersionInlineBadge>

export default meta
type Story = StoryObj<typeof meta>

export const States: Story = {
  args: {children: 'Spring launch'},
  render: () => (
    <Card padding={4} style={{maxWidth: 480}}>
      <VStack gap={5}>
        <VStack gap={2}>
          <Text muted size={1} weight="medium" as="div" trim={true}>
            tones
          </Text>
          <Flex gap={2} style={{flexWrap: 'wrap'}}>
            {TONES.map((tone) => (
              <VersionInlineBadge key={tone} $tone={tone}>
                {tone}
              </VersionInlineBadge>
            ))}
          </Flex>
        </VStack>
        <VStack gap={2}>
          <Text muted size={1} weight="medium" as="div" trim={true}>
            variant diamond
          </Text>
          <VersionInlineBadge
            $tone="suggest"
            icon={<VariantMark size="inline" />}
            data-testid="version-inline-badge-icon"
          >
            EU Store
          </VersionInlineBadge>
        </VStack>
        <VStack gap={2}>
          <Text muted size={1} weight="medium" as="div" trim={true}>
            truncated
          </Text>
          <div style={{maxWidth: 140}}>
            <VersionInlineBadge
              $tone="caution"
              truncate
              data-testid="version-inline-badge-truncate"
            >
              Spring launch with a very long name
            </VersionInlineBadge>
          </div>
        </VStack>
      </VStack>
    </Card>
  ),
}
