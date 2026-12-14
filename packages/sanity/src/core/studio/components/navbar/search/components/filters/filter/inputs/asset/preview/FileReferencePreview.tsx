import {BinaryDocumentIcon} from '@sanity/icons/BinaryDocument'
import {type FileAsset, type ReferenceValue} from '@sanity/types'
import {useCallback} from 'react'

import {Card, Flex, Icon, Text, TextSkeleton} from '../../../../../../../../../../../ui-kit'
import {formatBytes} from '../../../../../../../../../../form/inputs/common/helper'
import {observeFileAsset} from '../../../../../../../../../../form/studio/inputs/client-adapters/assets'
import {WithReferencedAsset} from '../../../../../../../../../../form/utils/WithReferencedAsset'
import {useDocumentPreviewStore} from '../../../../../../../../../../store/datastores'

interface FileReferencePreviewProps {
  reference: ReferenceValue
}

export function FileReferencePreview({reference}: FileReferencePreviewProps) {
  const documentPreviewStore = useDocumentPreviewStore()
  const observeAsset = useCallback(
    (id: string) => observeFileAsset(documentPreviewStore, id),
    [documentPreviewStore],
  )
  return (
    <WithReferencedAsset
      observeAsset={observeAsset}
      reference={reference}
      waitPlaceholder={<FileSkeleton />}
    >
      {(asset) => <FilePreview asset={asset} />}
    </WithReferencedAsset>
  )
}

function FilePreview({asset}: {asset: FileAsset}) {
  // todo: consider replacing with <SanityDefaultPreview>
  return (
    <Card padding={2} shadow={1}>
      <Flex alignItems="center" justifyContent="space-between" flexWrap="nowrap">
        <Card padding={3} radius={1} shadow={1} tone="transparent">
          <Icon icon={BinaryDocumentIcon} style={{margin: '-0.4375rem', display: 'block'}} />
        </Card>
        <Flex flexBasis="0%" flexGrow={1} gap={2} marginLeft={3} flexDirection="column">
          <Text muted size={1} truncate={1} weight="medium" as="div" trim={true}>
            {asset?.originalFilename || asset._id}
          </Text>
          <Text size={1} muted as="div" trim={true}>
            {formatBytes(asset.size)}
          </Text>
        </Flex>
      </Flex>
    </Card>
  )
}

function FileSkeleton() {
  return (
    <Card padding={2} shadow={1}>
      <Flex alignItems="center" justifyContent="flex-start">
        <Card padding={3} radius={1} shadow={1} tone="transparent">
          <Icon icon={BinaryDocumentIcon} style={{margin: '-0.4375rem', display: 'block'}} />
        </Card>
        <Flex flexBasis="0%" flexGrow={1} gap={2} marginLeft={3} flexDirection="column">
          <TextSkeleton animated style={{width: '100%'}} radius={1} />
          <TextSkeleton animated style={{width: '100%'}} radius={1} />
        </Flex>
      </Flex>
    </Card>
  )
}
