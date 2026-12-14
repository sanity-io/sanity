import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {type ReleaseDocument} from '@sanity/client'
import * as stylex from '@stylexjs/stylex'
import {useCallback, useState} from 'react'

import {Dialog} from '../../../ui-components/dialog/Dialog'
import {useStudioToast} from '../../astryx'
import {LoadingBlock} from '../../components/loadingBlock/LoadingBlock'
import {useSchema} from '../../hooks/useSchema'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {Translate} from '../../i18n/Translate'
import {Preview} from '../../preview/components/Preview'
import {getErrorMessage} from '../../util/getErrorMessage'
import {useScheduledDraftDocument} from '../hooks/useScheduledDraftDocument'
import {useScheduleDraftOperations} from '../hooks/useScheduleDraftOperations'

const layout = stylex.create({
  marginBottom8: {marginBottom: 8},
  paddingInline8: {paddingInline: 8},
})

interface PublishScheduledDraftDialogProps {
  onClose: () => void
  release: ReleaseDocument
  documentType?: string
}

/**
 * @internal
 */
export function PublishScheduledDraftDialog(
  props: PublishScheduledDraftDialogProps,
): React.JSX.Element {
  const {onClose, release, documentType} = props
  const {t} = useTranslation()
  const toast = useStudioToast()
  const schema = useSchema()
  const operations = useScheduleDraftOperations()
  const [isPublishing, setIsPublishing] = useState(false)

  const {firstDocument, firstDocumentPreview} = useScheduledDraftDocument(release._id, {
    includePreview: true,
  })
  const schemaType = documentType ? schema.get(documentType) : null

  const handlePublishScheduledDraft = useCallback(async () => {
    setIsPublishing(true)
    // Workaround for React Compiler not yet fully supporting try/catch/finally syntax
    const run = async () => {
      await operations.publishScheduledDraft(release)
      toast.push({
        closable: true,
        status: 'success',
        description: (
          <Translate
            t={t}
            i18nKey="release.toast.publish-scheduled-draft.success"
            values={{title: firstDocumentPreview?.title || t('preview.default.title-fallback')}}
          />
        ),
      })
    }
    try {
      await run()
    } catch (error) {
      console.error('Failed to run scheduled draft:', error)
      toast.push({
        closable: true,
        status: 'error',
        description: (
          <Translate
            t={t}
            i18nKey="release.toast.publish-scheduled-draft.error"
            values={{
              title: firstDocumentPreview?.title || t('preview.default.title-fallback'),
              error: getErrorMessage(error),
            }}
          />
        ),
      })
    }
    setIsPublishing(false)
    onClose()
  }, [operations, release, toast, t, firstDocumentPreview?.title, onClose])

  return (
    <Dialog
      id="publish-scheduled-draft-dialog"
      data-testid="publish-scheduled-draft-dialog"
      header={t('release.dialog.publish-scheduled-draft.header')}
      onClose={onClose}
      width={0}
      padding={false}
      footer={{
        cancelButton: {
          disabled: isPublishing,
          onClick: onClose,
        },
        confirmButton: {
          text: t('release.dialog.publish-scheduled-draft.confirm'),
          tone: 'primary',
          onClick: handlePublishScheduledDraft,
          disabled: isPublishing,
          loading: isPublishing,
        },
      }}
    >
      <VStack gap={3} paddingInline={3} xstyle={layout.marginBottom8}>
        {schemaType && firstDocument ? (
          <Preview value={firstDocument} schemaType={schemaType} />
        ) : (
          <LoadingBlock />
        )}
        <div {...stylex.props(layout.paddingInline8)}>
          <Text as="div" hasCapsize type="supporting" color="secondary">
            {t('release.dialog.publish-scheduled-draft.body')}
          </Text>
        </div>
      </VStack>
    </Dialog>
  )
}
