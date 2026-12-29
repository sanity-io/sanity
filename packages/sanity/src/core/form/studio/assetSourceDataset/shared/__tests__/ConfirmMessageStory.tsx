import {type Asset} from '@sanity/types'
import {Card} from '@sanity/ui'
import {Text, VStack} from 'ui5'

import {TestWrapper} from '../../../../../../../test/browser/TestWrapper'
import {ConfirmMessage} from '../ConfirmMessage'

const NAMED_FILE = {
  _id: 'file-brief',
  _type: 'sanity.fileAsset',
  originalFilename: 'brief.pdf',
  url: 'https://example.com/brief.pdf',
} as Asset

const UNNAMED_FILE = {
  _id: 'file-unnamed',
  _type: 'sanity.fileAsset',
  url: 'https://example.com/unnamed',
} as Asset

/**
 * Chromatic sentinel for the asset-delete confirm copy after the ui5 Flex/Grid
 * migration: named confirm, named in-use caution card, and unnamed in-use
 * caution. File assets only so the image preview never hits the network.
 * Copy comes from the default studio locale.
 */
export function ConfirmMessageStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <Card padding={4} style={{maxWidth: 520}}>
        <VStack gap={5}>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              confirm named file
            </Text>
            <ConfirmMessage asset={NAMED_FILE} assetType="file" />
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              in use named file
            </Text>
            <ConfirmMessage asset={NAMED_FILE} assetType="file" hasResults />
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              in use unnamed file
            </Text>
            <ConfirmMessage asset={UNNAMED_FILE} assetType="file" hasResults />
          </VStack>
        </VStack>
      </Card>
    </TestWrapper>
  )
}
