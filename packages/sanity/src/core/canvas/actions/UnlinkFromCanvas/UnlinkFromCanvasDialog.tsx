import {VStack} from '@astryxdesign/core/VStack'
import {type SanityDocument} from '@sanity/client'
import {AnimatePresence, motion} from 'motion/react'
import {useId} from 'react'

import {Dialog} from '../../../../ui-components/dialog/Dialog'
import {StudioCard} from '../../../astryx'
import {TextWithTone} from '../../../components/textWithTone/TextWithTone'
import {useSchema} from '../../../hooks/useSchema'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {Translate} from '../../../i18n/Translate'
import {useValuePreview} from '../../../preview/useValuePreview'
import {canvasLocaleNamespace} from '../../i18n'

const useDocumentTitle = ({document}: {document: SanityDocument}) => {
  const schema = useSchema()
  const schemaType = schema.get(document._type)

  const {error, value} = useValuePreview({
    enabled: Boolean(document),
    schemaType,
    value: document,
  })
  if (!schemaType) return {error: 'Schema type not found'}
  return {error, title: value?.title}
}
export const UnlinkFromCanvasDialog = ({
  document,
  onClose,
  status,
  error,
  handleUnlink,
}: {
  document: SanityDocument
  onClose: () => void
  status: 'loading' | 'error' | 'success' | 'idle'
  error: string | null
  handleUnlink: () => void
}) => {
  const {t} = useTranslation(canvasLocaleNamespace)
  const {t: coreT} = useTranslation()
  const {title} = useDocumentTitle({document})
  const id = useId()

  return (
    <Dialog
      id={`dialog-unlink-from-canvas-${id}`}
      header={t('dialog.unlink-from-canvas.title')}
      onClose={status === 'loading' ? undefined : onClose}
      bodyHeight="stretch"
      footer={{
        cancelButton: {
          text: t('dialog.unlink-from-canvas.cancel'),
          onClick: onClose,
          disabled: status != 'idle',
        },
        confirmButton: {
          text: t('dialog.unlink-from-canvas.unlink-action'),
          onClick: handleUnlink,
          tone: 'default',
          loading: status === 'loading',
          disabled: status != 'idle',
        },
      }}
    >
      <VStack gap={3}>
        <VStack gap={3}>
          <VStack paddingBlockEnd={2}>
            <TextWithTone tone="default" size={1} muted>
              <Translate
                t={t}
                i18nKey="dialog.unlink-from-canvas.unlinking"
                values={{documentTitle: title || coreT('preview.default.title-fallback')}}
              />
            </TextWithTone>
          </VStack>
          <VStack>
            <TextWithTone tone="default" size={1} muted>
              {t('dialog.unlink-from-canvas.description')}
            </TextWithTone>
          </VStack>
        </VStack>
        <AnimatePresence>
          {status === 'error' && (
            <motion.div
              key={'error'}
              initial={{opacity: 0, scale: 0.9}}
              animate={{opacity: 1, scale: 1}}
            >
              <StudioCard tone="critical" padding={2} radius={3}>
                <TextWithTone tone="critical" size={1} weight="medium">
                  {error || t('dialog.unlink-from-canvas.error')}
                </TextWithTone>
              </StudioCard>
            </motion.div>
          )}
        </AnimatePresence>
      </VStack>
    </Dialog>
  )
}
