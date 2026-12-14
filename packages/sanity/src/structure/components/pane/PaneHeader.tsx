import {type ReactNode, type RefAttributes, useCallback, useMemo} from 'react'
import {Box, Flex, Text} from '@sanity/ui'

import {LegacyLayerProvider} from '../../../core/components/transitional/LegacyLayerProvider'
import {useElementSize} from '../../../ui-components/hooks/useElementSize'
import {LayerProvider} from '../../../ui-components/layer/LayerProvider'
import {TextSkeleton} from '../../../ui-components/skeleton/TextSkeleton'
import {
  paneHeaderCard,
  paneHeaderLayout,
  paneHeaderRoot,
  paneHeaderTitleCard,
  paneHeaderTitleText,
} from './PaneHeader.css'
import {StickyLayer} from './StickyLayer'
import {usePane} from './usePane'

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
      <StickyLayer
        className={paneHeaderRoot}
        data-border={border ? '' : undefined}
        data-collapsed={collapsed ? '' : undefined}
        data-testid="pane-header"
        ref={ref}
      >
        <LegacyLayerProvider zOffset="paneHeader">
          <Box className={paneHeaderCard} data-collapsed={collapsed ? '' : undefined}>
            <Flex
              className={paneHeaderLayout}
              flexDirection="column"
              gap={3}
              onClick={handleLayoutClick}
              padding={3}
              style={layoutStyle}
            >
              <Flex alignItems="center" gap={3}>
                {backButton && (
                  <Box flexBasis="auto" flexGrow={0} flexShrink={0}>
                    {backButton}
                  </Box>
                )}

                <Box
                  className={paneHeaderTitleCard}
                  flexBasis="0%"
                  flexGrow={1}
                  flexShrink={1}
                  onClick={handleTitleClick}
                  padding={2}
                  paddingLeft={backButton ? 1 : 2}
                  tabIndex={tabIndex}
                >
                  {loading && (
                    <Box>
                      <TextSkeleton animated maxWidth="175px" radius={1} size={1} width="66%" />
                    </Box>
                  )}
                  {!loading && (
                    <Flex alignItems="center" gap={1}>
                      <Text
                        as="div"
                        className={paneHeaderTitleText}
                        size={1}
                        trim={true}
                        truncate={1}
                        weight="semibold"
                      >
                        {title}
                      </Text>
                      {appendTitle}
                    </Flex>
                  )}
                </Box>

                {actions && (
                  <Box hidden={collapsed}>
                    <LegacyLayerProvider zOffset="paneHeader">{actions}</LegacyLayerProvider>
                  </Box>
                )}
              </Flex>

              {showTabsOrSubActions && (
                <Flex alignItems="center" hidden={collapsed} overflow="auto">
                  <Box flexBasis="0%" flexGrow={1} marginRight={subActions ? 3 : 0}>
                    {tabs}
                  </Box>

                  {subActions}
                </Flex>
              )}
            </Flex>

            {!collapsed && contentAfter}
          </Box>
        </LegacyLayerProvider>
      </StickyLayer>
    </LayerProvider>
  )
}
