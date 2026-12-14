import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {type AssetSource} from '@sanity/types'
import {useCallback} from 'react'
import {isValidElementType} from 'react-is'

import {Button} from '../../../../../ui-components/button/Button'
import {Dialog} from '../../../../../ui-components/dialog/Dialog'
import {useGlobalKeyDown} from '../../../../astryx'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {getAssetSourceDisplayName, getAssetSourcesWithUpload} from './assetSourceUtils'

const ICON_STYLE = {fontSize: '2rem'}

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
        <Text as="div" hasCapsize hasTruncateTooltip={false} maxLines={1} type="label">
          {text}
        </Text>
      }
      width={1}
      bodyHeight="stretch"
    >
      <VStack padding={2}>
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
                <HStack align="center">
                  {isValidElementType(Icon) && <Icon style={ICON_STYLE} />}
                  <div>
                    <Text as="div" color="inherit" hasCapsize type="body">
                      {getAssetSourceDisplayName(assetSource, t)}
                    </Text>
                  </div>
                </HStack>
              </Button>
            )
          })}
        </VStack>
      </VStack>
    </Dialog>
  )
}
