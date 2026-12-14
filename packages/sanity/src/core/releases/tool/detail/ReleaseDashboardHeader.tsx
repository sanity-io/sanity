import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {type ReleaseDocument} from '@sanity/client'
import {ChevronRightIcon} from '@sanity/icons/ChevronRight'
import {RestoreIcon} from '@sanity/icons/Restore'
import * as stylex from '@stylexjs/stylex'
import {type Dispatch, type SetStateAction, useCallback} from 'react'
import {useRouter} from 'sanity/router'

import {Button} from '../../../../ui-components/button/Button'
import {DetailBackButton} from '../../../components/detailLayout'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {useWorkspace} from '../../../studio/workspace'
import {releasesLocaleNamespace} from '../../i18n'
import {containerStyles} from '../components/containerStyles'
import {GROUP_SEARCH_PARAM_KEY} from '../overview/queryParamUtils'
import {CopyReleaseActions} from './CopyReleaseActions'
import {ReleaseActionRail} from './ReleaseActionRail'
import {type ReleaseInspector} from './ReleaseDetail'
import {type DocumentInRelease} from './types'

const layout = stylex.create({
  padding12: {padding: 12},
  flexBasis0FlexGrow1: {flexBasis: '0%', flexGrow: 1},
  flexLayout: {flexBasis: 'auto', flexGrow: 0, flexShrink: 0},
  boxLayout: {paddingBlock: 8, flexBasis: 'auto', flexGrow: 0, flexShrink: 0},
  padding8: {padding: 8},
})

export function ReleaseDashboardHeader(props: {
  documents: DocumentInRelease[]
  inspector: ReleaseInspector | undefined
  release: ReleaseDocument
  setInspector: Dispatch<SetStateAction<ReleaseInspector | undefined>>
}) {
  const {documents, inspector, release, setInspector} = props
  const {t} = useTranslation(releasesLocaleNamespace)
  const {t: tCore} = useTranslation()
  const title = release.metadata.title || tCore('release.placeholder-untitled-release')
  const router = useRouter()

  // Behind beta.variants the Share/Activity actions move into the table's command lane (one action
  // lane). Production keeps them in the header until the flag flips.
  const {beta} = useWorkspace()
  const variantsEnabled = Boolean(beta?.variants?.enabled)

  const handleNavigateToReleasesList = useCallback(() => {
    const isReleaseOpen = release.state !== 'archived' && release.state !== 'published'

    router.navigate({
      _searchParams: isReleaseOpen ? undefined : [[GROUP_SEARCH_PARAM_KEY, 'archived']],
    })
  }, [release.state, router])

  const handleActivityClick = useCallback(() => {
    setInspector((prev) => (prev === 'activity' ? undefined : 'activity'))
  }, [setInspector])

  const headerContent = (
    <div {...stylex.props(layout.padding12)}>
      <HStack align="start">
        <HStack align="center" xstyle={layout.flexBasis0FlexGrow1}>
          {variantsEnabled ? (
            // A single back affordance — the release title already headlines the pane below, so
            // the breadcrumb's repeat of it is dropped. Mirrors the Variants detail's back arrow.
            <DetailBackButton
              text={t('overview.back-to-all-releases')}
              onClick={handleNavigateToReleasesList}
              testId="back-to-releases-button"
            />
          ) : (
            <>
              <HStack xstyle={layout.flexLayout}>
                <Button
                  mode="bleed"
                  onClick={handleNavigateToReleasesList}
                  text={t('overview.title')}
                  padding={2}
                  data-testid="back-to-releases-button"
                />
              </HStack>
              <div {...stylex.props(layout.boxLayout)}>
                <Icon icon={ChevronRightIcon} size="md" style={{margin: '-0.375rem'}} />
              </div>
              <div style={{maxWidth: '300px'}} {...stylex.props(layout.padding8)}>
                <Text
                  as="div"
                  hasCapsize
                  type="supporting"
                  weight="semibold"
                  maxLines={1}
                  hasTruncateTooltip={false}
                  style={release.metadata.title ? undefined : {opacity: 0.5}}
                >
                  {title}
                </Text>
              </div>
            </>
          )}
        </HStack>

        {variantsEnabled ? (
          // The F-pattern action rail: the release's primary action (Run release / Publish /
          // Schedule / …) and its overflow menu sit top-right, where the eye lands first, instead
          // of in a bottom footer. The footer is dropped in beta (see ReleaseDetail). Copy + Activity
          // sit alongside it here rather than in the table's command lane: the header always renders,
          // so they stay reachable even when the table is loading, errored, or an empty
          // cardinality-one release (where the command lane is not mounted).
          <HStack align="center" gap={2} xstyle={layout.flexLayout}>
            <CopyReleaseActions release={release} />
            <Button
              data-testid="activity-button"
              icon={RestoreIcon}
              mode="bleed"
              onClick={handleActivityClick}
              padding={2}
              selected={inspector === 'activity'}
              gap={2}
              text={t('dashboard.details.activity')}
            />
            <ReleaseActionRail release={release} documents={documents} />
          </HStack>
        ) : (
          <HStack gap={2} xstyle={layout.flexLayout}>
            <CopyReleaseActions release={release} />
            <Button
              icon={RestoreIcon}
              mode="bleed"
              onClick={handleActivityClick}
              padding={2}
              selected={inspector === 'activity'}
              gap={2}
              text={t('dashboard.details.activity')}
            />
          </HStack>
        )}
      </HStack>
    </div>
  )

  // Only the beta layout constrains the header to the width={3} gutter shared with the new
  // details/table panes below. With variants off the details and table stay on the old full-bleed
  // path, so the header must too — otherwise a centered/constrained header sits over a full-width
  // table, the hybrid layout flagged in review. Production padding is preserved by the inner Box
  // (on main the parent Card supplied padding={3}; the redesign moved it here).
  return variantsEnabled ? (
    <VStack xstyle={containerStyles.size3}>{headerContent}</VStack>
  ) : (
    headerContent
  )
}
