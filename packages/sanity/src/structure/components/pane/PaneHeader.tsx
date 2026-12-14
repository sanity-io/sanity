import {HStack} from '@astryxdesign/core/HStack'
import {Skeleton} from '@astryxdesign/core/Skeleton'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ReactNode, type RefAttributes, useCallback, useMemo} from 'react'

import {Layer, LayerProvider, StudioCard, useElementSize} from '../../../core/astryx'
import {LegacyLayerProvider} from '../../../core/components/transitional/LegacyLayerProvider'
import {usePane} from './usePane'

const styles = stylex.create({
  root: {
    lineHeight: 0,
    position: 'sticky',
    top: 0,
  },
  rootLine: {
    '::after': {
      content: '""',
      display: 'block',
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: -1,
      borderBottomStyle: 'solid',
      borderBottomWidth: 1,
      borderBottomColor: 'transparent',
      opacity: 1,
    },
  },
  rootLineBorder: {
    '::after': {
      borderBottomColor: 'var(--card-border-color)',
    },
  },
  layout: {
    transformOrigin: 'calc(51px / 2)',
  },
  layoutCollapsed: {
    transform: 'rotate(90deg)',
  },
  titleCard: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    cursor: 'default',
    outline: 'none',
    minWidth: 0,
  },
  skeleton: {
    width: '66%',
    maxWidth: 175,
  },
  backButton: {
    flexBasis: 'auto',
    flexGrow: 0,
    flexShrink: 0,
  },
  tabsRow: {
    alignItems: 'center',
    overflow: 'auto',
    display: {
      'default': null,
      ':not([hidden])': 'flex',
    },
  },
  tabs: {
    flexBasis: '0%',
    flexGrow: 1,
  },
  tabsGap: {
    marginRight: primitives['--sanity-space-3'],
  },
})

// The height of a trimmed line of `Text` size 1, so the skeleton takes the room the title does
const SKELETON_HEIGHT = `calc(${primitives['--sanity-font-text-1-line-height']} - ${primitives['--sanity-font-text-1-ascender']} - ${primitives['--sanity-font-text-1-descender']})`

/**
 * @beta This API will change. DO NOT USE IN PRODUCTION.
 */
export interface PaneHeaderProps {
  actions?: ReactNode
  backButton?: ReactNode
  border?: boolean
  contentAfter?: ReactNode
  loading?: boolean
  subActions?: ReactNode
  tabIndex?: number
  tabs?: ReactNode
  title: ReactNode
  appendTitle?: ReactNode
}

/**
 *
 * @hidden
 * @beta This API will change. DO NOT USE IN PRODUCTION.
 */
export function PaneHeader(props: PaneHeaderProps & RefAttributes<HTMLDivElement>) {
  const {
    ref,
    actions,
    backButton,
    border,
    contentAfter,
    loading,
    subActions,
    tabs,
    tabIndex,
    title,
    appendTitle,
  } = props
  const {collapse, collapsed, expand, rootElement: paneElement} = usePane()
  const paneSize = useElementSize(paneElement || null)

  const layoutStyle = useMemo(
    () => ({
      width: collapsed ? paneSize?.border.height || window.innerHeight : undefined,
    }),
    [collapsed, paneSize],
  )

  const handleTitleClick = useCallback(() => {
    if (collapsed) return
    collapse()
  }, [collapse, collapsed])

  const handleLayoutClick = useCallback(() => {
    if (!collapsed) return
    expand()
  }, [collapsed, expand])

  const showTabsOrSubActions = Boolean(!collapsed && (tabs || subActions))

  return (
    <LayerProvider zOffset={100}>
      <Layer
        {...stylex.props(
          styles.root,
          !collapsed && styles.rootLine,
          !collapsed && border && styles.rootLineBorder,
        )}
        data-collapsed={collapsed ? '' : undefined}
        data-testid="pane-header"
        ref={ref}
      >
        <LegacyLayerProvider zOffset="paneHeader">
          <StudioCard data-collapsed={collapsed ? '' : undefined} tone="inherit">
            <VStack
              gap={3}
              onClick={handleLayoutClick}
              padding={3}
              style={layoutStyle}
              xstyle={[styles.layout, collapsed && styles.layoutCollapsed]}
            >
              <HStack align="center" gap={3}>
                {backButton && <div {...stylex.props(styles.backButton)}>{backButton}</div>}

                <StudioCard
                  focusRing
                  onClick={handleTitleClick}
                  paddingLeft={backButton ? 1 : 2}
                  padding={2}
                  tabIndex={tabIndex}
                  xstyle={styles.titleCard}
                >
                  {loading && (
                    <div>
                      <div {...stylex.props(styles.skeleton)}>
                        <Skeleton height={SKELETON_HEIGHT} radius={1} width="100%" />
                      </div>
                    </div>
                  )}
                  {!loading && (
                    <HStack align="center" gap={1}>
                      <Text
                        as="div"
                        color="inherit"
                        hasCapsize
                        hasTruncateTooltip={false}
                        maxLines={1}
                        type="supporting"
                        weight="semibold"
                        xstyle={styles.title}
                      >
                        {title}
                      </Text>
                      {appendTitle}
                    </HStack>
                  )}
                </StudioCard>

                {actions && (
                  <div hidden={collapsed}>
                    <LegacyLayerProvider zOffset="paneHeader">{actions}</LegacyLayerProvider>
                  </div>
                )}
              </HStack>

              {showTabsOrSubActions && (
                <div {...stylex.props(styles.tabsRow)} hidden={collapsed}>
                  <div {...stylex.props(styles.tabs, subActions ? styles.tabsGap : null)}>
                    {tabs}
                  </div>

                  {subActions}
                </div>
              )}
            </VStack>

            {!collapsed && contentAfter}
          </StudioCard>
        </LegacyLayerProvider>
      </Layer>
    </LayerProvider>
  )
}
