import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {ChevronRightIcon} from '@sanity/icons/ChevronRight'
import {EarthGlobeIcon} from '@sanity/icons/EarthGlobe'
import {type Meta, type StoryObj} from '@storybook/react-vite'

import {StudioCard} from '../../../../../astryx'
import {WorkspacePreview} from '../WorkspacePreview'

/**
 * Chromatic sentinel for the workspace preview row after the ui5 Box/Flex
 * migration, mirroring its two production callers: the login-screen header
 * (`WorkspaceAuth`: icon / title / subtitle) and the workspace auth card
 * (`WorkspaceAuthCard`: chevron `iconRight` plus `state`). The signed-out
 * label sits in a `Box paddingLeft={1}` next to the `Flex paddingLeft={3}
 * paddingRight={2}` chevron slot — the padding pairing this locks. Titles
 * are fixtures (no live workspace names); the transient loading state is
 * skipped.
 */
const meta = {
  title: 'Studio/Workspace Preview',
  component: WorkspacePreview,
} satisfies Meta<typeof WorkspacePreview>

export default meta
type Story = StoryObj<typeof meta>

export const States: Story = {
  args: {title: 'Production'},
  render: () => (
    <StudioCard padding={4} style={{maxWidth: 360}}>
      <VStack gap={8}>
        <VStack gap={2}>
          <Text as="div" color="secondary" hasCapsize type="label">
            login header (icon, title, subtitle)
          </Text>
          <WorkspacePreview icon={EarthGlobeIcon} title="Production" subtitle="blog" />
        </VStack>
        <VStack gap={2}>
          <Text as="div" color="secondary" hasCapsize type="label">
            auth card, logged in (chevron)
          </Text>
          <WorkspacePreview
            icon={EarthGlobeIcon}
            iconRight={ChevronRightIcon}
            state="logged-in"
            subtitle="blog"
            title="Production"
          />
        </VStack>
        <VStack gap={2}>
          <Text as="div" color="secondary" hasCapsize type="label">
            auth card, signed out (label + chevron)
          </Text>
          <WorkspacePreview
            icon={EarthGlobeIcon}
            iconRight={ChevronRightIcon}
            state="logged-out"
            title="Staging"
          />
        </VStack>
      </VStack>
    </StudioCard>
  ),
}
