import {type AssetSource} from '@sanity/types'
import {memo, useCallback} from 'react'

import {Card, Flex} from '../../../../../ui-kit'
import {UploadPlaceholder} from '../common/UploadPlaceholder'
import {type BaseImageInputProps} from './types'

function ImageInputUploadPlaceholderComponent(props: {
  assetSources: BaseImageInputProps['assetSources']
  directUploads: boolean | undefined
  disableNew?: boolean
  onSelectFile: (assetSource: AssetSource, file: File) => void
  /**
   * Called when an asset source with `uploadMode: 'component'` is selected.
   * The source should be rendered directly to handle file selection and upload internally.
   */
  onOpenSourceForUpload?: (assetSource: AssetSource) => void
  readOnly: boolean | undefined
  renderBrowser(): React.JSX.Element | null
  schemaType: BaseImageInputProps['schemaType']
}) {
  const {
    assetSources,
    directUploads,
    disableNew,
    onOpenSourceForUpload,
    onSelectFile,
    readOnly,
    renderBrowser,
    schemaType,
  } = props

  const handleOnUpload = useCallback(
    (assetSource: AssetSource, files: File[]) => {
      onSelectFile(assetSource, files[0])
    },
    [onSelectFile],
  )

  return (
    <div style={{padding: 1}}>
      <Card tone={readOnly ? 'transparent' : 'inherit'} border paddingX={3} paddingY={2} radius={2}>
        {disableNew ? (
          <Flex
            alignItems="center"
            data-testid="upload-placeholder-browse-only"
            justifyContent="flex-end"
          >
            {renderBrowser()}
          </Flex>
        ) : (
          <UploadPlaceholder
            assetSources={assetSources}
            browse={renderBrowser()}
            directUploads={directUploads}
            onUpload={handleOnUpload}
            onOpenSourceForUpload={onOpenSourceForUpload}
            schemaType={schemaType}
            readOnly={readOnly}
            type="image"
          />
        )}
      </Card>
    </div>
  )
}
export const ImageInputUploadPlaceholder = memo(ImageInputUploadPlaceholderComponent)
