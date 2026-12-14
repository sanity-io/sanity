import {VStack} from '@astryxdesign/core/VStack'
import * as stylex from '@stylexjs/stylex'
import {type ErrorInfo, useCallback, useEffect, useMemo, useState} from 'react'
import {useTranslation} from 'sanity/i18n'

import {getPublishedId} from '../../core/util/draftUtils'
import {PaneLayout} from '../../structure/components/pane/PaneLayout'
import {ORDER_BY_IDS_PARAM_FIELD} from '../../structure/panes/documentList/orderByIdsParam'
import {PaneContainer as StructureDocumentListPane} from '../../structure/panes/documentList/PaneContainer'
import {StructureToolProvider} from '../../structure/StructureToolProvider'
import {type PaneNode} from '../../structure/types'
import {ErrorBoundary} from '../../ui-components/errorBoundary/ErrorBoundary'
import {ErrorCard} from '../components/ErrorCard'
import {ErrorDetails} from '../components/ErrorDetails'
import {presentationLocaleNamespace} from '../i18n'
import {PresentationPaneRouterProvider} from '../paneRouter/PresentationPaneRouterProvider'
import {
  type MainDocumentState,
  type PresentationNavigate,
  type PresentationSearchParams,
  type StructureDocumentPaneParams,
} from '../types'
import {usePresentationTool} from '../usePresentationTool'

const styles = stylex.create({
  root: {
    flexBasis: '0%',
    flexGrow: 1,
  },
})

// The pane inside sets its own `max-width` inline, so the override needs `!important`. StyleX has
// no child selectors, hence the stylesheet.
const ROOT_CSS = `[data-presentation-document-list] > div { max-width: none !important; }`

/**
 * Visual page order seeds the list; `refs` then appends any documents visual
 * editing did not report. `refs` ids are normalised to published ids (they carry
 * draft/version variants); `visualOrderPublishedIds` already are.
 */
export function deriveOrderedIds({
  visualOrderPublishedIds,
  refs,
  mainDocumentId,
}: {
  visualOrderPublishedIds: string[]
  refs: {_id: string; _type: string}[]
  mainDocumentId?: string
}): string[] {
  const seenPublishedIds = new Set<string>()
  const candidatePublishedIds = [
    ...visualOrderPublishedIds,
    ...refs.map((ref) => getPublishedId(ref._id)),
  ]

  return candidatePublishedIds.reduce<string[]>((accumulatedIds, publishedId) => {
    if (publishedId === mainDocumentId || seenPublishedIds.has(publishedId)) {
      return accumulatedIds
    }
    seenPublishedIds.add(publishedId)
    accumulatedIds.push(publishedId)
    return accumulatedIds
  }, [])
}

export function DocumentListPane(props: {
  mainDocumentState?: MainDocumentState
  onEditReference: PresentationNavigate
  onStructureParams: (params: StructureDocumentPaneParams) => void
  searchParams: PresentationSearchParams
  refs: {_id: string; _type: string}[]
  visualOrderPublishedIds: string[]
}): React.JSX.Element {
  const {
    mainDocumentState,
    onEditReference,
    onStructureParams,
    searchParams,
    refs,
    visualOrderPublishedIds,
  } = props

  const {t} = useTranslation(presentationLocaleNamespace)
  const {devMode} = usePresentationTool()

  const ids = useMemo(
    () =>
      deriveOrderedIds({
        visualOrderPublishedIds,
        refs,
        mainDocumentId: mainDocumentState?.document?._id,
      }),
    [mainDocumentState, refs, visualOrderPublishedIds],
  )

  const pane: Extract<PaneNode, {type: 'documentList'}> = useMemo(
    () => ({
      id: 'presentationDocumentsOnPage',
      options: {
        filter: '_id in $ids',
        params: {ids},
        defaultOrdering: [{field: ORDER_BY_IDS_PARAM_FIELD, direction: 'asc'}],
      },
      schemaTypeName: '',
      title: t('document-list-pane.document-list.title'),
      type: 'documentList',
      menuItemGroups: [{id: 'sorting'}],
      menuItems: [
        {
          group: 'sorting',
          action: 'setSortOrder',
          i18n: {
            title: {
              key: 'document-list-pane.ordering.by-appearance',
              ns: presentationLocaleNamespace,
            },
          },
          title: 'By appearance',
          params: {by: [{field: ORDER_BY_IDS_PARAM_FIELD, direction: 'asc'}]},
        },
        {
          group: 'sorting',
          action: 'setSortOrder',
          i18n: {
            title: {
              key: 'document-list-pane.ordering.last-edited',
              ns: presentationLocaleNamespace,
            },
          },
          title: 'Last edited',
          params: {by: [{field: '_updatedAt', direction: 'desc'}]},
        },
      ],
      suppressRestoreDefaultMenuItems: true,
    }),
    // Pane id drives the preference key (global across pages). Avoid `$`: the
    // preferences API rejects it in a key.
    [ids, t],
  )

  const [errorParams, setErrorParams] = useState<{
    info: ErrorInfo
    error: Error
  } | null>(null)

  const handleRetry = useCallback(() => setErrorParams(null), [])

  const [structureParams] = useState(() => ({}))

  // Reset error state when `refs` value changes
  // oxlint-disable-next-line react/exhaustive-effect-dependencies, react/set-state-in-effect -- pre-existing violation, to be fixed in a follow-up
  useEffect(() => setErrorParams(null), [refs])

  if (errorParams) {
    return (
      <ErrorCard flex={1} message={t('document-list-pane.error.text')} onRetry={handleRetry}>
        {devMode && (
          // show runtime error message in dev mode
          <ErrorDetails label={t('presentation-error.label')}>
            {errorParams.error.message}
          </ErrorDetails>
        )}
      </ErrorCard>
    )
  }

  return (
    <ErrorBoundary onCatch={setErrorParams}>
      <PaneLayout height="fill">
        <StructureToolProvider>
          <PresentationPaneRouterProvider
            onEditReference={onEditReference}
            onStructureParams={onStructureParams}
            structureParams={structureParams}
            searchParams={searchParams}
            refs={refs}
          >
            <VStack data-presentation-document-list="" xstyle={styles.root}>
              <style href="sanity-presentation-document-list" precedence="default">
                {ROOT_CSS}
              </style>
              <StructureDocumentListPane
                index={0}
                itemId="$root"
                pane={pane}
                // oxlint-disable-next-line @sanity/i18n/no-attribute-string-literals
                paneKey="$root"
              />
            </VStack>
          </PresentationPaneRouterProvider>
        </StructureToolProvider>
      </PaneLayout>
    </ErrorBoundary>
  )
}
