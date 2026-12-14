import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {TabList} from '@astryxdesign/core/TabList'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {CloseIcon} from '@sanity/icons/Close'
import {InfoOutlineIcon} from '@sanity/icons/InfoOutline'
import * as stylex from '@stylexjs/stylex'
import {useState} from 'react'
import {type DocumentInspectorProps, type TargetPerspective, usePerspective} from 'sanity'
import {Translate, useTranslation, type TFunction} from 'sanity/i18n'

import {StudioCard} from '../../../../../core/astryx'
import {isReleaseDocument} from '../../../../../core/releases/store/types'
import {Button} from '../../../../../ui-components/button/Button'
import {Tab} from '../../../../../ui-components/tab/Tab'
import {Tooltip} from '../../../../../ui-components/tooltip/Tooltip'
import {usePaneRouter} from '../../../../components/paneRouter/usePaneRouter'
import {structureLocaleNamespace} from '../../../../i18n'
import {
  type ChangesInspectorTab,
  HISTORY_INSPECTOR_NAME,
  resolveChangesInspectorTab,
} from '../../constants'
import {textStyles} from '../../textStyles'
import {EventsInspector} from './EventsInspector'
import {EventsSelector} from './EventsSelector'

const NOOP = () => {}

const ICON_STYLE = {margin: '-0.3125rem'}

const layoutStyles = stylex.create({
  fadeIn: {
    opacity: 0,
    transitionDuration: '200ms',
    transitionProperty: 'opacity',
  },
  fadeInReady: {
    opacity: 1,
  },
  tabs: {
    flex: 1,
  },
  panel: {
    flex: 1,
    minHeight: 0,
  },
  tooltipIcon: {
    display: 'inline-flex',
  },
  layout1: {
    marginBlockEnd: primitives['--sanity-space-3'],
    marginInline: primitives['--sanity-space-3'],
  },
  layout2: {
    flexBasis: '0%',
    flexGrow: 1,
  },
})

export function ChangesTabs(props: DocumentInspectorProps) {
  const {params, setParams} = usePaneRouter()
  const [parentRef, setParentRef] = useState<HTMLElement | null>(null)
  const {t} = useTranslation(structureLocaleNamespace)
  const {t: tCore} = useTranslation()
  const isReady = params?.inspect === HISTORY_INSPECTOR_NAME
  const {selectedPerspective} = usePerspective()

  const paneRouterTab = resolveChangesInspectorTab(params?.changesInspectorTab)

  const setPaneRouterTab = (tab: ChangesInspectorTab) =>
    setParams({
      ...params,
      changesInspectorTab: tab,
      // Reset the since when changing the tab, as it's not relevant for the history tab
      since: tab === 'history' ? undefined : params?.since,
    })

  return (
    <VStack
      padding={0}
      height="100%"
      data-ready={isReady ? '' : undefined}
      ref={setParentRef}
      xstyle={[layoutStyles.fadeIn, isReady && layoutStyles.fadeInReady]}
    >
      <StudioCard paddingBottom={1}>
        <HStack align="center" padding={3} gap={2}>
          <TabList
            role="tablist"
            value={paneRouterTab === 'history' ? 'history-tab' : 'changes-tab'}
            onChange={NOOP}
            xstyle={layoutStyles.tabs}
          >
            <Tab
              aria-controls="history-panel"
              id="history-tab"
              label={t('changes.tab.history')}
              onClick={() => setPaneRouterTab('history')}
              selected={paneRouterTab === 'history'}
            />
            <Tab
              aria-controls="review-changes-panel"
              id="changes-tab"
              label={t('changes.tab.review-changes')}
              onClick={() => setPaneRouterTab('review')}
              selected={paneRouterTab === 'review'}
            />
          </TabList>
          <Button
            aria-label={tCore('changes.action.close-label')}
            icon={CloseIcon}
            mode="bleed"
            onClick={props.onClose}
            tooltipProps={{content: t('document-inspector.close-button.tooltip')}}
          />
        </HStack>
      </StudioCard>
      <StudioCard padding={2} tone="neutral" border radius={3} xstyle={layoutStyles.layout1}>
        <HStack gap={2} align="start">
          <Tooltip
            portal
            placement="bottom-end"
            boundaryElement={parentRef}
            content={
              <VStack padding={1} xstyle={layoutStyles.layout2}>
                <Text type="supporting" color="inherit" as="div" hasCapsize>
                  <Translate t={t} i18nKey="changes.banner.tooltip" />
                </Text>
              </VStack>
            }
          >
            <span {...stylex.props(layoutStyles.tooltipIcon)}>
              <Icon size="sm" icon={InfoOutlineIcon} style={ICON_STYLE} xstyle={textStyles.muted} />
            </span>
          </Tooltip>
          <Text size="xsm" color="inherit" as="div" hasCapsize xstyle={textStyles.muted}>
            <Translate
              t={t}
              values={{
                perspective: perspectiveLabel(selectedPerspective, {t, tCore}),
              }}
              i18nKey="changes.banner.description"
            />
          </Text>
        </HStack>
      </StudioCard>

      <div
        {...stylex.props(layoutStyles.panel)}
        aria-labelledby="history-tab"
        hidden={paneRouterTab !== 'history'}
        id="history-panel"
        role="tabpanel"
      >
        <EventsSelector showList={paneRouterTab === 'history'} />
      </div>

      <div
        {...stylex.props(layoutStyles.panel)}
        aria-labelledby="review-tab"
        hidden={paneRouterTab !== 'review'}
        id="review-panel"
        role="tabpanel"
      >
        {paneRouterTab === 'review' ? (
          <EventsInspector showChanges={paneRouterTab === 'review'} />
        ) : null}
      </div>
    </VStack>
  )
}

function perspectiveLabel(
  perspective: TargetPerspective,
  {t, tCore}: {t: TFunction; tCore: TFunction},
): string {
  if (isReleaseDocument(perspective)) {
    return perspective.metadata.title || tCore('release.placeholder-untitled-release')
  }

  if (perspective === 'drafts') {
    return t('compare-versions.status.draft')
  }

  if (perspective === 'published') {
    return t('compare-versions.status.published')
  }

  return perspective
}
