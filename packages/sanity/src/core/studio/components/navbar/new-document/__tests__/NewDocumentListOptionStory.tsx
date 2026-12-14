import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {DocumentIcon} from '@sanity/icons/Document'
import noop from 'lodash-es/noop.js'

import {TestWrapper} from '../../../../../../../test/browser/TestWrapper'
import {StudioCard} from '../../../../../astryx'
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
 * pair Box icon gutters with Card padding — a mix TypeScript will not
 * catch. Titles are fixtures (no live templates). `currentUser` only feeds
 * the insufficient-permissions tooltip, which never opens in a snapshot.
 */
export function NewDocumentListOptionStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <StudioCard padding={4} style={{maxWidth: 360}}>
        <VStack gap={8}>
          <VStack gap={2}>
            <Text as="div" color="secondary" hasCapsize type="label">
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
            <Text as="div" color="secondary" hasCapsize type="label">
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
            <Text as="div" color="secondary" hasCapsize type="label">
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
      </StudioCard>
    </TestWrapper>
  )
}
