import {Card} from '@sanity/ui'
import {type ReactNode} from 'react'
import {Text, VStack} from 'ui5'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {commentsUsEnglishLocaleBundle} from '../../../i18n'
import {type CommentStatus, type CommentsUIMode} from '../../../types'
import {CommentsListItemContextMenu} from '../CommentsListItemContextMenu'

const NOOP = () => undefined
const SCHEMA_TYPES: [] = []

function Labelled({caption, children}: {caption: string; children: ReactNode}) {
  return (
    <VStack gap={2}>
      <Text muted size={1} weight="medium" as="div" trim={true}>
        {caption}
      </Text>
      {children}
    </VStack>
  )
}

function ContextMenu(props: {
  canDelete?: boolean
  canEdit?: boolean
  isParent?: boolean
  mode?: CommentsUIMode
  readOnly?: boolean
  status?: CommentStatus
  testId?: string
}) {
  const {
    canDelete = false,
    canEdit = true,
    isParent = true,
    mode = 'default',
    readOnly,
    status = 'open',
    testId,
  } = props

  return (
    <div data-testid={testId}>
      <CommentsListItemContextMenu
        canDelete={canDelete}
        canEdit={canEdit}
        isParent={isParent}
        mode={mode}
        onCopyLink={NOOP}
        onDeleteStart={NOOP}
        onEditStart={NOOP}
        onReactionSelect={NOOP}
        onStatusChange={NOOP}
        readOnly={readOnly}
        status={status}
      />
    </div>
  )
}

/**
 * Chromatic sentinel for the comments-v2 list-item action toolbar after the
 * ui5 Flex migration. Parent open/resolved, reply (no status), read-only,
 * and authorless (delete without edit). Closed tooltips; the authorless
 * menu is opened from the CSF play so Chromatic sees Delete without Edit.
 */
export function CommentsListItemContextMenuStory() {
  return (
    <TestWrapper i18nBundles={[commentsUsEnglishLocaleBundle]} schemaTypes={SCHEMA_TYPES}>
      <Card padding={4} style={{maxWidth: 360, minHeight: 280}}>
        <VStack gap={5}>
          <Labelled caption="parent open">
            <ContextMenu />
          </Labelled>
          <Labelled caption="parent resolved">
            <ContextMenu status="resolved" />
          </Labelled>
          <Labelled caption="reply">
            <ContextMenu isParent={false} />
          </Labelled>
          <Labelled caption="read only">
            <ContextMenu readOnly />
          </Labelled>
          <Labelled caption="authorless (delete, no edit)">
            <ContextMenu canDelete canEdit={false} testId="authorless-comment-actions" />
          </Labelled>
        </VStack>
      </Card>
    </TestWrapper>
  )
}
