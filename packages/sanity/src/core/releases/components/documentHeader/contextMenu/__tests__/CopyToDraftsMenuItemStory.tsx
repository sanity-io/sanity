import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {type SchemaTypeDefinition} from '@sanity/types'

import {TestWrapper} from '../../../../../../../test/browser/TestWrapper'
import {Menu} from '../../../../../../ui-components/menu/Menu'
import {StudioCard} from '../../../../../astryx'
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
      <StudioCard padding={4} style={{maxWidth: 320}}>
        <VStack gap={2}>
          <Text as="div" hasCapsize type="supporting" weight="medium" color="secondary">
            copy version to drafts
          </Text>
          <StudioCard padding={1} radius={2} shadow={2}>
            <Menu>
              <CopyToDraftsMenuItem
                documentType="article"
                fromRelease="rActive"
                onClick={() => Promise.resolve()}
              />
            </Menu>
          </StudioCard>
        </VStack>
      </StudioCard>
    </TestWrapper>
  )
}
