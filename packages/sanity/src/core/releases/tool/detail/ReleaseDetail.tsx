import {ErrorOutlineIcon} from '@sanity/icons/ErrorOutline'
import {Card} from '@sanity/ui'
import {motion} from 'motion/react'
import {useCallback, useEffect, useMemo, useState} from 'react'
import {useRouter} from 'sanity/router'
import {Text, Box, Flex, VStack, Icon} from 'ui5'

import {LoadingBlock} from '../../../components/loadingBlock/LoadingBlock'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {useWorkspace} from '../../../studio/workspace'
import {isCardinalityOneRelease} from '../../../util/releaseUtils'
import {releasesLocaleNamespace} from '../../i18n'
import {useActiveReleases} from '../../store/useActiveReleases'
import {useArchivedReleases} from '../../store/useArchivedReleases'
import {type ReleasesRouterState} from '../../types/router'
import {getReleaseIdFromReleaseDocumentId} from '../../util/getReleaseIdFromReleaseDocumentId'
import {RELEASE_NOT_FOUND_SEARCH_PARAM_KEY} from '../overview/queryParamUtils'
import {useReleaseEvents} from './events/useReleaseEvents'
import {ReleaseDashboardActivityPanel} from './ReleaseDashboardActivityPanel'
import {ReleaseDashboardDetails} from './ReleaseDashboardDetails'
import {ReleaseDashboardFooter} from './ReleaseDashboardFooter'
import {ReleaseDashboardHeader} from './ReleaseDashboardHeader'
import {ReleaseDocumentEditorPanel} from './ReleaseDocumentEditorPanel'
import {findReleaseDocument, useReleaseDocumentSelection} from './releaseDocumentSelection'
import {ReleaseSummary} from './ReleaseSummary'
import {useReleaseDocuments} from './useReleaseDocuments'

export type ReleaseInspector = 'activity'
const MotionCard = motion.create(Card)

export function ReleaseDetail() {
  const router = useRouter()
  const [inspector, setInspector] = useState<ReleaseInspector | undefined>(undefined)
  const {t} = useTranslation(releasesLocaleNamespace)
  const {beta, releases} = useWorkspace()
  // Behind beta.variants the action cluster moves to the top rail and the footer is dropped.
  const variantsEnabled = Boolean(beta?.variants?.enabled)
  const releasesEnabled = Boolean(releases?.enabled)
  const {releaseId: releaseIdRaw}: ReleasesRouterState = router.state
  const releaseId = decodeURIComponent(releaseIdRaw || '')
  const {data, loading} = useActiveReleases()
  const {data: archivedReleases} = useArchivedReleases()

  const {
    loading: documentsLoading,
    results,
    error: bundleDocumentsError,
  } = useReleaseDocuments(releaseId)
  const releaseEvents = useReleaseEvents(releaseId)
  const {selectedDocumentId, selectDocument} = useReleaseDocumentSelection()

  // With content releases off, the tool lists scheduled drafts only: a link to a release reads as
  // not found, like a release that does not exist.
  const releaseInDetail = data
    .concat(archivedReleases)
    .find(
      (candidate) =>
        getReleaseIdFromReleaseDocumentId(candidate._id) === releaseId &&
        (releasesEnabled || isCardinalityOneRelease(candidate)),
    )

  const isNotFound = !loading && !releaseInDetail

  useEffect(() => {
    if (isNotFound) {
      router.navigate(
        {
          _searchParams: [[RELEASE_NOT_FOUND_SEARCH_PARAM_KEY, 'true']],
        },
        {replace: true},
      )
    }
  }, [isNotFound, router])

  const detailContent = useMemo(() => {
    if (bundleDocumentsError) {
      return (
        <Box padding={3}>
          <MotionCard
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            tone="critical"
            padding={4}
            radius={4}
          >
            <Flex gap={3}>
              <Icon
                size={1}
                style={{margin: '-0.375rem'}}
                icon={ErrorOutlineIcon}
                tone="critical"
              />
              <VStack gap={4}>
                <Text size={1} weight="semibold" as="div" trim={true} tone="critical">
                  {t('loading-release-documents.error.title')}
                </Text>
                <Text size={1} as="div" trim={true} tone="critical">
                  {t('loading-release-documents.error.description')}
                </Text>
              </VStack>
            </Flex>
          </MotionCard>
        </Box>
      )
    }
    if (!releaseInDetail) return null

    return (
      <ReleaseSummary
        isLoading={documentsLoading}
        documents={results}
        onEditDocument={selectDocument}
        release={releaseInDetail}
        selectedDocumentId={selectedDocumentId}
      />
    )
  }, [
    bundleDocumentsError,
    documentsLoading,
    releaseInDetail,
    results,
    selectDocument,
    selectedDocumentId,
    t,
  ])

  const selectedDocument =
    releaseInDetail?.state === 'active'
      ? findReleaseDocument(results, selectedDocumentId)
      : undefined
  const closeDocumentEditor = useCallback(() => selectDocument(undefined), [selectDocument])

  if (loading) {
    return (
      <LoadingBlock
        title={t('loading-release')}
        fill
        data-testid="release-documents-table-loader"
      />
    )
  }

  if (releaseInDetail) {
    return (
      // position:relative anchors the beta activity overlay to the whole detail pane, so the
      // right-anchored drawer covers the top action rail (Run release + menu) too — not just the
      // content below it.
      <Flex
        flexBasis="0%"
        flexGrow={1}
        height="100%"
        overflow="hidden"
        style={{position: 'relative'}}
      >
        <Flex flexDirection="column" flexBasis="0%" flexGrow={1} height="100%">
          <Card flex="none">
            <ReleaseDashboardHeader
              documents={results}
              release={releaseInDetail}
              inspector={inspector}
              setInspector={setInspector}
            />
          </Card>

          <Flex flexBasis="0%" flexGrow={1}>
            <Flex flexDirection="column" flexBasis="0%" flexGrow={1} height="100%">
              <Card flex={1} overflow="auto">
                <ReleaseDashboardDetails
                  release={releaseInDetail}
                  documents={results}
                  events={releaseEvents.events}
                  loading={documentsLoading}
                />
                {detailContent}
              </Card>

              {/* In beta the footer's action cluster moved to the top rail and its Created status
                  moved into the properties panel, so the footer is dropped entirely. */}
              {!variantsEnabled && (
                <ReleaseDashboardFooter
                  documents={results}
                  release={releaseInDetail}
                  events={releaseEvents.events}
                />
              )}
            </Flex>

            {/* Production: activity is an in-flow panel that pushes the content column aside. */}
            {!variantsEnabled && (
              <ReleaseDashboardActivityPanel
                events={releaseEvents}
                release={releaseInDetail}
                show={inspector === 'activity'}
              />
            )}
          </Flex>
        </Flex>

        {/* The editor takes the full height of the pane, so the header's actions sit beside it */}
        <ReleaseDocumentEditorPanel
          document={selectedDocument}
          onClose={closeDocumentEditor}
          release={releaseInDetail}
        />

        {/* Beta: activity floats as a right-anchored drawer over the entire pane (covering the
            rail), rather than pushing the layout. */}
        {variantsEnabled && (
          <ReleaseDashboardActivityPanel
            events={releaseEvents}
            release={releaseInDetail}
            show={inspector === 'activity'}
            overlay
            onClose={() => setInspector(undefined)}
          />
        )}
      </Flex>
    )
  }

  return null
}
