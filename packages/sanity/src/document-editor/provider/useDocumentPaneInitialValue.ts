import {useMemo} from 'react'

import {useTemplates} from '../../core/hooks/useTemplates'
import {useInitialValue} from '../../core/store/document/useInitialValue'
import {useUnique} from '../../core/util/useUnique'
import {type DocumentEditorPaneRouterValue, usePaneRouter} from '../hooks/usePaneRouter'
import {getInitialValueTemplateOpts} from './getInitialValueTemplateOpts'
import {type DocumentEditorPane} from './types'

export const useDocumentPaneInitialValue = ({
  paneOptions,
  documentType,
  documentId,
  params,
}: {
  paneOptions: DocumentEditorPane['options']
  documentType: string
  documentId: string
  params: NonNullable<DocumentEditorPaneRouterValue['params']>
}) => {
  const templates = useTemplates()
  const paneRouter = usePaneRouter()
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  const panePayload = useUnique(paneRouter.payload)

  const {templateName, templateParams} = useMemo(
    () =>
      getInitialValueTemplateOpts(templates, {
        documentType,
        templateName: paneOptions.template,
        templateParams: paneOptions.templateParameters,
        panePayload,
        urlTemplate: params.template,
      }),
    [documentType, paneOptions, params.template, panePayload, templates],
  )

  const initialValueRaw = useInitialValue({
    documentId,
    documentType,
    templateName,
    templateParams,
    version: params.version,
  })

  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  const initialValue = useUnique(initialValueRaw)
  return initialValue
}
