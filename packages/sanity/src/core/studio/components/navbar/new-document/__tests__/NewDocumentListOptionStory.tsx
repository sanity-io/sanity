import {DocumentIcon} from '@sanity/icons/Document'
import {Box, Text, VStack} from '@sanity/ui'
import noop from 'lodash-es/noop.js'

import {TestWrapper} from '../../../../../../../test/browser/TestWrapper'
import {NewDocumentListOption} from '../NewDocumentListOption'
import {type NewDocumentOption} from '../types'

const AUTHOR_OPTION: NewDocumentOption = {
  hasPermission: true,
  icon: DocumentIcon,
  id: 'author',
  schemaType: 'author',
  templateId: 'author',
  title: 'Author',
  type: 'initialValueTemplateItem',
}

const DISABLED_OPTION: NewDocumentOption = {
  ...AUTHOR_OPTION,
  hasPermission: false,
  id: 'article',
  schemaType: 'article',
  templateId: 'article',
  title: 'Article',
}

/**
 * Chromatic sentinel for new-document list rows after the ui5 Box
 * migration. Inline vs default padding and permitted vs disabled cards
 * pair Box icon gutters with the card padding — a mix TypeScript will not
 * catch. Titles are fixtures (no live templates). `currentUser` only feeds
 * the insufficient-permissions tooltip, which never opens in a snapshot.
 */
export function NewDocumentListOptionStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <Box maxWidth="360px" padding={4} tone="default">
        <VStack gap={5}>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              default permitted
            </Text>
            <NewDocumentListOption
              currentUser={null}
              onClick={noop}
              option={AUTHOR_OPTION}
              preview="default"
            />
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              inline permitted
            </Text>
            <NewDocumentListOption
              currentUser={null}
              onClick={noop}
              option={AUTHOR_OPTION}
              preview="inline"
            />
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              inline disabled
            </Text>
            <NewDocumentListOption
              currentUser={null}
              onClick={noop}
              option={DISABLED_OPTION}
              preview="inline"
            />
          </VStack>
        </VStack>
      </Box>
    </TestWrapper>
  )
}
