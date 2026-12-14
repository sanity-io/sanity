import {ErrorOutlineIcon} from '@sanity/icons/ErrorOutline'
import {Text, Box, Flex, VStack, Icon} from '@sanity/ui'
import {motion} from 'motion/react'
import {useEffect, useMemo, useState} from 'react'
import {useRouter} from 'sanity/router'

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
import {ReleaseSummary} from './ReleaseSummary'
import {useReleaseDocuments} from './useReleaseDocuments'

export type ReleaseInspector = 'activity'
const MotionBox = motion.create(Box)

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
          <MotionBox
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
          </MotionBox>
        </Box>
      )
    }
    if (!releaseInDetail) return null

    return (
      <ReleaseSummary isLoading={documentsLoading} documents={results} release={releaseInDetail} />
    )
  }, [bundleDocumentsError, documentsLoading, releaseInDetail, results, t])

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
        flexDirection="column"
        flexBasis="0%"
        flexGrow={1}
        height="100%"
        overflow="hidden"
        style={{position: 'relative'}}
      >
        <Box tone="default" flexBasis="auto" flexGrow={0} flexShrink={0}>
          <ReleaseDashboardHeader
            documents={results}
            release={releaseInDetail}
            inspector={inspector}
            setInspector={setInspector}
          />
        </Box>

        <Flex flexBasis="0%" flexGrow={1}>
          <Flex flexDirection="column" flexBasis="0%" flexGrow={1} height="100%">
            <Box tone="default" flexBasis="0%" flexGrow={1} flexShrink={1} overflow="auto">
              <ReleaseDashboardDetails
                release={releaseInDetail}
                documents={results}
                events={releaseEvents.events}
                loading={documentsLoading}
              />
              {detailContent}
            </Box>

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
