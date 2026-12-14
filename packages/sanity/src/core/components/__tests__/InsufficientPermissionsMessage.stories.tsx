import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {type CurrentUser} from '@sanity/types'
import {type Meta, type StoryObj} from '@storybook/react-vite'

import {TestWrapper} from '../../../../test/browser/TestWrapper'
import {StudioCard} from '../../astryx'
import {
  InsufficientPermissionsMessage,
  type InsufficientPermissionsMessageProps,
} from '../InsufficientPermissionsMessage'
import {InsufficientPermissionsMessageStory} from './InsufficientPermissionsMessageStory'

const editor: CurrentUser = {
  id: 'jane',
  name: 'Jane Editor',
  email: 'jane@example.com',
  // oxlint-disable-next-line no-deprecated -- `CurrentUser.role` is deprecated; use `roles`
  role: 'editor',
  roles: [{name: 'editor', title: 'Editor'}],
}

const CONTEXTS: InsufficientPermissionsMessageProps['context'][] = [
  'publish-document',
  'unpublish-document',
  'delete-document',
  'discard-changes',
  'duplicate-document',
  'create-new-reference',
  'create-document',
  'create-document-type',
  'create-any-document',
]

/**
 * The access-denied panel shown when the current user lacks the grant for an
 * action. It pairs the access-denied icon with a localized explanation keyed
 * by `context` (the attempted action) and a list-formatted rendering of the
 * roles the user does hold. Rendered inside `TestWrapper` for the studio i18n
 * and list formatting it resolves through.
 */
const meta = {
  title: 'Studio/Insufficient Permissions Message',
  component: InsufficientPermissionsMessageStory,
} satisfies Meta<typeof InsufficientPermissionsMessageStory>

export default meta
type Story = StoryObj<typeof meta>

/**
 * Reuses the in-package harness: Box padding and role-list copy on the
 * permissions-denied message after the ui5 Box migration.
 */
export const States: Story = {}

/**
 * Every `context` variant for one single-role user: only the explanation line
 * changes between them.
 */
export const AllContexts: Story = {
  render: () => (
    <TestWrapper schemaTypes={[]}>
      <HStack gap={5} wrap="wrap">
        {CONTEXTS.map((context) => (
          <StudioCard key={context} padding={4} radius={2} shadow={1} style={{width: 300}}>
            <VStack gap={3}>
              <Text
                as="div"
                type="supporting"
                size="xsm"
                weight="medium"
                color="secondary"
                hasCapsize
              >
                {context}
              </Text>
              <InsufficientPermissionsMessage context={context} currentUser={editor} />
            </VStack>
          </StudioCard>
        ))}
      </HStack>
    </TestWrapper>
  ),
}
