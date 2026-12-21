import {useTelemetry} from '@sanity/telemetry/react'
import {useCallback, useMemo} from 'react'
import {usePerspective} from 'sanity'
import {useTranslation} from 'sanity/i18n'
import {useRouter, useRouterState} from 'sanity/router'

import {getDefaultVariant} from '../../../../../core/perspective/getDefaultVariant'
import {useDocumentPreviewValues} from '../../../../../core/tasks/hooks/useDocumentPreviewValues'
import {DocumentPaneNavigated} from '../../../../../document-editor/header/__telemetry__/focus.telemetry'
import {Button} from '../../../../../ui-components/button/Button'
import {LOADING_PANE} from '../../../../constants'
import {structureLocaleNamespace} from '../../../../i18n'
import {type Panes} from '../../../../structureResolvers/useResolvedPanes'
import {type RouterPanes} from '../../../../types'

export function DocumentHeaderBreadcrumbItem({
  paneData,
  index,
}: {
  paneData: Panes['paneDataItems'][number]
  index: number
}) {
  const {pane} = paneData
  const router = useRouter()
  const {t} = useTranslation(structureLocaleNamespace)
  const routerState = useRouterState()
  const telemetry = useTelemetry()
  const routerPanes = useMemo(() => (routerState?.panes || []) as RouterPanes, [routerState?.panes])

  const {perspectiveStack, selectedVariantNames} = usePerspective()
  const selectedVariantName = getDefaultVariant(selectedVariantNames)
  // In case if it's a pane with a title, use the title
  const staticTitle = pane !== LOADING_PANE && 'title' in pane ? pane.title : null

  // In case if it's a document pane, we need to fetch the document preview title
  const documentId = pane !== LOADING_PANE && pane.type === 'document' ? pane.options.id : null
  const documentType = pane !== LOADING_PANE && pane.type === 'document' ? pane.options.type : null
  const {value: previewValue, isLoading} = useDocumentPreviewValues({
    documentId: documentId ?? '',
    documentType: documentType ?? '',
    perspectiveStack: perspectiveStack,
    variant: selectedVariantName,
  })

  // Use preview title for documents, static title for other panes
  const displayTitle = useMemo(() => {
    if (documentId && !isLoading) {
      return previewValue?.title || t('panes.document-header-title.untitled.text')
    }

    return staticTitle
  }, [documentId, previewValue, staticTitle, t, isLoading])

  const handleClick = useCallback(() => {
    telemetry.log(DocumentPaneNavigated, {path: 'breadcrumb'})
    router.navigate({panes: routerPanes.slice(0, paneData.groupIndex)})
  }, [telemetry, router, routerPanes, paneData.groupIndex])

  if (!displayTitle && !isLoading) return null

  return (
    <Button
      mode="bleed"
      text={displayTitle || t('panes.document-header-title.untitled.text')}
      tooltipProps={{content: displayTitle || t('panes.document-header-title.untitled.text')}}
      onClick={handleClick}
      paddingLeft={index === 0 ? 0 : 1}
    />
  )
}
