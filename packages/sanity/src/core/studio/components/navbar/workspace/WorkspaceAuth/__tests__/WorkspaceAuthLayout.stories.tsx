import {EarthGlobeIcon} from '@sanity/icons/EarthGlobe'
import {Text, Box, VStack} from '@sanity/ui'
import {type Meta, type StoryObj} from '@storybook/react-vite'

import {toneProps} from '../../../../../../../ui-components/tones/tones'
import {WorkspacePreview} from '../../WorkspacePreview'
import {Layout} from '../Layout'

const BODY = (
  <Box padding={4}>
    <Text size={1} as="div" trim={true}>
      Sign in to continue
    </Text>
  </Box>
)

const FOOTER = (
  <Box padding={3} {...toneProps('transparent')}>
    <Text muted size={1} as="div" trim={true}>
      Choose another workspace
    </Text>
  </Box>
)

// The login screen (WorkspaceAuth) passes the workspace preview as a node
// header; this is the `typeof header === 'object'` Box branch.
const NODE_HEADER = (
  <Box padding={3}>
    <WorkspacePreview icon={EarthGlobeIcon} title="Production" subtitle="blog" />
  </Box>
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
    <Box maxWidth="420px" padding={4} tone="default">
      <VStack gap={5}>
        <VStack gap={2}>
          <Text muted size={1} weight="medium" as="div" trim={true}>
            string header
          </Text>
          <Layout header="Production">{BODY}</Layout>
        </VStack>
        <VStack gap={2}>
          <Text muted size={1} weight="medium" as="div" trim={true}>
            string header and footer (workspace chooser)
          </Text>
          <Layout footer={FOOTER} header="Staging">
            {BODY}
          </Layout>
        </VStack>
        <VStack gap={2}>
          <Text muted size={1} weight="medium" as="div" trim={true}>
            node header (login screen)
          </Text>
          <Layout header={NODE_HEADER}>{BODY}</Layout>
        </VStack>
      </VStack>
    </Box>
  ),
}
