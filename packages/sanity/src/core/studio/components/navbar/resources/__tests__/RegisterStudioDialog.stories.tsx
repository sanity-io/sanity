import {type Meta, type StoryObj} from '@storybook/react-vite'
import {WorkspacesContext} from 'sanity/_singletons'

import {TestWrapper} from '../../../../../../../test/browser/TestWrapper'
import {createWorkspaceSummaries} from '../../__tests__/workspaceSummaryFixtures'
import {RegisterStudioDialog} from '../RegisterStudioDialog'

const WORKSPACES = createWorkspaceSummaries([
  {name: 'studio', title: 'Test Studio', projectId: 'test', dataset: 'test'},
])

/**
 * The dialog the help menu's "Register studio" item opens: the command that deploys the studio,
 * filled in with the address it's served from. That address starts with the page's origin, which
 * differs between Storybook hosts, so Chromatic doesn't snapshot it. The CORS origin error
 * screen's stories cover the command block.
 */
const meta = {
  title: 'Studio/Register Studio Dialog',
  component: RegisterStudioDialog,
  args: {onClose: () => null},
  decorators: [
    (Story) => (
      <TestWrapper schemaTypes={[]}>
        <WorkspacesContext.Provider value={WORKSPACES}>
          <Story />
        </WorkspacesContext.Provider>
      </TestWrapper>
    ),
  ],
  parameters: {chromatic: {disableSnapshot: true}},
} satisfies Meta<typeof RegisterStudioDialog>

export default meta
type Story = StoryObj<typeof meta>

/** A single-workspace studio served under `/studio`. */
export const Default: Story = {}
