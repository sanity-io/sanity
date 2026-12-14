import {type ReactNode, type RefAttributes, useCallback, useMemo} from 'react'

import {LegacyLayerProvider} from '../../../core/components/transitional/LegacyLayerProvider'
import {
  Box,
  Card,
  Flex,
  Layer,
  LayerProvider,
  Text,
  TextSkeleton,
  useElementSize,
} from '../../../ui-kit'
import {
  layout,
  rootBorder,
  rootNoBorder,
  titleCard,
  titleText,
  titleTextSkeleton,
} from './PaneHeader.css'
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
      <Layer
        className={border ? rootBorder : rootNoBorder}
        data-collapsed={collapsed ? '' : undefined}
        data-testid="pane-header"
        ref={ref}
      >
        <LegacyLayerProvider zOffset="paneHeader">
          <Card data-collapsed={collapsed ? '' : undefined} tone="inherit">
            <Flex
              className={layout}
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

                <Card
                  __unstable_focusRing
                  className={titleCard}
                  flex={1}
                  onClick={handleTitleClick}
                  paddingLeft={backButton ? 1 : 2}
                  padding={2}
                  tabIndex={tabIndex}
                >
                  {loading && (
                    <Box>
                      <TextSkeleton animated className={titleTextSkeleton} radius={1} size={1} />
                    </Box>
                  )}
                  {!loading && (
                    <Flex alignItems="center" gap={1}>
                      <Text
                        as="div"
                        className={titleText}
                        size={1}
                        truncate={1}
                        weight="semibold"
                        trim={true}
                      >
                        {title}
                      </Text>
                      {appendTitle}
                    </Flex>
                  )}
                </Card>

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
          </Card>
        </LegacyLayerProvider>
      </Layer>
    </LayerProvider>
  )
}
