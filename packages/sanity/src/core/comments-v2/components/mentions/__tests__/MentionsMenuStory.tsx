import {Card} from '@sanity/ui'
import {Text, VStack} from 'ui5'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {type UserWithPermission} from '../../../../hooks/useUserListWithPermissions'
import {commentsUsEnglishLocaleBundle} from '../../../i18n'
import {MentionsMenu} from '../MentionsMenu'
import {MentionsMenuItem} from '../MentionsMenuItem'

const NOOP = () => undefined

// `doug` is primed in the mock user store from TestWrapper's current user, so
// the row renders the display name without a request. Any other id stays on
// the TextSkeleton path and is omitted.
const DOUG: UserWithPermission = {
  id: 'doug',
  displayName: 'Doug',
  email: 'doug@sanity.io',
  granted: true,
}

const DOUG_UNAUTHORIZED: UserWithPermission = {...DOUG, granted: false}

/**
 * Chromatic sentinel for the comments-v2 mentions menu after the ui5 Box/Flex
 * migration. Empty copy uses Box padding; populated rows are MentionsMenuItem
 * (avatar + truncated name, plus the unauthorized Badge). `doug` is the mock
 * workspace user so useUser resolves without a skeleton. Copy is
 * locale-fixture only.
 */
export function MentionsMenuStory() {
  return (
    <TestWrapper i18nBundles={[commentsUsEnglishLocaleBundle]} schemaTypes={[]}>
      <Card padding={4} style={{maxWidth: 280}}>
        <VStack gap={5}>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              no users
            </Text>
            <MentionsMenu loading={false} onSelect={NOOP} options={[]} />
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              granted
            </Text>
            <MentionsMenuItem user={DOUG} onSelect={NOOP} />
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              unauthorized
            </Text>
            <MentionsMenuItem user={DOUG_UNAUTHORIZED} onSelect={NOOP} />
          </VStack>
        </VStack>
      </Card>
    </TestWrapper>
  )
}
