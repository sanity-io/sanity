import {type ImageUrlBuilder, type SanityImageSource} from '@sanity/image-url'
import {VStack} from 'ui5'

import {Dialog} from '../../../../../ui-components/dialog/Dialog'
import {type FIXME} from '../../../../FIXME'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {PresenceOverlay} from '../../../../presence/overlay/PresenceOverlay'
import {type InputProps} from '../../../types/inputProps'
import {ImageToolInput} from '../ImageToolInput'
import {type AssetAccessPolicy} from '../types'
import {type BaseImageInputProps} from './types'
import {useImageUrl} from './useImageUrl'

export function ImageInputHotspotInput(props: {
  accessPolicy: AssetAccessPolicy
  handleCloseDialog: () => void
  inputProps: Omit<InputProps, 'renderDefault'>
  imageInputProps: BaseImageInputProps
  isImageToolEnabled: boolean
}) {
  const {accessPolicy, handleCloseDialog, inputProps, imageInputProps, isImageToolEnabled} = props
  const {t} = useTranslation()
  const {changed, id, imageUrlBuilder, value} = imageInputProps

  const withImageTool = isImageToolEnabled && value && value.asset

  const transform = (builder: ImageUrlBuilder, imageSource: SanityImageSource) =>
    builder.image(imageSource).url()

  const {url: imageUrl, isLoading: isImageUrlLoading} = useImageUrl({
    accessPolicy,
    imageSource: value?.asset,
    imageUrlBuilder,
    transform,
  })

  const showImageTool = withImageTool && imageUrl && !isImageUrlLoading

  return (
    <Dialog
      __unstable_autoFocus={false}
      header={t('inputs.image.hotspot-dialog.title')}
      id={`${id}_dialog`}
      onClickOutside={handleCloseDialog}
      onClose={handleCloseDialog}
      width={1}
    >
      <PresenceOverlay>
        <VStack gap={5}>
          {showImageTool && value?.asset && (
            <ImageToolInput
              {...imageInputProps}
              imageUrl={imageUrl}
              value={value as FIXME}
              presence={inputProps.presence}
              changed={changed}
            />
          )}
        </VStack>
      </PresenceOverlay>
    </Dialog>
  )
}
