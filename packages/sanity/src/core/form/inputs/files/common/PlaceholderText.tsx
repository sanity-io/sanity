import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {type IconComponent} from '@sanity/icons'
import {AccessDeniedIcon} from '@sanity/icons/AccessDenied'
import {BinaryDocumentIcon} from '@sanity/icons/BinaryDocument'
import {ImageIcon} from '@sanity/icons/Image'
import {ReadOnlyIcon} from '@sanity/icons/ReadOnly'
import * as stylex from '@stylexjs/stylex'
import {useMemo} from 'react'

import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {type FileLike} from '../../../studio/uploads/types'
import {iconSizeStyles, mutedStyles} from '../../arrays/common/typography'

const styles = stylex.create({
  root: {
    pointerEvents: 'none',
  },
  icon: {
    margin: '-0.375rem',
  },
})

interface Props {
  readOnly?: boolean
  hoveringFiles?: FileLike[]
  type: string
  acceptedFiles?: FileLike[]
  rejectedFilesCount?: number
  directUploads?: boolean
}

export function PlaceholderText(props: Props) {
  const {hoveringFiles, type, readOnly, acceptedFiles, rejectedFilesCount, directUploads} = props
  const isFileType = type === 'file'

  const {t} = useTranslation()

  const messageIcon = useMemo((): IconComponent => {
    if (readOnly) {
      return ReadOnlyIcon
    }

    if (
      (hoveringFiles && typeof rejectedFilesCount !== 'undefined' && rejectedFilesCount > 0) ||
      directUploads === false
    ) {
      return AccessDeniedIcon
    }

    return isFileType ? BinaryDocumentIcon : ImageIcon
  }, [directUploads, hoveringFiles, isFileType, readOnly, rejectedFilesCount])

  const messageText = useMemo(() => {
    if (directUploads === false) {
      return t('inputs.files.common.placeholder.upload-not-supported')
    }

    if (readOnly) {
      return t('inputs.files.common.placeholder.read-only')
    }

    if (hoveringFiles && directUploads && !readOnly) {
      if (acceptedFiles && acceptedFiles.length > 0) {
        return t('inputs.files.common.placeholder.drop-to-upload', {context: type})
      }
      if (typeof rejectedFilesCount !== 'undefined' && rejectedFilesCount > 0) {
        return t('inputs.files.common.placeholder.cannot-upload-some-files', {
          count: rejectedFilesCount,
        })
      }
    }

    return t('inputs.files.common.placeholder.drag-or-paste-to-upload', {context: type})
  }, [acceptedFiles, directUploads, hoveringFiles, readOnly, rejectedFilesCount, t, type])

  return (
    <HStack align="center" gap={3} justify="center" paddingInlineStart={1} xstyle={styles.root}>
      <Icon
        color="inherit"
        icon={messageIcon}
        size="md"
        xstyle={[iconSizeStyles.size1, mutedStyles.text, styles.icon]}
      />

      <Text as="div" color="inherit" hasCapsize type="supporting" xstyle={mutedStyles.text}>
        {messageText}
      </Text>
    </HStack>
  )
}
