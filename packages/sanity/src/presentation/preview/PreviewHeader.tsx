import {HStack} from '@astryxdesign/core/HStack'
import {Switch} from '@astryxdesign/core/Switch'
import {DesktopIcon} from '@sanity/icons/Desktop'
import {MobileDeviceIcon} from '@sanity/icons/MobileDevice'
import {PanelLeftIcon} from '@sanity/icons/PanelLeft'
import {PanelRightIcon} from '@sanity/icons/PanelRight'
import {RefreshIcon} from '@sanity/icons/Refresh'
import * as stylex from '@stylexjs/stylex'
import {useSelector} from '@xstate/react'
import {type RefObject, useCallback, useMemo, ViewTransition} from 'react'
import {useTranslation} from 'sanity/i18n'

import {StudioCard} from '../../core/astryx'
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

const styles = stylex.create({
  row: {
    width: '100%',
  },
  toggle: {
    borderRadius: 999,
    flexShrink: 0,
    lineHeight: 0,
    marginInline: 4,
    userSelect: 'none',
  },
  grow: {
    flexBasis: '0%',
    flexGrow: 1,
  },
  fixed: {
    flexBasis: 'auto',
    flexGrow: 0,
    flexShrink: 0,
  },
  header: {
    minHeight: 0,
  },
  root: {
    flexShrink: 0,
    position: 'relative',
  },
  inset: {
    padding: 4,
  },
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
    overlaysConnection,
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
    <HStack align="center" gap={1} paddingInline={1} xstyle={styles.row}>
      {toggleNavigator && (
        <Button
          aria-label={t('preview-frame.navigator.toggle-button.aria-label')}
          icon={PanelLeftIcon}
          mode="bleed"
          onClick={toggleNavigator}
          selected={navigatorEnabled}
          tooltipProps={{
            content: t('preview-frame.navigator.toggle-button.tooltip'),
            fallbackPlacements: ['bottom-start'],
            placement: 'bottom',
          }}
        />
      )}

      <Tooltip
        animate
        content={t('preview-frame.overlay.toggle-button.tooltip', {
          context: overlaysEnabled ? 'disable' : 'enable',
        })}
        fallbackPlacements={['bottom-start']}
        hotkeys={['Alt']}
        placement="bottom"
        portal
      >
        <StudioCard
          padding={3}
          tone={overlaysEnabled ? 'transparent' : undefined}
          xstyle={styles.toggle}
        >
          <Switch
            label={t('preview-frame.overlay.toggle-button.text')}
            isLoading={!isLoaded}
            value={overlaysEnabled}
            onChange={toggleOverlay}
            isDisabled={isLoading || overlaysConnection !== 'connected'}
          />
        </StudioCard>
      </Tooltip>

      <div {...stylex.props(styles.grow)}>
        <PreviewLocationInput
          previewUrlRef={previewUrlRef}
          prefix={
            <div {...stylex.props(styles.inset)}>
              <Tooltip
                animate
                content={
                  isLoaded
                    ? t('preview-frame.refresh-button.tooltip')
                    : t('preview-frame.status', {
                        context: isLoading
                          ? 'loading'
                          : isRefreshing
                            ? 'refreshing'
                            : isReloading
                              ? 'reloading'
                              : 'unknown',
                      })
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
            </div>
          }
          onChange={onPathChange}
          suffix={
            <div {...stylex.props(styles.inset)}>
              <OpenPreviewButton
                openPopup={openPopup}
                openPreviewUrlRef={openPreviewUrlRef}
                previewLocationOrigin={previewLocationOrigin}
                previewLocationRoute={previewLocationRoute}
                perspective={perspective}
                variant={variant}
                targetOrigin={targetOrigin}
              />
            </div>
          }
          value={previewLocationRoute}
        />
      </div>

      <HStack align="center" gap={1} xstyle={styles.fixed}>
        <Tooltip
          animate
          content={t('preview-frame.viewport-button.tooltip', {
            context: viewport === 'desktop' ? 'narrow' : 'full',
          })}
          fallbackPlacements={['bottom-start']}
          placement="bottom"
          portal
        >
          {/* Inside the tooltip, whose wrapper has no box of its own to name */}
          <ViewTransition default={VIEWPORT_TOGGLE}>
            <Button
              data-testid="preview-viewport-toggle"
              data-viewport={viewport}
              aria-label={t('preview-frame.viewport-button.aria-label')}
              icon={viewport === 'desktop' ? MobileDeviceIcon : DesktopIcon}
              mode="bleed"
              onClick={toggleViewportSize}
              tooltipProps={null}
            />
          </ViewTransition>
        </Tooltip>
      </HStack>

      {canSharePreviewAccess && (
        <HStack align="center" gap={1} xstyle={styles.fixed}>
          <SharePreviewMenu
            canToggleSharePreviewAccess={canToggleSharePreviewAccess}
            canUseSharedPreviewAccess={canUseSharedPreviewAccess}
            previewLocationRoute={previewLocationRoute}
            initialUrl={initialUrl}
            perspective={perspective}
            variant={variant}
          />
        </HStack>
      )}

      <Button
        aria-label={t('preview-frame.document-panel.toggle-button.aria-label')}
        icon={PanelRightIcon}
        mode="bleed"
        onClick={toggleDocumentPanel}
        selected={documentPanelOpen}
        tooltipProps={{
          content: t('preview-frame.document-panel.toggle-button.tooltip'),
          fallbackPlacements: ['bottom-end'],
          placement: 'bottom',
        }}
      />
    </HStack>
  )
}

/** @internal */
export function PreviewHeader(
  props: Omit<PreviewHeaderProps, 'renderDefault'> & {options?: HeaderOptions},
): React.JSX.Element {
  const renderDefault = useCallback((props: Omit<PreviewHeaderProps, 'renderDefault'>) => {
    return <PreviewHeaderDefault {...props} />
  }, [])

  const HeaderComponent = props.options?.component
  const header = HeaderComponent ? (
    <HeaderComponent {...props} renderDefault={renderDefault} />
  ) : (
    renderDefault(props)
  )

  return (
    <StudioCard padding={2} borderBottom xstyle={styles.root}>
      <HStack align="center" xstyle={styles.header}>
        {header}
      </HStack>
    </StudioCard>
  )
}
