// This upload target is similar to the one in files/input, but uses resolveUploader instead of resolveUploadAssetSources
// in order to keep backwards compatibility with existing uploaders and custom upload implementations.
import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {AccessDeniedIcon} from '@sanity/icons/AccessDenied'
import {UploadIcon} from '@sanity/icons/Upload'
import {type SchemaType} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import sortBy from 'lodash-es/sortBy.js'
import {type ComponentType, type ReactNode, type RefAttributes, useCallback, useState} from 'react'

import {Layer, StudioCard, type StudioCardProps, useStudioToast} from '../../../../astryx'
import {type FIXME} from '../../../../FIXME'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {withFocusRing} from '../../../components/withFocusRing/withFocusRing'
import {
  type FileLike,
  type ResolvedUploader,
  type UploaderResolver,
} from '../../../studio/uploads/types'
import {type UploadEvent} from '../../../types/event'
import {type FileInfo, fileTarget} from '../../files/common/fileTarget/fileTarget'
import {iconSizeStyles, mutedStyles} from '../common/typography'

export interface UploadTargetProps {
  types: SchemaType[]
  resolveUploader?: UploaderResolver<FIXME>
  onUpload?: (event: UploadEvent) => void
  children?: ReactNode
}

interface UploadTask {
  file: File
  uploaderCandidates: ResolvedUploader[]
}

const styles = stylex.create({
  root: {
    position: 'relative',
  },
  card: {
    height: '100%',
  },
  overlay: {
    position: 'absolute',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    top: '-2px',
    left: '-2px',
    right: '-2px',
    bottom: '-2px',
    backgroundColor: `var(--card-bg-color, ${semantic['--sanity-color-surface-default-bg']})`,
    opacity: 0.8,
  },
  rejectedFile: {
    padding: primitives['--sanity-space-2'],
  },
  rejectedMessage: {
    marginTop: primitives['--sanity-space-4'],
  },
  icon: {
    margin: '-0.4375rem',
  },
  smallIcon: {
    margin: '-0.375rem',
  },
})

function getUploadCandidates(
  types: SchemaType[],
  resolveUploader: UploaderResolver,
  file: FileLike,
) {
  return types
    .map((memberType) => ({
      type: memberType,
      uploader: resolveUploader(memberType, file),
    }))
    .filter((member) => member.uploader) as ResolvedUploader[]
}

function uploadTarget<Props>(
  Component: ComponentType<Props>,
): (props: UploadTargetProps & Props & RefAttributes<HTMLElement>) => ReactNode {
  const FileTarget = fileTarget<FIXME>(Component)

  return function UploadTarget(props: UploadTargetProps & Props & RefAttributes<HTMLElement>) {
    const {ref: forwardedRef, children, resolveUploader, onUpload, types, ...rest} = props
    const {push: pushToast} = useStudioToast()
    const {t} = useTranslation()

    const uploadFile = useCallback(
      (file: File, resolvedUploader: ResolvedUploader) => {
        const {type, uploader} = resolvedUploader
        onUpload?.({file, schemaType: type, uploader})
      },
      [onUpload],
    )

    const handleFiles = useCallback(
      (files: File[]) => {
        if (!resolveUploader) {
          return
        }
        const tasks: UploadTask[] = files.map((file) => ({
          file,
          uploaderCandidates: getUploadCandidates(types, resolveUploader, file),
        }))
        const ready = tasks.filter((task) => task.uploaderCandidates.length > 0)
        const rejected: UploadTask[] = tasks.filter((task) => task.uploaderCandidates.length === 0)

        if (rejected.length > 0) {
          pushToast({
            closable: true,
            status: 'warning',
            title: t('inputs.array.error.cannot-upload-unable-to-convert', {
              count: rejected.length,
            }),
            description: rejected.map((task, i) => (
              <HStack key={i} gap={2} xstyle={styles.rejectedFile}>
                <div>
                  <Text display="block" weight="medium">
                    {task.file.name}
                  </Text>
                </div>
                <div>
                  <Text display="block" type="supporting">
                    ({task.file.type})
                  </Text>
                </div>
              </HStack>
            )),
          })
        }

        // todo: consider if we should to ask the user here
        // the list of candidates is sorted by their priority and the first one is selected
        // const ambiguous = tasks
        //   .filter(task => task.uploaderCandidates.length > 1)
        ready.forEach((task) => {
          uploadFile(
            task.file,
            sortBy(task.uploaderCandidates, (candidate) => candidate.uploader.priority)[0],
          )
        })
      },
      [pushToast, resolveUploader, types, uploadFile, t],
    )

    const [hoveringFiles, setHoveringFiles] = useState<FileInfo[]>([])
    const handleFilesOut = useCallback(() => setHoveringFiles([]), [])

    return (
      <div {...stylex.props(styles.root)}>
        <FileTarget
          {...rest}
          ref={forwardedRef}
          onFiles={handleFiles}
          onFilesOver={setHoveringFiles}
          onFilesOut={handleFilesOut}
        >
          {resolveUploader && hoveringFiles.length > 0 && (
            <Layer zOffset={10} {...stylex.props(styles.overlay)}>
              <DropMessage
                hoveringFiles={hoveringFiles}
                types={types}
                resolveUploader={resolveUploader}
              />
            </Layer>
          )}
          {children}
        </FileTarget>
      </div>
    )
  }
}

function FullHeightCard(props: StudioCardProps) {
  return <StudioCard {...props} xstyle={styles.card} />
}

export const UploadTargetCard = withFocusRing(uploadTarget(FullHeightCard))

interface DropMessageProps {
  hoveringFiles: FileLike[]
  types: SchemaType[]
  resolveUploader: UploaderResolver
}

function DropMessage(props: DropMessageProps) {
  const {hoveringFiles, types, resolveUploader} = props
  const acceptedFiles = hoveringFiles.filter((file) =>
    types.some((type) => resolveUploader(type, file)),
  )
  const rejectedFilesCount = hoveringFiles.length - acceptedFiles.length
  const multiple = types.length > 1
  const {t} = useTranslation()
  return (
    <>
      {acceptedFiles.length > 0 ? (
        <>
          <HStack align="center" gap={2}>
            <Icon icon={UploadIcon} size="md" xstyle={[iconSizeStyles.size2, styles.icon]} />
            <Text>
              {multiple
                ? t('inputs.files.common.drop-message.drop-to-upload-multi', {
                    count: acceptedFiles.length,
                  })
                : t('inputs.files.common.drop-message.drop-to-upload')}
            </Text>
          </HStack>
          {rejectedFilesCount > 0 && (
            <div {...stylex.props(styles.rejectedMessage)}>
              <HStack align="center" gap={2}>
                <Icon
                  icon={AccessDeniedIcon}
                  size="md"
                  xstyle={[iconSizeStyles.size1, mutedStyles.text, styles.smallIcon]}
                />
                <Text type="supporting" xstyle={mutedStyles.text}>
                  {t('inputs.files.common.drop-message.drop-to-upload.rejected-file-message', {
                    count: rejectedFilesCount,
                  })}
                </Text>
              </HStack>
            </div>
          )}
        </>
      ) : (
        <HStack align="center" gap={2}>
          <Icon icon={AccessDeniedIcon} size="md" xstyle={[iconSizeStyles.size2, styles.icon]} />
          <Text>
            {t('inputs.files.common.drop-message.drop-to-upload.no-accepted-file-message', {
              count: hoveringFiles.length,
            })}
          </Text>
        </HStack>
      )}
    </>
  )
}
