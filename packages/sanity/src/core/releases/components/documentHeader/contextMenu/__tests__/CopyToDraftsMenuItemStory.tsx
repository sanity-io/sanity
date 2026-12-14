import {type SchemaTypeDefinition} from '@sanity/types'
import {Box, Text, VStack} from '@sanity/ui'

import {TestWrapper} from '../../../../../../../test/browser/TestWrapper'
import {Menu} from '../../../../../../ui-components/menu/Menu'
import {CopyToDraftsMenuItem} from '../CopyToDraftsMenuItem'

const ARTICLE_SCHEMA: SchemaTypeDefinition[] = [
  {
    name: 'article',
    title: 'Article',
    type: 'document',
    fields: [{name: 'title', type: 'string'}],
  },
]

/**
 * Chromatic sentinel for the copy-to-drafts menu row: Box padding around
 * the drafts ReleaseAvatar inside a MenuItem. The live-edit / drafts-disabled
 * path renders nothing and is omitted (the CSF `play` asserts the row is
 * present). Grid harness for the co-located Storybook CSF file.
 */
export function CopyToDraftsMenuItemStory() {
  return (
    <TestWrapper schemaTypes={ARTICLE_SCHEMA}>
      <Box tone="default" padding={4} style={{maxWidth: 320}}>
        <VStack gap={2}>
          <Text muted size={1} weight="medium" as="div" trim={true}>
            copy version to drafts
          </Text>
          <Box tone="default" padding={1} radius={2} shadow={2}>
            <Menu>
              <CopyToDraftsMenuItem
                documentType="article"
                fromRelease="rActive"
                onClick={() => Promise.resolve()}
              />
            </Menu>
          </Box>
        </VStack>
      </Box>
    </TestWrapper>
  )
}
