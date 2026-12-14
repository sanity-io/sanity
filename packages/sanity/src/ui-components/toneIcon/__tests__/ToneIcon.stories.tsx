import {InfoOutlineIcon} from '@sanity/icons/InfoOutline'
import {Badge, Box, Flex, Icon, Text} from '@sanity/ui'
import {type Meta, type StoryObj} from '@storybook/react-vite'
import {type CSSProperties} from 'react'

import {type BadgeTone} from '../../tones/tones'
import {ToneIcon} from '../ToneIcon'

const TONES: BadgeTone[] = ['default', 'primary', 'positive', 'caution', 'critical']

/**
 * `default` is v5's untoned badge. v5 has no `primary` badge: it takes the studio's v4 badge
 * colours, which the tone bridge in `tones/cardVars.ts` keeps, from the properties the badge
 * paints with.
 */
function badgeTone(tone: BadgeTone) {
  if (tone === 'default') return {}
  if (tone === 'primary') {
    return {
      style: {
        '--sui-badge-background': 'var(--card-badge-primary-bg-color)',
        '--sui-badge-color': 'var(--card-badge-primary-fg-color)',
      } as CSSProperties,
    }
  }
  return {tone}
}

/**
 * The studio's `ui-components` ToneIcon, which colors an icon via the
 * `--card-badge-*-icon-color` CSS custom properties. Tone-related coverage is
 * prioritized for the ui5 migration since these variables cascade from the
 * tone's surface.
 */
const meta = {
  title: 'UI Components/Tone Icon',
  component: ToneIcon,
} satisfies Meta<typeof ToneIcon>

export default meta
type Story = StoryObj<typeof meta>

export const AllTones: Story = {
  args: {tone: 'default', icon: InfoOutlineIcon},
  render: () => (
    <Box padding={4} tone="default">
      <Flex gap={4}>
        {TONES.map((tone) => (
          <Flex key={tone} alignItems="center" flexDirection="column" gap={2}>
            <Badge {...badgeTone(tone)}>
              <Icon
                size={1}
                icon={<ToneIcon icon={InfoOutlineIcon} tone={tone} />}
                style={{margin: '-0.375rem'}}
              />
            </Badge>
            <Text muted size={0} as="div" trim={true}>
              {tone}
            </Text>
          </Flex>
        ))}
      </Flex>
    </Box>
  ),
}
