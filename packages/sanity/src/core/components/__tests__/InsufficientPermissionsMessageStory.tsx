import {type CurrentUser} from '@sanity/types'
import {Box, Text, VStack} from '@sanity/ui'

import {TestWrapper} from '../../../../test/browser/TestWrapper'
import {InsufficientPermissionsMessage} from '../InsufficientPermissionsMessage'

const EDITOR: CurrentUser = {
  id: 'pabc123',
  email: 'ada@example.com',
  name: 'Ada Lovelace',
  // oxlint-disable-next-line no-deprecated -- CurrentUser still requires the legacy role field
  role: 'editor',
  roles: [{name: 'editor', title: 'Editor'}],
}

const MULTI_ROLE: CurrentUser = {
  ...EDITOR,
  roles: [
    {name: 'editor', title: 'Editor'},
    {name: 'contributor', title: 'Contributor'},
  ],
}

/**
 * Chromatic sentinel for ui5 Box padding on the permissions-denied copy used
 * by document actions, create buttons, and reference create. Role titles are
 * fixtures (no live user). Shared with the co-located Storybook CSF file.
 */
export function InsufficientPermissionsMessageStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <Box tone="default" padding={4} maxWidth="420px">
        <VStack gap={5}>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              no roles
            </Text>
            <InsufficientPermissionsMessage context="create-any-document" />
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              single role
            </Text>
            <InsufficientPermissionsMessage context="publish-document" currentUser={EDITOR} />
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              multiple roles
            </Text>
            <InsufficientPermissionsMessage context="delete-document" currentUser={MULTI_ROLE} />
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              create reference
            </Text>
            <InsufficientPermissionsMessage context="create-new-reference" currentUser={EDITOR} />
          </VStack>
        </VStack>
      </Box>
    </TestWrapper>
  )
}
