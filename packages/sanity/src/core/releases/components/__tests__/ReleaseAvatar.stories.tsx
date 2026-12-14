import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {type Meta, type StoryObj} from '@storybook/react-vite'

import {type StateTone} from '../../../../ui-components/_shared/tones'
import {StudioCard} from '../../../astryx'
import {
  activeASAPRelease,
  activeCardinalityOneRelease,
  activeScheduledRelease,
  activeUndecidedRelease,
} from '../../__fixtures__/release.fixture'
import {StatusItem} from '../../tool/components/StatusItem'
import {ReleaseAvatar} from '../ReleaseAvatar'

const TONES: StateTone[] = ['default', 'primary', 'positive', 'caution', 'critical']

/**
 * Chromatic sentinel for the padding and badge-tone icon colors on ReleaseAvatar / StatusItem.
 * Icon color comes from the theme's `--sanity-color-badge-*-icon` tokens.
 */
const meta = {
  title: 'Releases/Release Avatar',
  component: ReleaseAvatar,
} satisfies Meta<typeof ReleaseAvatar>

export default meta
type Story = StoryObj<typeof meta>

export const AllVariants: Story = {
  args: {releaseType: 'asap'},
  render: () => (
    <StudioCard padding={4}>
      <VStack gap={8}>
        <VStack gap={2}>
          <Text as="div" hasCapsize type="supporting" weight="medium" color="secondary">
            by releaseType
          </Text>
          <HStack align="center" gap={3}>
            <ReleaseAvatar releaseType="asap" />
            <ReleaseAvatar releaseType="scheduled" />
            <ReleaseAvatar releaseType="undecided" />
          </HStack>
        </VStack>
        <VStack gap={2}>
          <Text as="div" hasCapsize type="supporting" weight="medium" color="secondary">
            by release document
          </Text>
          <HStack align="center" gap={3}>
            <ReleaseAvatar release={activeASAPRelease} />
            <ReleaseAvatar release={activeScheduledRelease} />
            <ReleaseAvatar release={activeUndecidedRelease} />
            <ReleaseAvatar release={activeCardinalityOneRelease} />
            <ReleaseAvatar release="drafts" />
          </HStack>
        </VStack>
        <VStack gap={2}>
          <Text as="div" hasCapsize type="supporting" weight="medium" color="secondary">
            by tone
          </Text>
          <HStack align="center" gap={3}>
            {TONES.map((tone) => (
              // oxlint-disable-next-line no-deprecated -- deprecated tone path is still rendered in production
              <ReleaseAvatar key={tone} tone={tone} />
            ))}
          </HStack>
        </VStack>
        <VStack gap={2}>
          <Text as="div" hasCapsize type="supporting" weight="medium" color="secondary">
            StatusItem
          </Text>
          <VStack gap={2} style={{maxWidth: 280}}>
            <StatusItem avatar={<ReleaseAvatar padding={2} releaseType="asap" />} text="ASAP" />
            <StatusItem text="No avatar" />
          </VStack>
        </VStack>
      </VStack>
    </StudioCard>
  ),
}
