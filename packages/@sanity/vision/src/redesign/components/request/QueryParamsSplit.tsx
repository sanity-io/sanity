import {HStack} from '@astryxdesign/core/HStack'
import {VStack} from '@astryxdesign/core/VStack'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import {type ReactNode, useCallback, useLayoutEffect, useRef, useState, ViewTransition} from 'react'
import {useTranslation} from 'sanity/i18n'

import {visionLocaleNamespace} from '../../../i18n'
import {VisionLabel} from '../../../ui/VisionLabel'
import {VisionText} from '../../../ui/VisionText'
import {useContentSize} from '../../hooks/useContentSize'
import {useScrolledFromTop} from '../../hooks/useScrolledFromTop'
import {useVisionExperience, type VisionLayout} from '../../store/VisionActorContext'
import {cx} from '../../util/cx'
import {PANEL_HEADER_HEIGHT} from '../CollapsiblePanel'
import {bottomPanelSizeToFit} from '../fitPanelSize'
import {PANEL_PANE, PANEL_TRANSITION, startLayoutTransition} from '../panelTransitions'
import {useParamsSection} from '../queryTabLayout'
import * as styles from '../redesign.module.css'
import {ResizableSplit, SPLIT_HANDLE_SIZE} from '../ResizableSplit'
import {VisionTooltip, VisionTooltipTarget} from '../VisionTooltip'

/** The query editor keeps this much of the main area while the params are dragged taller */
const MIN_QUERY_HEIGHT = 120

/**
 * The params keep this much, header included, while the query is dragged taller: the same
 * minimum the query keeps, as the query and result panes share theirs
 */
const MIN_PARAMS_HEIGHT = MIN_QUERY_HEIGHT

/** The query editor and the params at their smallest */
export const MIN_QUERY_PARAMS_HEIGHT = MIN_QUERY_HEIGHT + SPLIT_HANDLE_SIZE + MIN_PARAMS_HEIGHT

/**
 * The params' floor for a split of this height. It is the 120 minimum while the query editor can
 * keep its own 120 beside it. The params are the primary pane, and a primary pane keeps its
 * minimum when the container cannot hold both, so a fixed 120 would leave the query a sliver in a
 * short column (the stacked request pane is only 160 tall, and its action bar takes part of
 * that). The floor then drops, never below the header, and the query keeps its minimum.
 */
function paramsMinHeight(splitHeight: number | undefined): number {
  if (splitHeight === undefined || splitHeight <= 0) return MIN_PARAMS_HEIGHT
  const besideTheQuery = splitHeight - MIN_QUERY_HEIGHT - SPLIT_HANDLE_SIZE
  return Math.round(Math.min(MIN_PARAMS_HEIGHT, Math.max(PANEL_HEADER_HEIGHT, besideTheQuery)))
}

/** How tall the params start out, header included, per layout */
const DEFAULT_PARAMS_HEIGHT: Record<VisionLayout, number> = {
  columns: 180,
  stacked: 160,
  mobile: 140,
}

export interface QueryParamsSplitProps {
  /** The query editor, above the params */
  query: ReactNode
  /** The params' toolbar actions, after their label: copy, format, the view menu, the actions */
  actions: ReactNode
  /** The params do not parse, which the header says */
  invalid: boolean
  /** The params editor or form */
  children: ReactNode
}

/**
 * The query editor above the params, as old Vision had them: Params is a section of its own,
 * with a header like the query's and the result's, resized by the divider between them down to
 * a minimum height, which gives way to the query editor's minimum when the column is too short
 * for both. Double-clicking the divider sizes it to the params.
 */
export function QueryParamsSplit(props: QueryParamsSplitProps) {
  const {query, actions, invalid, children} = props
  const {t} = useTranslation(visionLocaleNamespace)
  const {layout} = useVisionExperience()
  const {sizes, setSizes} = useParamsSection()
  const {scrolled, setScroller} = useScrolledFromTop()
  const containerRef = useRef<HTMLDivElement>(null)
  const [splitElement, setSplitElement] = useState<HTMLElement | null>(null)
  const splitHeight = useContentSize(splitElement)?.height
  const minHeight = paramsMinHeight(splitHeight)
  const size = sizes[layout] ?? DEFAULT_PARAMS_HEIGHT[layout]

  useLayoutEffect(() => {
    setSplitElement(
      containerRef.current?.querySelector<HTMLElement>(
        '[data-testid="vision-query-params-split"]',
      ) ?? null,
    )
  }, [])

  // As the bottom panels fit their open tab: the header and the params' own height, no shorter
  // than the minimum and no taller than the query editor leaves room for
  const fitToContent = useCallback(() => {
    const container = containerRef.current
    const split = container?.querySelector<HTMLElement>('[data-testid="vision-query-params-split"]')
    const header = container?.querySelector<HTMLElement>('[data-testid="vision-params-toolbar"]')
    const content = container?.querySelector<HTMLElement>('[data-vision-params-fit-content]')
    if (!split || !header || !content) return
    const fitted = bottomPanelSizeToFit({
      headerHeight: header.offsetHeight,
      contentHeight: content.offsetHeight,
      containerHeight: split.clientHeight,
      minMainHeight: MIN_QUERY_HEIGHT,
      handleSize: SPLIT_HANDLE_SIZE,
    })
    if (fitted === null) return
    const next = Math.max(paramsMinHeight(split.clientHeight), fitted)
    if (next === size) return
    startLayoutTransition(PANEL_TRANSITION, () =>
      setSizes((current) => ({...current, [layout]: next})),
    )
  }, [layout, setSizes, size])

  return (
    <VStack className={styles.splitPaneContainer} ref={containerRef}>
      <ResizableSplit
        label={t('vision.split.query-params')}
        minSecondarySize={MIN_QUERY_HEIGHT}
        minSize={minHeight}
        onChange={(next) => setSizes((current) => ({...current, [layout]: next}))}
        onDoubleClick={fitToContent}
        onReset={() => setSizes((current) => ({...current, [layout]: undefined}))}
        primary="second"
        size={size}
        split="horizontal"
        testId="vision-query-params-split"
      >
        <ViewTransition default={PANEL_PANE}>
          <HStack className={styles.paneFill}>{query}</HStack>
        </ViewTransition>
        <ViewTransition default={PANEL_PANE}>
          <VStack
            className={styles.paneFill}
            data-testid="vision-params"
            data-vision-params-content=""
          >
            <div
              className={cx(styles.paneToolbar, styles.paneToolbarMain)}
              data-scrolled={scrolled}
              data-testid="vision-params-toolbar"
            >
              <HStack align="center" className={styles.paneToolbarLabel} gap={2}>
                <VisionLabel muted size={1}>
                  {t('params.label')}
                </VisionLabel>
                {invalid && (
                  <VisionTooltip content={t('params.error.params-invalid-json')} placement="bottom">
                    <VisionTooltipTarget
                      aria-label={t('params.error.params-invalid-json')}
                      data-testid="vision-params-invalid"
                      tone="critical"
                    >
                      <VisionText size={1}>
                        <WarningOutlineIcon />
                      </VisionText>
                    </VisionTooltipTarget>
                  </VisionTooltip>
                )}
              </HStack>
              <HStack align="center" data-testid="vision-params-toolbar-actions" gap={1}>
                {actions}
              </HStack>
            </div>
            <div className={styles.paneScroll} ref={setScroller}>
              {/*
                Not stretched to the section: its height is the params', which fitting to the
                content measures
              */}
              <div className={styles.panelContent} data-vision-params-fit-content="">
                {children}
              </div>
            </div>
          </VStack>
        </ViewTransition>
      </ResizableSplit>
    </VStack>
  )
}
