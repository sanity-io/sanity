import {createConnectionMachine, createController} from '@sanity/comlink'
import {
  createCompatibilityActors,
  type VisualEditingControllerMsg,
  type VisualEditingNodeMsg,
} from '@sanity/presentation-comlink'
import {
  urlSearchParamPreviewPerspective,
  urlSearchParamPreviewVariant,
  urlSearchParamVercelProtectionBypass,
  urlSearchParamVercelSetBypassCookie,
  type VercelSetBypassCookieValue,
} from '@sanity/preview-url-secret/constants'
import {useSelector} from '@xstate/react'
import {AnimatePresence, motion, MotionConfig} from 'motion/react'
import {
  addTransitionType,
  memo,
  startTransition,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type RefAttributes,
  useEffectEvent,
} from 'react'
import {useCurrentUser} from 'sanity'
import {Translate, useTranslation} from 'sanity/i18n'
import {Box, Code, Eyebrow, Flex, Spinner, Text, VStack} from '@sanity/ui'

import {STUDIO_RESIZE_TRANSITION_TYPE} from '../../core/viewTransitions/transitionTypes'
import {Button} from '../../ui-components/button/Button'
import {usePrefersReducedMotion} from '../../ui-components/hooks/useMediaQuery'
import {useToast} from '../../ui-components/toast/useToast'
import {toneProps} from '../../ui-components/tones/tones'
import {TooltipDelayGroupProvider} from '../../ui-components/tooltipDelayGroupProvider/TooltipDelayGroupProvider'
import {ErrorCard} from '../components/ErrorCard'
import {presentationLocaleNamespace} from '../i18n'
import {type OpenPreviewUrlRef} from '../machines/open-preview-url'
import {type PresentationMachineRef} from '../machines/presentation-machine'
import {type PreviewUrlRef} from '../machines/preview-url'
import {
  type ConnectionStatus,
  type HeaderOptions,
  type PresentationPerspective,
  type PresentationViewport,
} from '../types'
import {useAllowPatterns} from '../useAllowPatterns'
import {usePresentationNavigate} from '../usePresentationNavigate'
import {usePresentationTool} from '../usePresentationTool'
import {encodeStudioPerspective} from '../util/encodeStudioPerspective'
import {IFRAME_VIEWPORT_TRANSITION, IFrame} from './IFrame'
import {MissingPreviewAccessCard} from './MissingPreviewAccessCard'
import {PreviewHeader} from './PreviewHeader'

const MotionFlex = motion.create(Flex)

/** @public */
export interface PreviewProps {
  canSharePreviewAccess: boolean
  canToggleSharePreviewAccess: boolean
  canUseSharedPreviewAccess: boolean
  documentPanelOpen: boolean
  header?: HeaderOptions
  initialUrl: URL
  loadersConnection: ConnectionStatus
  navigatorEnabled: boolean
  onPathChange: (nextPath: string) => void
  onRefresh: (fallback: () => void) => void
  openPopup: (url: string) => void
  /**
   * Resolves preview mode for the current target origin and keeps a valid preview secret for the "Open preview" link
   */
  openPreviewUrlRef: OpenPreviewUrlRef
  overlaysConnection: ConnectionStatus
  presentationRef: PresentationMachineRef
  perspective: PresentationPerspective
  /**
   * The selected editing variant as a bare variant id, or `undefined` when no variant is selected
   */
  variant: string | undefined
  previewUrl?: string
  setViewport: (mode: 'desktop' | 'mobile') => void
  targetOrigin: string
  toggleDocumentPanel: () => void
  toggleNavigator?: () => void
  toggleOverlay: () => void
  viewport: PresentationViewport
  vercelProtectionBypass: string | null
  previewUrlRef: PreviewUrlRef
  handlesPerspectiveChange: boolean
  handlesVariantChange: boolean
}

export const Preview = memo(function PreviewComponent(
  props: PreviewProps & RefAttributes<HTMLIFrameElement>,
) {
  const {
    ref: forwardedRef,
    header,
    initialUrl,
    loadersConnection,
    overlaysConnection,
    perspective,
    variant,
    viewport,
    vercelProtectionBypass,
    presentationRef,
    previewUrlRef,
    handlesPerspectiveChange,
    handlesVariantChange,
    targetOrigin,
  } = props

  const [stablePerspective, setStablePerspective] = useState<typeof perspective | null>(null)
  /**
   * Once we know the preview can handle perspective changes in-place — either because the iframe reported it
   * over comlink, or because a loader is connected (legacy fallback) — we capture the perspective that was used
   * to load the preview, so `src` on `iframe` no longer changes when the perspective changes. Otherwise the
   * iframe would do a full page reload, which is what we're trying to avoid unless absolutely necessary.
   */
  if (handlesPerspectiveChange && stablePerspective === null) {
    setStablePerspective(perspective)
  }
  const urlPerspective = encodeStudioPerspective(
    stablePerspective === null ? perspective : stablePerspective,
  )
  /**
   * `null` means "not frozen yet" — distinct from `undefined`, which is a valid frozen value
   * meaning "no variant selected"
   */
  const [stableVariant, setStableVariant] = useState<string | undefined | null>(null)
  /**
   * Same freeze mechanism for the editing variant: once the preview can handle variant changes
   * in-place — reported over comlink, or implied by a connected loader — we stop reflecting
   * variant changes in `src` so they no longer cause a full page reload.
   */
  if (handlesVariantChange && stableVariant === null) {
    setStableVariant(variant)
  }
  const urlVariant = stableVariant === null ? variant : stableVariant
  const previewUrl = useMemo(() => {
    const url = new URL(initialUrl)

    // Always set the perspective, even if it's provided in the initial URL.
    // The perspective can change over time, even in the brief time between the iframe starting to load,
    // and a comlink node connecting to the iframe and reporting whether perspective switching is handled by the preview,
    // or if perspective switching should reload the iframe.
    url.searchParams.set(urlSearchParamPreviewPerspective, urlPerspective)

    // Same for the editing variant, except the param is only present while a variant is selected
    if (urlVariant) {
      url.searchParams.set(urlSearchParamPreviewVariant, urlVariant)
    } else {
      url.searchParams.delete(urlSearchParamPreviewVariant)
    }

    if (vercelProtectionBypass || url.searchParams.get(urlSearchParamVercelProtectionBypass)) {
      // samesitenone is required since the request is from an iframe
      url.searchParams.set(
        urlSearchParamVercelSetBypassCookie,
        'samesitenone' satisfies VercelSetBypassCookieValue,
      )
    }
    // If there's a vercel protection bypass secret in the context, set it if none exists already
    if (vercelProtectionBypass && !url.searchParams.get(urlSearchParamVercelProtectionBypass)) {
      url.searchParams.set(urlSearchParamVercelProtectionBypass, vercelProtectionBypass)
    }

    return url
  }, [initialUrl, urlPerspective, urlVariant, vercelProtectionBypass])

  const {t} = useTranslation(presentationLocaleNamespace)
  const {devMode} = usePresentationTool()
  const prefersReducedMotion = usePrefersReducedMotion()
  const ref = useRef<HTMLIFrameElement | null>(null)

  // Forward the iframe ref to the parent component
  useImperativeHandle<HTMLIFrameElement | null, HTMLIFrameElement | null>(
    forwardedRef,
    () => ref.current,
  )

  const isLoading = useSelector(
    presentationRef,
    (state) => state.matches('loading') || state.matches({loaded: 'reloading'}),
  )
  const isRefreshing = useSelector(presentationRef, (state) =>
    state.matches({loaded: 'refreshing'}),
  )
  /**
   * The presentation machine models the iframe load and overlays connection lifecycle — the load
   * timeout, the escalating overlays connection status, and "continue anyway" dismissals — so the
   * loading and error UI is derived from its state tags instead of ad-hoc timers.
   */
  const _showLoadingOverlay = useSelector(presentationRef, (state) =>
    state.hasTag('show loading overlay'),
  )
  const _showOverlaysConnectionStatus = useSelector(presentationRef, (state) =>
    state.hasTag('show overlays connection status'),
  )
  const overlaysConnectionTimedOut = useSelector(presentationRef, (state) =>
    state.hasTag('overlays connection timed out'),
  )
  const showErrorCard = useSelector(presentationRef, (state) => state.hasTag('show error card'))
  const _preventIframeInteraction = useSelector(presentationRef, (state) =>
    state.hasTag('prevent iframe interaction'),
  )
  // Read the machine's classification rather than the raw `overlaysConnection` aggregate: a new
  // connection on a page whose overlays already connected (a recreated channel) reports
  // `connecting` but is modelled as a reconnect, and the preview is interactive meanwhile.
  const _overlaysConnectingForTheFirstTime = useSelector(presentationRef, (state) =>
    state.matches({loaded: {idle: 'connecting'}}),
  )
  /**
   * Without a preview secret the page loads without preview mode, where visual editing usually
   * isn't rendered at all. Waiting for its first connection would end in a misleading
   * "Unable to connect", so the missing access is reported instead.
   */
  const missingPreviewSecretAccess = useSelector(
    previewUrlRef,
    (state) => state.context.missingPreviewSecretAccess,
  )
  const [missingPreviewSecretAccessDismissed, setMissingPreviewSecretAccessDismissed] =
    useState(false)
  const showMissingPreviewSecretAccess =
    missingPreviewSecretAccess && !missingPreviewSecretAccessDismissed
  const handleContinueWithoutPreviewSecret = useCallback(() => {
    setMissingPreviewSecretAccessDismissed(true)
  }, [])
  const currentUser = useCurrentUser()
  const ignoreFirstOverlaysConnection =
    missingPreviewSecretAccess && _overlaysConnectingForTheFirstTime
  const overlaysConnectingForTheFirstTime =
    _overlaysConnectingForTheFirstTime && !ignoreFirstOverlaysConnection
  const showLoadingOverlay = _showLoadingOverlay && !ignoreFirstOverlaysConnection
  const showOverlaysConnectionStatus =
    _showOverlaysConnectionStatus && !ignoreFirstOverlaysConnection
  const preventIframeInteraction =
    showMissingPreviewSecretAccess || (_preventIframeInteraction && !ignoreFirstOverlaysConnection)
  const iframeIsBusy = isLoading || isRefreshing || overlaysConnectingForTheFirstTime

  const handleContinueAnyway = useCallback(() => {
    presentationRef.send({type: 'continue anyway'})
  }, [presentationRef])

  const handleRetry = useCallback(() => {
    if (!ref.current) {
      return
    }

    ref.current.src = previewUrl.toString()

    presentationRef.send({type: 'iframe reload'})
  }, [presentationRef, previewUrl])

  const onIFrameLoad = useCallback(() => {
    presentationRef.send({type: 'iframe loaded'})
  }, [presentationRef])

  const iframeAnimations = useMemo(() => {
    return [
      preventIframeInteraction ? 'background' : 'active',
      isLoading ? 'reloading' : 'idle',
      showOverlaysConnectionStatus ? 'timedOut' : '',
    ]
  }, [isLoading, preventIframeInteraction, showOverlaysConnectionStatus])

  // The viewport comes from the router, whose updates are never transitions, so it is mirrored
  // here to resize the iframe in one
  const [currentViewport, setCurrentViewport] = useState(viewport)
  useEffect(() => {
    if (viewport === currentViewport) return
    if (prefersReducedMotion) {
      // oxlint-disable-next-line react/set-state-in-effect -- pre-existing violation, to be fixed in a follow-up
      setCurrentViewport(viewport)
    } else {
      startTransition(() => {
        addTransitionType(IFRAME_VIEWPORT_TRANSITION)
        addTransitionType(STUDIO_RESIZE_TRANSITION_TYPE)
        setCurrentViewport(viewport)
      })
    }
  }, [prefersReducedMotion, currentViewport, viewport])

  const previewHeader = (
    <PreviewHeader {...props} iframeRef={ref} options={header} viewport={currentViewport} />
  )

  const toast = useToast()
  const allowOrigins = useAllowPatterns(previewUrlRef)
  const [checkOrigin, setCheckOrigin] = useState<false | string>(false)
  const [reportedMismatches] = useState(new Set<string>())
  const reportMismatchingOrigin = useEffectEvent((reportedOrigin: string) => {
    if (reportedOrigin === targetOrigin) {
      // The reported origin is the one the visual editing channel already
      // targets, so there is no misconfiguration to recover from — the
      // pending handshake can complete on its own. Connecting the recovery
      // channel here would open a second `presentation` channel to the same
      // node, and the two channels would fight over the node's single
      // connection (#14344).
      return
    }
    if (allowOrigins.some((allow) => allow.test(reportedOrigin))) {
      setCheckOrigin(reportedOrigin)
      return
    }
    if (reportedMismatches.has(reportedOrigin)) return
    reportedMismatches.add(reportedOrigin)
    console.warn('Visual Editing is here but misconfigured', {reportedOrigin})
    toast.push({
      closable: true,
      id: `presentation-iframe-origin-mismatch-${reportedOrigin}`,
      status: 'error',
      duration: Infinity,
      title: t('preview-frame.configuration.error.title'),
      description: (
        <Translate
          t={t}
          i18nKey="preview-frame.configuration.error.description"
          components={{Code: 'code'}}
          values={{
            targetOrigin: previewUrl.origin,
            reportedOrigin,
          }}
        />
      ),
    })
  })
  const navigate = usePresentationNavigate()
  const navigateEvent = useEffectEvent((url: string) => {
    if (!checkOrigin) return
    const nextUrl = new URL(url, checkOrigin)
    navigate(`${checkOrigin}${nextUrl.pathname}${nextUrl.search}${nextUrl.hash}`)
  })
  useEffect(() => {
    if (!checkOrigin) {
      return undefined
    }
    const target = ref.current?.contentWindow
    if (!target) {
      return undefined
    }
    const controller = createController({targetOrigin: checkOrigin})
    controller.addTarget(target)
    const comlink = controller.createChannel<VisualEditingControllerMsg, VisualEditingNodeMsg>(
      {
        name: 'presentation',
        heartbeat: true,
        connectTo: 'visual-editing',
      },
      createConnectionMachine<VisualEditingControllerMsg, VisualEditingNodeMsg>().provide({
        actors: createCompatibilityActors<VisualEditingControllerMsg>(),
      }),
    )

    comlink.on('visual-editing/navigate', (data) => {
      navigateEvent(data.url)
    })
    const stop = comlink.start()

    return () => {
      stop()
      controller.destroy()
    }
  }, [checkOrigin])
  useEffect(() => {
    if (overlaysConnection === 'connecting' || overlaysConnection === 'reconnecting') {
      const interval = setInterval(() => {
        ref.current?.contentWindow?.postMessage(
          {domain: 'sanity/channels', from: 'presentation', type: 'presentation/status'},
          /**
           * The targetOrigin is set to '*' intentionally here, as we need to find out if the iframe is misconfigured and has the wrong origin
           */
          '*',
        )
      }, 1_000)

      const controller = new AbortController()
      window.addEventListener(
        'message',
        ({data}: MessageEvent<unknown>) => {
          /**
           * Listen for replies to presentation/status
           */
          if (
            data &&
            typeof data === 'object' &&
            'domain' in data &&
            data.domain === 'sanity/channels' &&
            'type' in data &&
            data.type === 'visual-editing/status' &&
            'data' in data &&
            typeof data.data === 'object' &&
            data.data &&
            'origin' in data.data &&
            typeof data.data.origin === 'string'
          ) {
            reportMismatchingOrigin(data.data.origin)
          }
        },
        {signal: controller.signal},
      )

      return () => {
        controller.abort()
        clearInterval(interval)
      }
    }
    return undefined
  }, [overlaysConnection])

  return (
    <MotionConfig transition={prefersReducedMotion ? {duration: 0} : undefined}>
      <TooltipDelayGroupProvider>
        {previewHeader}
        <Box flexBasis="0%" flexGrow={1} flexShrink={1} {...toneProps('transparent')}>
          <Flex
            alignItems="center"
            height="100%"
            justifyContent="center"
            padding={currentViewport === 'desktop' ? 0 : 2}
            style={{
              position: 'relative',
              cursor: iframeIsBusy ? 'wait' : undefined,
            }}
          >
            <AnimatePresence>
              {showMissingPreviewSecretAccess ? (
                <MotionFlex
                  key="missing-preview-secret-access"
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  variants={errorVariants}
                  justifyContent="center"
                  alignItems="center"
                  style={{
                    background: 'var(--card-bg-color)',
                    inset: '0',
                    position: 'absolute',
                    zIndex: 1,
                  }}
                >
                  <MissingPreviewAccessCard
                    flexBasis="0%"
                    flexGrow={1}
                    flexShrink={1}
                    roles={currentUser?.roles}
                    onContinueAnyway={handleContinueWithoutPreviewSecret}
                  />
                </MotionFlex>
              ) : showOverlaysConnectionStatus ? (
                <MotionFlex
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  variants={spinnerVariants}
                  justifyContent="center"
                  alignItems="center"
                  style={{
                    inset: '0',
                    position: 'absolute',
                    backdropFilter: overlaysConnectionTimedOut
                      ? 'blur(16px) saturate(0.5) grayscale(0.5)'
                      : 'blur(2px)',
                    ['transition' as string]: 'backdrop-filter 0.2s ease-in-out',
                    // @TODO Because of Safari we have to do this
                    WebkitBackdropFilter: overlaysConnectionTimedOut
                      ? 'blur(16px) saturate(0.5) grayscale(0.5)'
                      : 'blur(2px)',
                    WebkitTransition: '-webkit-backdrop-filter 0.2s ease-in-out',
                    zIndex: 1,
                  }}
                >
                  <Flex
                    style={sizes[currentViewport]}
                    justifyContent="center"
                    alignItems="center"
                    flexDirection="column"
                    gap={4}
                  >
                    {overlaysConnectionTimedOut && (
                      <Button
                        disabled
                        mode="ghost"
                        text={t('preview-frame.continue-button.text')}
                        style={{opacity: 0}}
                      />
                    )}
                    <Box
                      radius={2}
                      {...(overlaysConnectionTimedOut
                        ? {tone: 'caution' as const}
                        : toneProps('transparent'))}
                      padding={4}
                      shadow={1}
                    >
                      <Flex
                        justifyContent="center"
                        alignItems="center"
                        flexDirection="column"
                        gap={4}
                      >
                        <Spinner
                          style={{
                            color: 'var(--sui-foreground-low)',
                          }}
                        />
                        <Text
                          muted
                          size={1}
                          as="div"
                          trim={true}
                          tone={overlaysConnectionTimedOut ? 'caution' : undefined}
                        >
                          {overlaysConnectionTimedOut
                            ? t('preview-frame.status', {context: 'timeout'})
                            : t('preview-frame.status', {context: 'connecting'})}
                        </Text>
                      </Flex>
                    </Box>
                    {overlaysConnectionTimedOut && (
                      <Button
                        // mode="ghost"
                        tone="critical"
                        onClick={handleContinueAnyway}
                        text={t('preview-frame.continue-button.text')}
                      />
                    )}
                  </Flex>
                </MotionFlex>
              ) : showLoadingOverlay ? (
                <MotionFlex
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  variants={spinnerVariants}
                  justifyContent="center"
                  alignItems="center"
                  style={{
                    inset: '0',
                    position: 'absolute',
                    // boxShadow: '0 0 0 1px var(--card-shadow-outline-color)',
                  }}
                >
                  <Flex
                    style={sizes[currentViewport]}
                    justifyContent="center"
                    alignItems="center"
                    flexDirection="column"
                    gap={4}
                  >
                    <Spinner
                      style={{
                        color: 'var(--sui-foreground-low)',
                      }}
                    />
                    <Text muted size={1} as="div" trim={true}>
                      {t('preview-frame.status', {context: 'loading'})}
                    </Text>
                  </Flex>
                </MotionFlex>
              ) : showErrorCard ? (
                <MotionFlex
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  variants={errorVariants}
                  justifyContent="center"
                  alignItems="center"
                  style={{
                    background: 'var(--card-bg-color)',
                    inset: '0',
                    position: 'absolute',
                    // Stay above the click-prevention overlay so "Retry" stays clickable while
                    // the iframe is still considered busy (e.g. a load that never finishes)
                    zIndex: 1,
                  }}
                >
                  <ErrorCard
                    flexBasis="0%"
                    flexGrow={1}
                    flexShrink={1}
                    message={t('preview-frame.connection.error.text')}
                    onRetry={handleRetry}
                    onContinueAnyway={handleContinueAnyway}
                  >
                    {devMode && (
                      <>
                        {overlaysConnection !== 'connected' && (
                          <Box padding={3} radius={2} tone="critical">
                            <VStack gap={3}>
                              <Eyebrow muted size={0} tone="critical" as="div" trim>
                                {t('preview-frame.overlay.connection-status.label')}
                              </Eyebrow>
                              <Code size={1} trim>
                                {t('channel.status', {context: overlaysConnection})}
                              </Code>
                            </VStack>
                          </Box>
                        )}

                        {loadersConnection !== 'connected' && (
                          <Box padding={3} radius={2} tone="critical">
                            <VStack gap={3}>
                              <Eyebrow muted size={0} tone="critical" as="div" trim>
                                {t('preview-frame.loader.connection-status.label')}
                              </Eyebrow>
                              <Code size={1} trim>
                                {t('channel.status', {context: loadersConnection})}
                              </Code>
                            </VStack>
                          </Box>
                        )}
                      </>
                    )}
                  </ErrorCard>
                </MotionFlex>
              ) : null}
            </AnimatePresence>
            <IFrame
              animate={iframeAnimations}
              initial={['background']}
              onLoad={onIFrameLoad}
              preventClick={preventIframeInteraction}
              ref={ref}
              src={previewUrl.toString()}
              style={iframeViewportStyles[currentViewport]}
              variants={iframeVariants}
            />
          </Flex>
        </Box>
      </TooltipDelayGroupProvider>
    </MotionConfig>
  )
})

const sizes = {
  desktop: {
    width: '100%',
    height: '100%',
  },
  mobile: {
    width: 375,
    height: 650,
  },
}

const spinnerVariants = {
  initial: {opacity: 1},
  animate: {opacity: [0, 0, 1]},
  exit: {opacity: [1, 0, 0]},
}

const errorVariants = {
  initial: {opacity: 1},
  animate: {opacity: [0, 0, 1]},
  exit: {opacity: [1, 0, 0]},
}

const iframeViewportStyles = {
  desktop: {
    ...sizes.desktop,
    boxShadow: '0 0 0 0px var(--card-border-color)',
  },
  mobile: {
    ...sizes.mobile,
    boxShadow: '0 0 0 1px var(--card-border-color)',
  },
}

const iframeVariants = {
  background: {
    opacity: 0,
    scale: 1,
  },
  idle: {
    scale: 1,
  },
  reloading: {
    scale: [1, 1, 1, 0.98],
  },
  active: {
    opacity: [0, 0, 1],
    scale: 1,
  },
  timedOut: {
    opacity: [0, 0, 1],
  },
}
