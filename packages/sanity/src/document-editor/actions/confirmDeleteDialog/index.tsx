import {type ComponentProps, useCallback, useId, useState} from 'react'
import {useTranslation} from 'sanity/i18n'
import {Text, Box} from 'ui5'

import {documentEditorLocaleNamespace} from '../../../core/i18n/localeNamespaces'
import {Dialog} from '../../../ui-components/dialog/Dialog'
import {ErrorBoundary} from '../../../ui-components/errorBoundary/ErrorBoundary'
import {
  ConfirmDeleteDialog,
  type DocumentEditorConfirmDeleteDialogProps,
} from './ConfirmDeleteDialog'

type ArgType<T> = T extends (arg: infer U) => unknown ? U : never
type ErrorInfo = ArgType<ComponentProps<typeof ErrorBoundary>['onCatch']>

/** @internal */
function ConfirmDeleteDialogContainer(props: DocumentEditorConfirmDeleteDialogProps) {
  const {t} = useTranslation(documentEditorLocaleNamespace)
  const id = useId()
  const [error, setError] = useState<ErrorInfo | null>(null)
  const handleRetry = useCallback(() => setError(null), [])

  return error ? (
    <Dialog
      id={`dialog-error-${id}`}
      data-testid="confirm-delete-error-dialog"
      header={t('confirm-delete-dialog.error.title.text')}
      footer={{
        confirmButton: {
          text: t('confirm-delete-dialog.error.retry-button.text'),
          onClick: handleRetry,
          tone: 'default',
        },
      }}
      onClose={props.onCancel}
    >
      <Box padding={4}>
        <Text size={1} as="div" trim={true}>
          {t('confirm-delete-dialog.error.message.text')}
        </Text>
      </Box>
    </Dialog>
  ) : (
    <ErrorBoundary onCatch={setError}>
      <ConfirmDeleteDialog {...props} />
    </ErrorBoundary>
  )
}

export {ConfirmDeleteDialogContainer as ConfirmDeleteDialog}
