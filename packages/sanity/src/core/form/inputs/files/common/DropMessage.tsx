import {AccessDeniedIcon} from '@sanity/icons/AccessDenied'
import {UploadIcon} from '@sanity/icons/Upload'
import {type SchemaType} from '@sanity/types'
import {Box, Flex, Icon, Text} from '@sanity/ui'

import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {resolveUploadAssetSources} from '../../../studio/uploads/resolveUploadAssetSources'
import {type FileLike} from '../../../studio/uploads/types'
import {useFormBuilder} from '../../../useFormBuilder'
import {sticky} from './DropMessage.css'

interface Props {
  hoveringFiles: FileLike[]
  types: SchemaType[]
}

export function DropMessage(props: Props) {
  const {hoveringFiles, types} = props
  const formBuilder = useFormBuilder()
  const acceptedFiles = hoveringFiles.filter((file) =>
    types.some((type) => resolveUploadAssetSources(type, formBuilder, file).length > 0),
  )
  const rejectedFilesCount = hoveringFiles.length - acceptedFiles.length
  const multiple = types.length > 1
  const {t} = useTranslation()
  return (
    <Box
      className={sticky}
      data-testid="upload-target-drop-message"
      paddingBottom={3}
      paddingTop={3}
    >
      {acceptedFiles.length > 0 ? (
        <>
          <Flex gap={2} flexWrap="wrap" alignItems="center">
            <Icon icon={UploadIcon} style={{margin: '-0.4375rem'}} />
            {multiple
              ? t('inputs.files.common.drop-message.drop-to-upload-multi', {
                  count: acceptedFiles.length,
                })
              : t('inputs.files.common.drop-message.drop-to-upload')}
            <Text as="div" trim={true} />
          </Flex>
          {rejectedFilesCount > 0 && (
            <Box marginTop={4}>
              <Flex gap={2} flexWrap="wrap" alignItems="center">
                <Icon muted size={1} icon={AccessDeniedIcon} style={{margin: '-0.375rem'}} />
                <Text muted size={1} as="div" trim={true}>
                  {t('inputs.files.common.drop-message.drop-to-upload.rejected-file-message', {
                    count: rejectedFilesCount,
                  })}
                </Text>
              </Flex>
            </Box>
          )}
        </>
      ) : (
        <Flex
          data-testid="upload-target-drop-message-not-allowed"
          gap={2}
          flexWrap="wrap"
          alignItems="center"
        >
          <Icon icon={AccessDeniedIcon} style={{margin: '-0.4375rem'}} />
          <Text as="div" trim={true}>
            {t('inputs.files.common.drop-message.drop-to-upload.no-accepted-file-message', {
              count: hoveringFiles.length,
            })}
          </Text>
        </Flex>
      )}
    </Box>
  )
}
