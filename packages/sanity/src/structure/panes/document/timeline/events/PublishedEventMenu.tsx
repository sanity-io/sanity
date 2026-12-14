import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {useTelemetry} from '@sanity/telemetry/react'
import * as stylex from '@stylexjs/stylex'
import {type ComponentProps, type ReactNode, useCallback} from 'react'
import {type PublishDocumentVersionEvent, useWorkspace} from 'sanity'
import {Translate, useTranslation} from 'sanity/i18n'
import {IntentLink} from 'sanity/router'

import {StudioCard, usePortal} from '../../../../../core/astryx'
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
import {usePaneRouter} from '../../../../components/paneRouter/usePaneRouter'
import {structureLocaleNamespace} from '../../../../i18n'
import {TIMELINE_MENU_PORTAL} from '../../constants'

type BadgeTone = ComponentProps<typeof VersionInlineBadge>['$tone']

function VersionBadge({children, tone}: {children?: React.ReactNode; tone?: BadgeTone}) {
  return <VersionInlineBadge $tone={tone}>{children}</VersionInlineBadge>
}

const styles = stylex.create({
  row: {
    textAlign: 'start',
    width: '100%',
  },
})

/**
 * A menu row with rich content, which the studio's `MenuItem` (one line of text) does not take. The
 * menus find their rows by `data-ui="MenuItem"`, so this one is a row to them.
 */
function RichMenuItem(props: {
  children?: ReactNode
  disabled?: boolean
  onClick?: () => void
  padding?: number
}) {
  const {children, disabled, onClick, padding = 3} = props
  return (
    <StudioCard
      as="button"
      data-ui="MenuItem"
      disabled={disabled}
      onClick={onClick}
      padding={padding}
      radius={2}
      role="menuitem"
      tabIndex={-1}
      type="button"
      xstyle={styles.row}
    >
      {children}
    </StudioCard>
  )
}

export function PublishedEventMenu({event}: {event: PublishDocumentVersionEvent}) {
  const {t} = useTranslation(structureLocaleNamespace)
  const {t: tCore} = useTranslation()
  const telemetry = useTelemetry()
  const portalContext = usePortal()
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
              <IntentLink
                intent={RELEASES_INTENT}
                params={{id: getReleaseIdFromReleaseDocumentId(release._id)}}
                onClick={() =>
                  telemetry.log(ReleaseDetailLinkClicked, {location: 'document_history'})
                }
                style={{textDecoration: 'none'}}
              >
                <RichMenuItem padding={3}>
                  <HStack align="center" justify="start">
                    <Text type="supporting" color="inherit" as="div" hasCapsize>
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
                  </HStack>
                </RichMenuItem>
              </IntentLink>
              <RichMenuItem onClick={handleOpenReleaseDocument}>
                <HStack align="center" justify="start">
                  <Text type="supporting" color="inherit" as="div" hasCapsize>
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
                </HStack>
              </RichMenuItem>
            </>
          ) : (
            <RichMenuItem onClick={handleOpenDraftDocument} disabled={!event.versionRevisionId}>
              <HStack align="center">
                <Text type="supporting" color="inherit" as="div" hasCapsize>
                  <Translate
                    components={{VersionBadge}}
                    componentProps={{tone: 'caution' as const}}
                    i18nKey="events.open.draft"
                    t={t}
                  />
                </Text>
              </HStack>
            </RichMenuItem>
          )}
        </Menu>
      }
      popover={{
        // when used inside the timeline menu we want to keep the element inside the popover, to avoid closing the popover when clicking expand.
        portal: portalContext.elements?.[TIMELINE_MENU_PORTAL] ? TIMELINE_MENU_PORTAL : true,
        placement: 'bottom',
        fallbackPlacements: ['bottom-end', 'bottom-start'],
      }}
    />
  )
}
