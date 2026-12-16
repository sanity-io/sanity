import {type CurrentUser} from '@sanity/types'
import {Card} from '@sanity/ui'
import {AddonDatasetContext} from 'sanity/_singletons'
import {Text, Flex, VStack} from 'ui5'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {type UserListWithPermissionsHookValue} from '../../../../hooks/useUserListWithPermissions'
import {type AddonDatasetContextValue} from '../../../../studio/addonDataset/types'
import {commentsUsEnglishLocaleBundle} from '../../../i18n'
import {CommentsFieldButton} from '../CommentsFieldButton'

const NOOP = () => undefined

const CURRENT_USER: CurrentUser = {
  email: 'ada@example.com',
  id: 'ada',
  name: 'Ada Lovelace',
  // oxlint-disable-next-line no-deprecated -- CurrentUser still requires the singular role
  role: '',
  roles: [],
  profileImage: '',
  provider: '',
}

const MENTION_OPTIONS: UserListWithPermissionsHookValue = {
  data: [],
  error: null,
  loading: false,
}

const ADDON_DATASET: AddonDatasetContextValue = {
  client: null,
  isCreatingDataset: false,
  createAddonDataset: () => Promise.resolve(null),
  ready: true,
  error: null,
}

/**
 * Chromatic sentinel for the comments-v1 field-count control after the panda
 * content-stack class and ui5 Flex / Icon / Text migration: 1, 5, and the 9+
 * overflow. The empty add button is omitted — that path mounts CommentInput
 * inside a closed Popover. Tooltips stay closed. Copy is locale-fixture only.
 */
export function CommentsFieldButtonStory() {
  return (
    <TestWrapper i18nBundles={[commentsUsEnglishLocaleBundle]} schemaTypes={[]}>
      <AddonDatasetContext value={ADDON_DATASET}>
        <Card padding={4} style={{maxWidth: 360}}>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              has comments
            </Text>
            <Flex alignItems="center" gap={3}>
              <CommentsFieldButton
                count={1}
                currentUser={CURRENT_USER}
                fieldTitle="Title"
                isCreatingDataset={false}
                mentionOptions={MENTION_OPTIONS}
                onChange={NOOP}
                onClose={NOOP}
                onCommentAdd={NOOP}
                onDiscard={NOOP}
                open={false}
                value={null}
              />
              <CommentsFieldButton
                count={5}
                currentUser={CURRENT_USER}
                fieldTitle="Title"
                isCreatingDataset={false}
                mentionOptions={MENTION_OPTIONS}
                onChange={NOOP}
                onClose={NOOP}
                onCommentAdd={NOOP}
                onDiscard={NOOP}
                open={false}
                value={null}
              />
              <CommentsFieldButton
                count={12}
                currentUser={CURRENT_USER}
                fieldTitle="Title"
                isCreatingDataset={false}
                mentionOptions={MENTION_OPTIONS}
                onChange={NOOP}
                onClose={NOOP}
                onCommentAdd={NOOP}
                onDiscard={NOOP}
                open={false}
                value={null}
              />
            </Flex>
          </VStack>
        </Card>
      </AddonDatasetContext>
    </TestWrapper>
  )
}
