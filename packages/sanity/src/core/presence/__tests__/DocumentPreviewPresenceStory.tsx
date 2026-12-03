import {type User} from '@sanity/types'
import {Card} from '@sanity/ui'
import {Text, VStack} from 'ui5'

import {TestWrapper} from '../../../../test/browser/TestWrapper'
import {type DocumentPresence} from '../../store/presence/types'
import {DocumentPreviewPresence} from '../DocumentPreviewPresence'

const ada: User = {id: 'ada', displayName: 'Ada Lovelace', email: 'ada@example.com'}
const grace: User = {id: 'grace', displayName: 'Grace Hopper', email: 'grace@example.com'}
const alan: User = {id: 'alan', displayName: 'Alan Turing', email: 'alan@example.com'}

function presence(user: User): Omit<DocumentPresence, 'path'> {
  return {
    user,
    sessionId: `session-${user.id}`,
    lastActiveAt: '2026-01-01T00:00:00.000Z',
    documentId: 'article-1',
  }
}

const ONE = [presence(ada)]
const TWO = [presence(ada), presence(grace)]
const THREE = [presence(ada), presence(grace), presence(alan)]

/**
 * Chromatic sentinel for the document-preview AvatarStack after the list
 * presence work: one editor, two, the maxLength-2 overflow, the list-row
 * path with no hover tooltip, and Variants-on avatars that drop the
 * native name title. Fixture users only — no user-store fetch. Tooltips
 * stay closed.
 */
export function DocumentPreviewPresenceStory() {
  return (
    <>
      <TestWrapper schemaTypes={[]}>
        <Card padding={4} style={{maxWidth: 420}}>
          <VStack gap={5}>
            <VStack gap={2}>
              <Text muted size={1} weight="medium" as="div" trim={true}>
                one editor
              </Text>
              <DocumentPreviewPresence presence={ONE} />
            </VStack>
            <VStack gap={2}>
              <Text muted size={1} weight="medium" as="div" trim={true}>
                two editors
              </Text>
              <DocumentPreviewPresence presence={TWO} />
            </VStack>
            <VStack gap={2}>
              <Text muted size={1} weight="medium" as="div" trim={true}>
                overflow
              </Text>
              <DocumentPreviewPresence presence={THREE} />
            </VStack>
            <VStack gap={2}>
              <Text muted size={1} weight="medium" as="div" trim={true}>
                list row, tooltip off
              </Text>
              <DocumentPreviewPresence presence={ONE} tooltip={false} />
            </VStack>
          </VStack>
        </Card>
      </TestWrapper>
      <TestWrapper betaFeatures={{variants: {enabled: true}}} schemaTypes={[]}>
        <Card padding={4} paddingTop={0} style={{maxWidth: 420}}>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              variants on
            </Text>
            <DocumentPreviewPresence presence={ONE} />
          </VStack>
        </Card>
      </TestWrapper>
    </>
  )
}
