import {type AssetSource} from '@sanity/types'
import {Text, Box, Flex, VStack} from '@sanity/ui'
import {useCallback} from 'react'
import {isValidElementType} from 'react-is'

import {Button} from '../../../../../ui-components/button/Button'
import {Dialog} from '../../../../../ui-components/dialog/Dialog'
import {useGlobalKeyDown} from '../../../../../ui-components/hooks/useGlobalKeyDown'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {getAssetSourceDisplayName, getAssetSourcesWithUpload} from './assetSourceUtils'

interface UploadDestinationPickerProps {
  assetSources: AssetSource[]
  onSelectAssetSource?: (source: AssetSource | null) => void
  onClose?: () => void
  text?: string
}

export function UploadDestinationPicker(props: UploadDestinationPickerProps) {
  const {assetSources, onSelectAssetSource, text, onClose} = props
  const {t} = useTranslation()

  const assetSourcesWithUpload = getAssetSourcesWithUpload(assetSources)

  const handleClick = useCallback(
    (event: React.MouseEvent) => {
      const target = event.currentTarget as HTMLElement
      const sourceName = target.getAttribute('data-asset-source-name') as string
      const assetSource = assetSources.find((source) => source.name === sourceName)
      if (assetSource && onSelectAssetSource) {
        onSelectAssetSource(assetSource)
      }
    },
    [assetSources, onSelectAssetSource],
  )

  useGlobalKeyDown((event) => {
    if (event.key === 'Escape') {
      if (onClose) {
        onClose()
      }
    }
  })

  if (assetSourcesWithUpload.length === 0) {
    return null
  }

  return (
    <Dialog
      onClickOutside={onClose}
      onClose={onClose}
      id="upload-destination-picker"
      header={
        <Text size={1} truncate={1} weight="medium" as="div" trim={true}>
          {text}
        </Text>
      }
      width={1}
      bodyHeight="stretch"
    >
      <Box padding={2}>
        <VStack gap={2}>
          {assetSourcesWithUpload.map((assetSource) => {
            const Icon = assetSource.icon
            return (
              <Button
                key={assetSource.name}
                data-asset-source-name={assetSource.name}
                data-testid={`upload-destination-${assetSource.name}`}
                mode="bleed"
                onClick={handleClick}
                size="large"
                tone="default"
                tooltipProps={null}
              >
                <Flex alignItems="center">
                  {isValidElementType(Icon) && <Icon style={{fontSize: '2rem'}} />}
                  <Box>
                    <Text as="div" trim={true}>
                      {getAssetSourceDisplayName(assetSource, t)}
                    </Text>
                  </Box>
                </Flex>
              </Button>
            )
          })}
        </VStack>
      </Box>
    </Dialog>
  )
}
