// This upload target is similar to the one in files/input, but uses resolveUploader instead of resolveUploadAssetSources
// in order to keep backwards compatibility with existing uploaders and custom upload implementations.
import {AccessDeniedIcon} from '@sanity/icons/AccessDenied'
import {UploadIcon} from '@sanity/icons/Upload'
import {type SchemaType} from '@sanity/types'
import {Card, type CardProps, Inline, Layer} from '@sanity/ui'
import {useToast} from '@sanity/ui/toast'
import {clsx} from 'clsx'
import sortBy from 'lodash-es/sortBy.js'
import {type ComponentType, type ReactNode, type RefAttributes, useCallback, useState} from 'react'
import {styled} from 'styled-components'
import {Text, Flex, Box, Icon} from 'ui5'

import {type FIXME} from '../../../../FIXME'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {useFocusRing} from '../../../components/focusRing/useFocusRing'
import {
  type FileLike,
  type ResolvedUploader,
  type UploaderResolver,
} from '../../../studio/uploads/types'
import {type UploadEvent} from '../../../types/event'
import {type FileInfo, fileTarget} from '../../files/common/fileTarget/fileTarget'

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

const Root = styled.div`
  position: relative;
`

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
    const {push: pushToast} = useToast()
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
              <Flex key={i} gap={2} padding={2}>
                <Box>
                  <Text weight="medium" as="div" trim={true}>
                    {task.file.name}
                  </Text>
                </Box>
                <Box>
                  <Text size={1} as="div" trim={true}>
                    ({task.file.type})
                  </Text>
                </Box>
              </Flex>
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
      <Root>
        <FileTarget
          {...rest}
          ref={forwardedRef}
          onFiles={handleFiles}
          onFilesOver={setHoveringFiles}
          onFilesOut={handleFilesOut}
        >
          {resolveUploader && hoveringFiles.length > 0 && (
            <Overlay zOffset={10}>
              <DropMessage
                hoveringFiles={hoveringFiles}
                types={types}
                resolveUploader={resolveUploader}
              />
            </Overlay>
          )}
          {children}
        </FileTarget>
      </Root>
    )
  }
}

const StyledCardBase = styled(Card)`
  height: 100%;
`

interface StyledCardProps extends CardProps {
  $border?: boolean
  $radius?: number
}

function StyledCard(props: StyledCardProps) {
  const {$border, $radius, className, style, ...rest} = props
  const focusRing = useFocusRing({border: $border, radius: $radius})

  return (
    <StyledCardBase
      {...rest}
      className={clsx(focusRing.className, className)}
      style={{...focusRing.style, ...style}}
    />
  )
}

export const UploadTargetCard = uploadTarget(StyledCard)

const Overlay = styled(Layer)`
  position: absolute;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  top: -2px;
  left: -2px;
  right: -2px;
  bottom: -2px;
  background-color: var(--card-bg-color);
  opacity: 0.8;
`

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
          <Inline gap={2}>
            <Icon icon={UploadIcon} style={{margin: '-0.4375rem'}} />
            {multiple
              ? t('inputs.files.common.drop-message.drop-to-upload-multi', {
                  count: acceptedFiles.length,
                })
              : t('inputs.files.common.drop-message.drop-to-upload')}
            <Text as="div" trim={true} />
          </Inline>
          {rejectedFilesCount > 0 && (
            <Box marginTop={4}>
              <Inline gap={2}>
                <Icon muted size={1} icon={AccessDeniedIcon} style={{margin: '-0.375rem'}} />
                <Text muted size={1} as="div" trim={true}>
                  {t('inputs.files.common.drop-message.drop-to-upload.rejected-file-message', {
                    count: rejectedFilesCount,
                  })}
                </Text>
              </Inline>
            </Box>
          )}
        </>
      ) : (
        <Inline gap={2}>
          <Icon icon={AccessDeniedIcon} style={{margin: '-0.4375rem'}} />
          <Text as="div" trim={true}>
            {t('inputs.files.common.drop-message.drop-to-upload.no-accepted-file-message', {
              count: hoveringFiles.length,
            })}
          </Text>
        </Inline>
      )}
    </>
  )
}
