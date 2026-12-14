import {type SchemaTypeDefinition} from '@sanity/types'

import {TestWrapper} from '../../../../../../../test/browser/TestWrapper'
import {Button, Card, MenuButton, Text, VStack} from '../../../../../../kit'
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
 * the drafts ReleaseAvatar inside a MenuItem. The menu opens from its button (the story's `play`
 * presses it), as a kit `Menu` is a popup in the top layer. The live-edit / drafts-disabled
 * path renders nothing and is omitted (the CSF `play` asserts the row is
 * present). Grid harness for the co-located Storybook CSF file.
 */
export function CopyToDraftsMenuItemStory() {
  return (
    <TestWrapper schemaTypes={ARTICLE_SCHEMA}>
      <Card padding={4} style={{maxWidth: 320}}>
        <VStack gap={2}>
          <Text muted size={1} weight="medium" as="div" trim={true}>
            copy version to drafts
          </Text>
          <MenuButton
            id="copy-to-drafts-menu"
            button={<Button mode="ghost" text="Open menu" />}
            menu={
              <Menu>
                <CopyToDraftsMenuItem
                  documentType="article"
                  fromRelease="rActive"
                  onClick={() => Promise.resolve()}
                />
              </Menu>
            }
          />
        </VStack>
      </Card>
    </TestWrapper>
  )
}
