import {Badge} from '@astryxdesign/core/Badge'
import {Button} from '@astryxdesign/core/Button'
import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {IconButton} from '@astryxdesign/core/IconButton'
import {Tab, TabList} from '@astryxdesign/core/TabList'
import {VStack} from '@astryxdesign/core/VStack'
import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import * as stylex from '@stylexjs/stylex'
import {type ReactElement, type ReactNode, type SVGProps, useEffect, useRef} from 'react'
import {useTranslation} from 'sanity/i18n'

import {visionLocaleNamespace} from '../../i18n'
import {layoutStyles} from '../../ui/layout'
import {useScrolledFromTop} from '../hooks/useScrolledFromTop'
import {cx} from '../util/cx'
import * as motion from './CollapsiblePanel.module.css'
import * as styles from './redesign.module.css'
import {useTabElementId} from './tabs/queryTabShown'

/**
 * Height of the tab header, which is all that remains of a collapsed panel. The tool's root sets
 * it as `--vision-bottom-bar-height`, the height of every bar along the bottom of the tool.
 */
export const PANEL_HEADER_HEIGHT = 35
/** A bar along the bottom of the tool (`.bottomBar`), the 1px rule along its top included */
export const BOTTOM_BAR_HEIGHT = PANEL_HEADER_HEIGHT + 1
/** The rule between the tab header and the panel's body (`.panelBody`) */
export const PANEL_BODY_BORDER = 1

/** The tone of a tab that is drawn like a chip */
export type PanelTabTone = 'default' | 'primary' | 'positive' | 'caution' | 'critical' | 'neutral'

export interface CollapsiblePanelTab {
  id: string
  label: string
  /** Shown in a badge after the label, when it is above zero */
  count?: number
  /** Rendered after the label, for instance a warning icon */
  icon?: ReactNode
  /**
   * Draws the tab like a Content Releases filter chip. The Lint tab uses the tone of the worst
   * finding once the query has any, so the count in its label reads as a soft pill in the tab row.
   */
  tone?: PanelTabTone
  /** Softens `tone`, the way the releases Errors chip does */
  muted?: boolean
  /**
   * Stretches the content to the panel, for content that scrolls or pans inside its own box (an
   * editor, a graph, a virtual list) rather than growing with what it shows
   */
  fill?: boolean
  /**
   * A row of controls above the content (the params' view tabs, the source map's view menu). It
   * stays in place while the content scrolls below it.
   */
  toolbar?: ReactNode
  content: ReactNode
}

const bodyStyles = stylex.create({
  root: {display: 'flex', flex: 1},
})

export interface CollapsiblePanelProps {
  /** Prefix for the tab and panel element ids */
  id: string
  tabs: CollapsiblePanelTab[]
  activeTabId: string
  collapsed: boolean
  onTabChange: (id: string) => void
  onToggle: () => void
  /**
   * Double-clicking a tab sizes the panel to that tab. A single click only selects it (and
   * expands a collapsed panel).
   */
  onTabDoubleClick?: (id: string) => void
}

/**
 * The tabbed bottom panel of the request and response columns. When collapsed only the tab
 * header remains, with no tab selected, and picking a tab expands it again on that tab.
 */
export function CollapsiblePanel(props: CollapsiblePanelProps) {
  const {
    id: idPrefix,
    tabs,
    activeTabId,
    collapsed,
    onTabChange,
    onToggle,
    onTabDoubleClick,
  } = props
  const tabElementId = useTabElementId()
  const elementId = (suffix: string) => tabElementId(`${idPrefix}-${suffix}`)
  const activeTab = tabs.find((tab) => tab.id === activeTabId) || tabs[0]
  const stripRef = useRef<HTMLDivElement>(null)
  const {scrolled: bodyScrolled, setScroller: setBodyScroller} = useScrolledFromTop()
  // Changes when the tabs do, rather than with every new array of them
  const tabIds = tabs.map((tab) => tab.id).join(' ')

  // The tab strip scrolls sideways when the tabs do not fit, and keeps the selected tab in it
  // whole: the last tabs are otherwise cut at the edge when picked, or pushed out of it when a
  // tab before them grows a count
  useEffect(() => {
    const strip = stripRef.current
    if (!strip) return undefined
    const tabElement = (tabId: string) =>
      strip.querySelector<HTMLElement>(`[id="${tabElementId(`${idPrefix}-${tabId}-tab`)}"]`)
    const reveal = () => {
      const tab = tabElement(activeTab.id)
      if (!tab) return
      const stripBox = strip.getBoundingClientRect()
      const tabBox = tab.getBoundingClientRect()
      if (tabBox.left < stripBox.left) strip.scrollLeft -= stripBox.left - tabBox.left
      else if (tabBox.right > stripBox.right) strip.scrollLeft += tabBox.right - stripBox.right
    }
    reveal()
    const observer = new ResizeObserver(reveal)
    for (const tabId of tabIds.split(' ')) {
      const tab = tabElement(tabId)
      if (tab) observer.observe(tab)
    }
    return () => observer.disconnect()
  }, [activeTab.id, idPrefix, tabElementId, tabIds])

  return (
    <VStack data-testid={`${idPrefix}-panel`} height="100%" xstyle={layoutStyles.minHeight0}>
      <HStack align="center" className={styles.panelBar} gap={2} justify="between">
        <VStack className={styles.panelTabs} ref={stripRef}>
          <TabList
            role="tablist"
            hasDivider={false}
            onChange={(tabId) => {
              onTabChange(tabId)
              if (collapsed) onToggle()
            }}
            size="sm"
            // No tab is selected while the panel is collapsed
            value={collapsed ? '' : activeTab.id}
          >
            {tabs.map((tab) => (
              <Tab
                aria-controls={elementId(`${tab.id}-panel`)}
                className={styles.panelTab}
                data-muted={tab.muted ? '' : undefined}
                data-tone={tab.tone}
                endContent={
                  tab.count ? <Badge label={tab.count} /> : (tab.icon as ReactElement | undefined)
                }
                id={elementId(`${tab.id}-tab`)}
                key={tab.id}
                label={tab.label}
                onDoubleClick={
                  onTabDoubleClick
                    ? (event) => {
                        event.preventDefault()
                        onTabDoubleClick(tab.id)
                      }
                    : undefined
                }
                value={tab.id}
              />
            ))}
          </TabList>
        </VStack>
        <PanelToggle
          collapsed={collapsed}
          controls={elementId(`${activeTab.id}-panel`)}
          onToggle={onToggle}
          testId={`${idPrefix}-panel-toggle`}
        />
      </HStack>
      {!collapsed && (
        <div
          key="body"
          aria-labelledby={elementId(`${activeTab.id}-tab`)}
          className={cx(stylex.props(bodyStyles.root).className, motion.body, styles.panelBody)}
          id={elementId(`${activeTab.id}-panel`)}
          role="tabpanel"
        >
          {activeTab.toolbar && (
            <div
              className={styles.paneToolbar}
              data-scrolled={bodyScrolled}
              data-vision-panel-toolbar=""
            >
              {activeTab.toolbar}
            </div>
          )}
          <div
            className={styles.paneScroll}
            data-fill={activeTab.fill ? '' : undefined}
            // Each tab's content (and each of its views that fill the panel or not) starts at its top
            key={`${activeTab.id}:${Boolean(activeTab.fill)}`}
            ref={setBodyScroller}
          >
            {/*
              Not stretched to the panel: its height is the tab's content, which fit-to-content
              measures. A stretched child would report the panel it sits in.
            */}
            <div
              className={cx(styles.panelContent, activeTab.fill && styles.panelContentFill)}
              data-vision-panel-content=""
            >
              {activeTab.content}
            </div>
          </div>
        </div>
      )}
      {/*
        Every tab points at a panel that exists. The open tab's is the body above; the others, and all of
        them while the panel is collapsed, are empty shells, so a tab never names an id that is
        not in the document and the content of a tab that is not shown is not rendered.
      */}
      {tabs
        .filter((tab) => collapsed || tab.id !== activeTab.id)
        .map((tab) => (
          <div
            aria-labelledby={elementId(`${tab.id}-tab`)}
            hidden
            id={elementId(`${tab.id}-panel`)}
            key={tab.id}
            role="tabpanel"
          />
        ))}
    </VStack>
  )
}

/** The toggle's chevron, which turns to point up while the panel is collapsed */
function ToggleChevron(props: SVGProps<SVGSVGElement>) {
  return <ChevronDownIcon {...props} className={cx(props.className, motion.toggleChevron)} />
}

interface PanelToggleProps {
  collapsed: boolean
  /** The id of the body it shows and hides */
  controls: string
  onToggle: () => void
  testId: string
}

/** The chevron at the end of a collapsible panel's header, which collapses or expands it */
function PanelToggle(props: PanelToggleProps) {
  const {collapsed, controls, onToggle, testId} = props
  const {t} = useTranslation(visionLocaleNamespace)
  return (
    <IconButton
      label={collapsed ? t('vision.panel.expand') : t('vision.panel.collapse')}
      variant="ghost"
      icon={<Icon icon={ToggleChevron} />}
      size="sm"
      aria-controls={controls}
      aria-expanded={!collapsed}
      className={motion.toggle}
      data-testid={testId}
      onClick={onToggle}
    />
  )
}
