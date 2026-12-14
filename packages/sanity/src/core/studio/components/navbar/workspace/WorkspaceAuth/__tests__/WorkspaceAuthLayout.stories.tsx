import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {EarthGlobeIcon} from '@sanity/icons/EarthGlobe'
import {type Meta, type StoryObj} from '@storybook/react-vite'

import {StudioCard} from '../../../../../../astryx'
import {WorkspacePreview} from '../../WorkspacePreview'
import {Layout} from '../Layout'

const BODY = (
  <StudioCard padding={4}>
    <Text as="div" color="primary" hasCapsize type="supporting">
      Sign in to continue
    </Text>
  </StudioCard>
)

const FOOTER = (
  <StudioCard padding={3} tone="transparent">
    <Text as="div" hasCapsize type="supporting">
      Choose another workspace
    </Text>
  </StudioCard>
)

// The login screen (WorkspaceAuth) passes the workspace preview as a node
// header; this is the `typeof header === 'object'` Box branch.
const NODE_HEADER = (
  <VStack padding={3}>
    <WorkspacePreview icon={EarthGlobeIcon} title="Production" subtitle="blog" />
  </VStack>
)

/**
 * Chromatic sentinel for workspace login chrome after the ui5 Box
 * migration, mirroring both production callers: the workspace chooser
 * (string header, footer) and the login screen (node header with
 * WorkspacePreview). Header kind changes the Box padding and the borderTop
 * seam on the body Card; the footer slot does the same at the bottom. Copy
 * is a fixture (no live workspace titles, no timestamps).
 */
const meta = {
  title: 'Studio/Workspace Auth Layout',
  component: Layout,
} satisfies Meta<typeof Layout>

export default meta
type Story = StoryObj<typeof meta>

export const States: Story = {
  args: {header: 'Production', children: BODY},
  render: () => (
    <StudioCard padding={4} style={{maxWidth: 420}}>
      <VStack gap={8}>
        <VStack gap={2}>
          <Text as="div" color="secondary" hasCapsize type="label">
            string header
          </Text>
          <Layout header="Production">{BODY}</Layout>
        </VStack>
        <VStack gap={2}>
          <Text as="div" color="secondary" hasCapsize type="label">
            string header and footer (workspace chooser)
          </Text>
          <Layout footer={FOOTER} header="Staging">
            {BODY}
          </Layout>
        </VStack>
        <VStack gap={2}>
          <Text as="div" color="secondary" hasCapsize type="label">
            node header (login screen)
          </Text>
          <Layout header={NODE_HEADER}>{BODY}</Layout>
        </VStack>
      </VStack>
    </StudioCard>
  ),
}
