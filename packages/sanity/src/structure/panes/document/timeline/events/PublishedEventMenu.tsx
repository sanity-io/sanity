import {useTelemetry} from '@sanity/telemetry/react'
import {type ComponentProps, useCallback} from 'react'
import {type PublishDocumentVersionEvent, useWorkspace} from 'sanity'
import {Translate, useTranslation} from 'sanity/i18n'
import {IntentLink} from 'sanity/router'
import {Text} from '@sanity/ui'

import {ContextMenuButton} from '../../../../../core/components/contextMenuButton/ContextMenuButton'
import {useSetPerspective} from '../../../../../core/perspective/useSetPerspective'
import {ReleaseDetailLinkClicked} from '../../../../../core/releases/__telemetry__/releases.telemetry'
import {ReleaseTitle} from '../../../../../core/releases/components/ReleaseTitle'
import {VersionInlineBadge} from '../../../../../core/releases/components/VersionInlineBadge'
import {RELEASES_INTENT} from '../../../../../core/releases/plugin'
import {isReleaseDocument} from '../../../../../core/releases/store/types'
import {useAllReleases} from '../../../../../core/releases/store/useAllReleases'
import {getReleaseDocumentIdFromReleaseId} from '../../../../../core/releases/util/getReleaseDocumentIdFromReleaseId'
import {getReleaseIdFromReleaseDocumentId} from '../../../../../core/releases/util/getReleaseIdFromReleaseDocumentId'
import {getReleaseTone} from '../../../../../core/releases/util/getReleaseTone'
import {getVersionFromId} from '../../../../../core/util/draftUtils'
import {Menu} from '../../../../../ui-components/menu/Menu'
import {MenuButton} from '../../../../../ui-components/menuButton/MenuButton'
import {MenuItem} from '../../../../../ui-components/menuItem/MenuItem'
import {usePaneRouter} from '../../../../components/paneRouter/usePaneRouter'
import {structureLocaleNamespace} from '../../../../i18n'

const POPOVER_PROPS = {placement: 'bottom'} as const

function VersionBadge({
  children,
  tone,
}: {
  children?: React.ReactNode
  tone?: ComponentProps<typeof VersionInlineBadge>['$tone']
}) {
  return <VersionInlineBadge $tone={tone}>{children}</VersionInlineBadge>
}

export function PublishedEventMenu({event}: {event: PublishDocumentVersionEvent}) {
  const {t} = useTranslation(structureLocaleNamespace)
  const {t: tCore} = useTranslation()
  const telemetry = useTelemetry()
  const {params, setParams} = usePaneRouter()
  const setPerspective = useSetPerspective()
  const {document} = useWorkspace()
  const {
    drafts: {enabled: isDraftModelEnabled},
  } = document

  const handleOpenReleaseDocument = useCallback(() => {
    setParams({
      ...params,
      rev: event.versionRevisionId || '@lastPublished',
      since: undefined,
      historyEvent: event.id,
      historyVersion: getVersionFromId(event.versionId),
    })
  }, [setParams, params, event])

  const handleOpenDraftDocument = useCallback(() => {
    setParams({
      ...params,
      rev: event.versionRevisionId,
      preserveRev: 'true',
      since: undefined,
    })
    setTimeout(() => {
      // A bug is generated when we change the perspective and the params at the same time
      // Resetting the params to the value it had before, because the paneRouter uses the previous value
      setPerspective(isDraftModelEnabled ? 'drafts' : 'published')
    }, 100)
  }, [setParams, params, event.versionRevisionId, setPerspective, isDraftModelEnabled])

  // Resolve the release behind a release publish. When the release is missing from the store
  // (e.g. it was deleted) a stub {_id} keeps the release indicated but disables the menu;
  // draft publishes have no releaseId.
  const {map: releasesMap} = useAllReleases()
  const releaseDocumentId = event.releaseId
    ? getReleaseDocumentIdFromReleaseId(event.releaseId)
    : undefined
  const release = releaseDocumentId
    ? releasesMap.get(releaseDocumentId) || {_id: releaseDocumentId, metadata: undefined}
    : undefined

  const releaseTitle = release?.metadata?.title
  const releaseFallback = tCore('release.placeholder-untitled-release')

  const releaseBadgeTone = release
    ? isReleaseDocument(release)
      ? getReleaseTone(release)
      : 'default'
    : undefined
  const isMenuDisabled = release && !isReleaseDocument(release)

  return (
    <MenuButton
      id={`timeline-item-menu-button-${event.versionId}`}
      button={
        <ContextMenuButton
          aria-label={t('timeline-item.menu-button.aria-label')}
          tooltipProps={{
            content: isMenuDisabled
              ? t('timeline-item.not-found-release.tooltip', {
                  releaseId: release?._id
                    ? getReleaseIdFromReleaseDocumentId(release._id)
                    : undefined,
                })
              : t('timeline-item.menu-button.tooltip'),
          }}
          disabled={isMenuDisabled}
        />
      }
      menu={
        <Menu padding={1}>
          {release ? (
            <>
              <MenuItem
                as={IntentLink}
                intent={RELEASES_INTENT}
                params={{id: getReleaseIdFromReleaseDocumentId(release._id)}}
                onClick={() =>
                  telemetry.log(ReleaseDetailLinkClicked, {location: 'document_history'})
                }
                renderMenuItem={() => (
                  <Text size={1} style={{color: 'var(--card-fg-color)'}} as="div" trim={true}>
                    <ReleaseTitle title={releaseTitle} fallback={releaseFallback}>
                      {({displayTitle}) => (
                        <Translate
                          components={{VersionBadge}}
                          componentProps={{tone: releaseBadgeTone}}
                          i18nKey="events.open.release"
                          values={{
                            releaseTitle: displayTitle,
                          }}
                          t={t}
                        />
                      )}
                    </ReleaseTitle>
                  </Text>
                )}
              />
              <MenuItem
                onClick={handleOpenReleaseDocument}
                renderMenuItem={() => (
                  <Text size={1} style={{color: 'var(--card-fg-color)'}} as="div" trim={true}>
                    <ReleaseTitle title={releaseTitle} fallback={releaseFallback}>
                      {({displayTitle}) => (
                        <Translate
                          components={{VersionBadge}}
                          componentProps={{tone: releaseBadgeTone}}
                          i18nKey="events.inspect.release"
                          values={{
                            releaseTitle: displayTitle,
                          }}
                          t={t}
                        />
                      )}
                    </ReleaseTitle>
                  </Text>
                )}
              />
            </>
          ) : (
            <MenuItem
              onClick={handleOpenDraftDocument}
              disabled={!event.versionRevisionId}
              renderMenuItem={() => (
                <Text size={1} style={{color: 'var(--card-fg-color)'}} as="div" trim={true}>
                  <Translate
                    components={{VersionBadge}}
                    componentProps={{tone: 'caution' as const}}
                    i18nKey="events.open.draft"
                    t={t}
                  />
                </Text>
              )}
            />
          )}
        </Menu>
      }
      popover={POPOVER_PROPS}
    />
  )
}
