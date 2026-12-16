import {DesktopIcon} from '@sanity/icons/Desktop'
import {MobileDeviceIcon} from '@sanity/icons/MobileDevice'
import {PanelLeftIcon} from '@sanity/icons/PanelLeft'
import {PanelRightIcon} from '@sanity/icons/PanelRight'
import {RefreshIcon} from '@sanity/icons/Refresh'
import {Card, Hotkeys, Switch} from '@sanity/ui'
import {useSelector} from '@xstate/react'
import {type RefObject, useCallback, useMemo, ViewTransition} from 'react'
import {useTranslation} from 'sanity/i18n'
import {Text, Flex, Box} from 'ui5'

import {createRenderCallback} from '../../core/util/createRenderCallback'
import {studioViewTransitionClass} from '../../core/viewTransitions/transitionTypes'
import {Button} from '../../ui-components/button/Button'
import {Tooltip} from '../../ui-components/tooltip/Tooltip'
import {presentationLocaleNamespace} from '../i18n'
import {type HeaderOptions} from '../types'
import {IFRAME_VIEWPORT_TRANSITION} from './IFrame'
import {OpenPreviewButton} from './OpenPreviewButton'
import {type PreviewProps} from './Preview'
import {PreviewLocationInput} from './PreviewLocationInput'
import {resolvePreviewLocationRoute} from './resolvePreviewLocationRoute'
import {SharePreviewMenu} from './SharePreviewMenu'

/*
 * The toggle's tooltip is open while the iframe resizes, and has to be part of the transition to
 * stay above the iframe's snapshot
 */
const VIEWPORT_TOGGLE = studioViewTransitionClass({
  default: 'none',
  [IFRAME_VIEWPORT_TRANSITION]: 'auto',
})

/** @public */
export interface PreviewHeaderProps extends PreviewProps {
  iframeRef: RefObject<HTMLIFrameElement | null>
  renderDefault: (props: PreviewHeaderProps) => React.JSX.Element
}

const PreviewHeaderDefault = (props: Omit<PreviewHeaderProps, 'renderDefault'>) => {
  const {
    canSharePreviewAccess,
    canToggleSharePreviewAccess,
    canUseSharedPreviewAccess,
    documentPanelOpen,
    iframeRef,
    initialUrl,
    navigatorEnabled,
    onPathChange,
    onRefresh,
    openPopup,
    openPreviewUrlRef,
    presentationRef,
    perspective,
    variant,
    previewUrl,
    setViewport,
    targetOrigin,
    toggleDocumentPanel,
    toggleNavigator,
    toggleOverlay,
    viewport,
    previewUrlRef,
  } = props

  const {t} = useTranslation(presentationLocaleNamespace)

  const toggleViewportSize = useCallback(
    () => setViewport(viewport === 'desktop' ? 'mobile' : 'desktop'),
    [setViewport, viewport],
  )

  const previewLocationOrigin = useMemo(() => {
    return targetOrigin === location.origin ? '' : targetOrigin
  }, [targetOrigin])

  const handleRefresh = () => {
    onRefresh(() => {
      if (!iframeRef.current) {
        return
      }
      presentationRef.send({type: 'iframe reload'})
      // Funky way to reload an iframe without CORS issues
      // ref.current.src = ref.current.src
      Object.assign(iframeRef.current, {src: new URL(previewUrl || '/', targetOrigin).toString()})
    })
  }

  const isLoading = useSelector(presentationRef, (state) => state.matches('loading'))
  const isLoaded = useSelector(presentationRef, (state) => state.matches('loaded'))
  const isRefreshing = useSelector(presentationRef, (state) =>
    state.matches({loaded: 'refreshing'}),
  )
  const isReloading = useSelector(presentationRef, (state) => state.matches({loaded: 'reloading'}))
  const overlaysEnabled = useSelector(
    presentationRef,
    (state) => state.context.visualEditingOverlaysEnabled,
  )
  // Once the overlays of the current page have connected, they are there to be toggled even
  // while the channel is being recreated: that happens whenever the tool's effects are, which
  // React does without a remount when a hidden `<Activity>` boundary is shown again. The old
  // connection drops (`idle`) and the new one handshakes (`connecting`) before it is `connected`
  // again; comlink buffers posts meanwhile, so the toggle stays usable instead of flickering to
  // disabled on every return to the tool. A reload forgets the connection, so a new page's
  // overlays disable it again until they connect. Navigating inside the iframe to a page without
  // overlays does not, so the switch stays enabled there and a click is buffered until some
  // page's overlays connect, which is what the keyboard shortcut has always done.
  const overlaysHaveConnected = useSelector(
    presentationRef,
    (state) => state.context.overlaysHaveConnected,
  )

  const previewLocationRoute = useMemo(
    () => resolvePreviewLocationRoute(previewUrl, targetOrigin),
    [previewUrl, targetOrigin],
  )

  /**
   * If the preview URL machine is busy it means it's about to change the target origin and reload the iframe,
   * so we show a spinner
   */
  const previewUrlBusy = useSelector(previewUrlRef, (state) => state.hasTag('busy'))

  return (
    <Flex alignItems="center" gap={1} paddingX={1} style={{width: '100%'}}>
      {toggleNavigator && (
        <Button
          aria-label={t('preview-frame.navigator.toggle-button.aria-label')}
          icon={PanelLeftIcon}
          mode="bleed"
          onClick={toggleNavigator}
          selected={navigatorEnabled}
          tooltipProps={{
            content: (
              <Text size={1} as="div" trim={true}>
                {t('preview-frame.navigator.toggle-button.tooltip')}
              </Text>
            ),
            fallbackPlacements: ['bottom-start'],
            placement: 'bottom',
          }}
        />
      )}

      <Tooltip
        animate
        content={
          <Flex alignItems="center" style={{whiteSpace: 'nowrap'}}>
            <Box padding={1}>
              <Text size={1} as="div" trim={true}>
                {t('preview-frame.overlay.toggle-button.tooltip', {
                  context: overlaysEnabled ? 'disable' : 'enable',
                })}
              </Text>
            </Box>
            <Box paddingY={1}>
              <Hotkeys keys={['Alt']} style={{marginTop: -4, marginBottom: -4}} />
            </Box>
          </Flex>
        }
        fallbackPlacements={['bottom-start']}
        placement="bottom"
        portal
      >
        <Card
          as="label"
          flex="none"
          padding={3}
          marginX={1}
          style={{
            lineHeight: 0,
            borderRadius: 999,
            userSelect: 'none',
          }}
          tone={overlaysEnabled ? 'transparent' : undefined}
        >
          <Flex alignItems="center" gap={3}>
            <div style={{margin: -4}}>
              <Switch
                indeterminate={!isLoaded}
                checked={overlaysEnabled}
                onChange={toggleOverlay}
                disabled={isLoading || !overlaysHaveConnected}
              />
            </div>
            <Box>
              <Text muted={!overlaysEnabled} size={1} weight="medium" as="div" trim={true}>
                {t('preview-frame.overlay.toggle-button.text')}
              </Text>
            </Box>
          </Flex>
        </Card>
      </Tooltip>

      <Box flexBasis="0%" flexGrow={1}>
        <PreviewLocationInput
          previewUrlRef={previewUrlRef}
          prefix={
            <Box padding={1}>
              <Tooltip
                animate
                content={
                  <Text size={1} as="div" trim={true}>
                    {isLoaded
                      ? t('preview-frame.refresh-button.tooltip')
                      : t('preview-frame.status', {
                          context: isLoading
                            ? 'loading'
                            : isRefreshing
                              ? 'refreshing'
                              : isReloading
                                ? 'reloading'
                                : 'unknown',
                        })}
                  </Text>
                }
                fallbackPlacements={['bottom-end']}
                placement="bottom"
                portal
              >
                <Button
                  aria-label={t('preview-frame.refresh-button.aria-label')}
                  icon={RefreshIcon}
                  mode="bleed"
                  loading={isReloading || isRefreshing || previewUrlBusy}
                  onClick={handleRefresh}
                  tooltipProps={null}
                />
              </Tooltip>
            </Box>
          }
          onChange={onPathChange}
          suffix={
            <Box padding={1}>
              <OpenPreviewButton
                openPopup={openPopup}
                openPreviewUrlRef={openPreviewUrlRef}
                previewLocationOrigin={previewLocationOrigin}
                previewLocationRoute={previewLocationRoute}
                perspective={perspective}
                variant={variant}
                targetOrigin={targetOrigin}
              />
            </Box>
          }
          value={previewLocationRoute}
        />
      </Box>

      <Flex alignItems="center" flexBasis="auto" flexGrow={0} flexShrink={0} gap={1}>
        <ViewTransition default={VIEWPORT_TOGGLE}>
          <Tooltip
            animate
            content={
              <Text size={1} as="div" trim={true}>
                {t('preview-frame.viewport-button.tooltip', {
                  context: viewport === 'desktop' ? 'narrow' : 'full',
                })}
              </Text>
            }
            fallbackPlacements={['bottom-start']}
            placement="bottom"
            portal
          >
            <Button
              data-testid="preview-viewport-toggle"
              data-viewport={viewport}
              aria-label={t('preview-frame.viewport-button.aria-label')}
              icon={viewport === 'desktop' ? MobileDeviceIcon : DesktopIcon}
              mode="bleed"
              onClick={toggleViewportSize}
              tooltipProps={null}
            />
          </Tooltip>
        </ViewTransition>
      </Flex>

      {canSharePreviewAccess && (
        <Flex alignItems="center" flexBasis="auto" flexGrow={0} flexShrink={0} gap={1}>
          <SharePreviewMenu
            canToggleSharePreviewAccess={canToggleSharePreviewAccess}
            canUseSharedPreviewAccess={canUseSharedPreviewAccess}
            previewLocationRoute={previewLocationRoute}
            initialUrl={initialUrl}
            perspective={perspective}
            variant={variant}
          />
        </Flex>
      )}

      <Button
        aria-label={t('preview-frame.document-panel.toggle-button.aria-label')}
        icon={PanelRightIcon}
        mode="bleed"
        onClick={toggleDocumentPanel}
        selected={documentPanelOpen}
        tooltipProps={{
          content: (
            <Text size={1} as="div" trim={true}>
              {t('preview-frame.document-panel.toggle-button.tooltip')}
            </Text>
          ),
          fallbackPlacements: ['bottom-end'],
          placement: 'bottom',
        }}
      />
    </Flex>
  )
}

const renderDefaultPreviewHeader = createRenderCallback(PreviewHeaderDefault)

/** @internal */
export function PreviewHeader(
  props: Omit<PreviewHeaderProps, 'renderDefault'> & {options?: HeaderOptions},
): React.JSX.Element {
  const HeaderComponent = props.options?.component
  const header = HeaderComponent ? (
    <HeaderComponent {...props} renderDefault={renderDefaultPreviewHeader} />
  ) : (
    renderDefaultPreviewHeader(props)
  )

  return (
    <Card flex="none" padding={2} borderBottom style={{position: 'relative'}}>
      <Flex alignItems="center" style={{minHeight: 0}}>
        {header}
      </Flex>
    </Card>
  )
}
