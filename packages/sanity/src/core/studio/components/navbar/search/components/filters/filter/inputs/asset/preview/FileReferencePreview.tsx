import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Skeleton} from '@astryxdesign/core/Skeleton'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {BinaryDocumentIcon} from '@sanity/icons/BinaryDocument'
import {type FileAsset, type ReferenceValue} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {useCallback} from 'react'

import {StudioCard} from '../../../../../../../../../../astryx'
import {
  iconSizeStyles,
  mutedStyles,
} from '../../../../../../../../../../form/inputs/arrays/common/typography'
import {formatBytes} from '../../../../../../../../../../form/inputs/common/helper'
import {observeFileAsset} from '../../../../../../../../../../form/studio/inputs/client-adapters/assets'
import {WithReferencedAsset} from '../../../../../../../../../../form/utils/WithReferencedAsset'
import {useDocumentPreviewStore} from '../../../../../../../../../../store/datastores'

const styles = stylex.create({
  info: {
    flexBasis: '0%',
    flexGrow: 1,
    marginInlineStart: primitives['--sanity-space-3'],
    minWidth: 0,
  },
  iconBox: {
    display: 'block',
  },
  fill: {
    width: '100%',
  },
})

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
    <StudioCard padding={2} shadow={1}>
      <HStack align="center" justify="between">
        <StudioCard padding={3} radius={1} shadow={1} tone="transparent">
          <Icon icon={BinaryDocumentIcon} xstyle={[iconSizeStyles.size2, styles.iconBox]} />
        </StudioCard>
        <VStack gap={2} xstyle={styles.info}>
          <Text
            as="div"
            hasCapsize
            hasTruncateTooltip={false}
            maxLines={1}
            type="label"
            xstyle={mutedStyles.text}
          >
            {asset?.originalFilename || asset._id}
          </Text>
          <Text as="div" hasCapsize type="supporting" xstyle={mutedStyles.text}>
            {formatBytes(asset.size)}
          </Text>
        </VStack>
      </HStack>
    </StudioCard>
  )
}

function FileSkeleton() {
  return (
    <StudioCard padding={2} shadow={1}>
      <HStack align="center" justify="start">
        <StudioCard padding={3} radius={1} shadow={1} tone="transparent">
          <Icon icon={BinaryDocumentIcon} xstyle={[iconSizeStyles.size2, styles.iconBox]} />
        </StudioCard>
        <VStack gap={2} xstyle={styles.info}>
          <Skeleton height={16} radius={1} width="100%" />
          <Skeleton height={16} radius={1} width="100%" />
        </VStack>
      </HStack>
    </StudioCard>
  )
}
