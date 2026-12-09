import {useCallback, useEffect, useMemo, useRef, useState} from 'react'
import {type DocumentInspector} from 'sanity'

import {useWorkspace} from '../../../core/studio/workspace'
import {type PaneRouterContextValue} from '../../components/paneRouter/types'
import {type PaneMenuItem} from '../../types'
import {useStructureTool} from '../../useStructureTool'
import {type DocumentHistoryOpenPath} from './__telemetry__/documentPanes.telemetry'
import {
  HISTORY_INSPECTOR_NAME,
  INSPECT_ACTION_PREFIX,
  INSPECT_INSPECTOR_NAME,
  LEGACY_INSPECT_PARAM,
  resolveChangesInspectorTab,
} from './constants'
import {useDocumentHistoryTelemetry} from './useDocumentHistoryTelemetry'

function resolveInspectorName(inspectParam: string | undefined): string | null {
  if (inspectParam === LEGACY_INSPECT_PARAM) return INSPECT_INSPECTOR_NAME
  return inspectParam || null
}

export function useDocumentPaneInspector({
  documentId,
  documentType,
  params,
  setParams,
}: {
  params: NonNullable<PaneRouterContextValue['params']>
  documentId: string
  documentType: string
  setParams: (params: Record<string, string | undefined>) => void
}) {
  const {features} = useStructureTool()
  const workspace = useWorkspace()
  const inspectorsResolver = workspace.document.inspectors

  const inspectors: DocumentInspector[] = useMemo(
    () => inspectorsResolver({documentId, documentType}),
    [documentId, documentType, inspectorsResolver],
  )

  const [inspectorName, setInspectorName] = useState<string | null>(() =>
    resolveInspectorName(params.inspect),
  )

  // Handle inspector name changes from URL
  const inspectParamRef = useRef<string | undefined>(params.inspect)
  useEffect(() => {
    if (inspectParamRef.current !== params.inspect) {
      inspectParamRef.current = params.inspect
      setInspectorName(resolveInspectorName(params.inspect))
    }
  }, [params.inspect])

  const currentInspector = useMemo(
    () => inspectors?.find((i) => i.name === inspectorName),
    [inspectors, inspectorName],
  )
  const historyInspector = useMemo(
    () => inspectors.find((i) => i.name === HISTORY_INSPECTOR_NAME),
    [inspectors],
  )

  const changesOpen = currentInspector?.name === HISTORY_INSPECTOR_NAME
  const activeTab = resolveChangesInspectorTab(params.changesInspectorTab)

  const {recordOpenIntent, recordOpenTab} = useDocumentHistoryTelemetry({changesOpen, activeTab})

  const closeInspector = useCallback(
    (closeInspectorName?: string) => {
      const inspector = closeInspectorName && inspectors.find((i) => i.name === closeInspectorName)

      if (closeInspectorName && !inspector) {
        console.warn(`No inspector named "${closeInspectorName}"`)
        return
      }

      if (!currentInspector) {
        return
      }

      if (inspector) {
        const result = inspector.onClose?.({params}) ?? {params}

        setInspectorName(null)
        inspectParamRef.current = undefined

        setParams({...result.params, inspect: undefined})

        return
      }

      if (currentInspector) {
        const result = currentInspector.onClose?.({params}) ?? {params}

        setInspectorName(null)
        inspectParamRef.current = undefined

        setParams({...result.params, inspect: undefined})
      }
    },
    [currentInspector, inspectors, params, setParams],
  )

  const openInspector = useCallback(
    (nextInspectorName: string, paneParams?: Record<string, string>) => {
      const nextInspector = inspectors.find((i) => i.name === nextInspectorName)

      if (!nextInspector) {
        console.warn(`No inspector named "${nextInspectorName}"`)
        return
      }

      // if the inspector is already open, only update params
      if (currentInspector?.name === nextInspector.name) {
        setParams({...params, ...paneParams, inspect: nextInspector.name})
        return
      }

      let currentParams = params

      if (currentInspector) {
        const closeResult = nextInspector.onClose?.({params: currentParams}) ?? {
          params: currentParams,
        }

        currentParams = closeResult.params
      }

      const result = nextInspector.onOpen?.({params: currentParams}) ?? {params: currentParams}

      setInspectorName(nextInspector.name)
      inspectParamRef.current = nextInspector.name

      const nextParams: Record<string, string | undefined> = {
        ...result.params,
        ...paneParams,
        inspect: nextInspector.name,
      }

      if (nextInspector.name === HISTORY_INSPECTOR_NAME) {
        recordOpenTab(resolveChangesInspectorTab(nextParams.changesInspectorTab))
      }

      setParams(nextParams)
    },
    [currentInspector, inspectors, params, recordOpenTab, setParams],
  )
  const handleHistoryClose = useCallback(() => {
    if (historyInspector) {
      closeInspector(historyInspector.name)
    }
  }, [closeInspector, historyInspector])

  const handleHistoryOpen = useCallback(
    (openPath: DocumentHistoryOpenPath) => {
      if (!features.reviewChanges) {
        return
      }

      if (historyInspector) {
        recordOpenIntent(openPath)
        openInspector(historyInspector.name, {changesInspectorTab: 'review'})
      }
    },
    [features.reviewChanges, openInspector, historyInspector, recordOpenIntent],
  )

  const handleInspectorAction = useCallback(
    (item: PaneMenuItem) => {
      if (typeof item.action !== 'string') return false
      const nextInspectorName = item.action.slice(INSPECT_ACTION_PREFIX.length)
      const nextInspector = inspectors.find((i) => i.name === nextInspectorName)

      if (nextInspector) {
        if (nextInspector.name === inspectorName) {
          closeInspector(nextInspector.name)
        } else {
          if (nextInspector.name === HISTORY_INSPECTOR_NAME) {
            recordOpenIntent('pane_menu')
          }
          openInspector(nextInspector.name)
        }
        return true
      }
      return false
    },
    [closeInspector, inspectorName, inspectors, openInspector, recordOpenIntent],
  )

  return {
    changesOpen,
    currentInspector,
    inspectors,
    closeInspector,
    openInspector,
    handleHistoryClose,
    handleHistoryOpen,
    handleInspectorAction,
  }
}
