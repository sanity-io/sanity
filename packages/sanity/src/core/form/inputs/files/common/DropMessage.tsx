import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {AccessDeniedIcon} from '@sanity/icons/AccessDenied'
import {UploadIcon} from '@sanity/icons/Upload'
import {type SchemaType} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'

import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {resolveUploadAssetSources} from '../../../studio/uploads/resolveUploadAssetSources'
import {type FileLike} from '../../../studio/uploads/types'
import {useFormBuilder} from '../../../useFormBuilder'
import {iconSizeStyles, mutedStyles} from '../../arrays/common/typography'

interface Props {
  hoveringFiles: FileLike[]
  types: SchemaType[]
}

const styles = stylex.create({
  root: {
    bottom: 0,
    margin: 'auto',
    paddingBottom: primitives['--sanity-space-3'],
    paddingTop: primitives['--sanity-space-3'],
    position: 'sticky',
    top: 0,
  },
  icon: {
    margin: '-0.4375rem',
  },
  rejectedIcon: {
    margin: '-0.375rem',
  },
  rejected: {
    marginTop: primitives['--sanity-space-4'],
  },
})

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
    <div data-testid="upload-target-drop-message" {...stylex.props(styles.root)}>
      {acceptedFiles.length > 0 ? (
        <>
          <HStack align="center" gap={2} wrap="wrap">
            <Icon
              color="inherit"
              icon={UploadIcon}
              size="lg"
              xstyle={[iconSizeStyles.size2, styles.icon]}
            />
            <Text as="div" color="inherit" hasCapsize type="body">
              {multiple
                ? t('inputs.files.common.drop-message.drop-to-upload-multi', {
                    count: acceptedFiles.length,
                  })
                : t('inputs.files.common.drop-message.drop-to-upload')}
            </Text>
          </HStack>
          {rejectedFilesCount > 0 && (
            <div {...stylex.props(styles.rejected)}>
              <HStack align="center" gap={2} wrap="wrap">
                <Icon
                  color="inherit"
                  icon={AccessDeniedIcon}
                  size="md"
                  xstyle={[iconSizeStyles.size1, mutedStyles.text, styles.rejectedIcon]}
                />
                <Text
                  as="div"
                  color="inherit"
                  hasCapsize
                  type="supporting"
                  xstyle={mutedStyles.text}
                >
                  {t('inputs.files.common.drop-message.drop-to-upload.rejected-file-message', {
                    count: rejectedFilesCount,
                  })}
                </Text>
              </HStack>
            </div>
          )}
        </>
      ) : (
        <HStack
          align="center"
          data-testid="upload-target-drop-message-not-allowed"
          gap={2}
          wrap="wrap"
        >
          <Icon
            color="inherit"
            icon={AccessDeniedIcon}
            size="lg"
            xstyle={[iconSizeStyles.size2, styles.icon]}
          />
          <Text as="div" color="inherit" hasCapsize type="body">
            {t('inputs.files.common.drop-message.drop-to-upload.no-accepted-file-message', {
              count: hoveringFiles.length,
            })}
          </Text>
        </HStack>
      )}
    </div>
  )
}
