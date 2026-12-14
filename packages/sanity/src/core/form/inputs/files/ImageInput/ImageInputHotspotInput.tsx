import {VStack} from '@astryxdesign/core/VStack'
import {lazy, Suspense} from 'react'

import {Dialog} from '../../../../../ui-components/dialog/Dialog'
import {LoadingBlock} from '../../../../components/loadingBlock/LoadingBlock'
import {type FIXME} from '../../../../FIXME'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {PresenceOverlay} from '../../../../presence/overlay/PresenceOverlay'
import {type InputProps} from '../../../types/inputProps'
import {type AssetAccessPolicy} from '../types'
import {type BaseImageInputProps} from './types'
import {useImageUrl} from './useImageUrl'

// The hotspot/crop editor only renders inside this dialog, so its chunk is fetched on open
// rather than with every image input.
const ImageToolInput = lazy(() => import('../ImageToolInput/ImageToolInput.lazy'))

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

  const withImageTool = Boolean(isImageToolEnabled && value?.asset)
  const {url: imageUrl} = useImageUrl({
    accessPolicy,
    imageSource: value?.asset,
    imageUrlBuilder,
  })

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
        <VStack gap={8}>
          {withImageTool &&
            (imageUrl ? (
              <Suspense fallback={<LoadingBlock />}>
                <ImageToolInput
                  {...imageInputProps}
                  imageUrl={imageUrl}
                  value={value as FIXME}
                  presence={inputProps.presence}
                  changed={changed}
                />
              </Suspense>
            ) : (
              <LoadingBlock showText />
            ))}
        </VStack>
      </PresenceOverlay>
    </Dialog>
  )
}
