import {Spinner} from '@astryxdesign/core/Spinner'
import {Switch} from '@astryxdesign/core/Switch'
import {VStack} from '@astryxdesign/core/VStack'
import {type ClientPerspective, type SyncTag} from '@sanity/client'
import {CopyIcon} from '@sanity/icons/Copy'
import {ShareIcon} from '@sanity/icons/Share'
import {SanityMonogram} from '@sanity/logos'
import {fetchSharedAccessQuery} from '@sanity/preview-url-secret/constants'
import {
  disablePreviewAccessSharing,
  enablePreviewAccessSharing,
} from '@sanity/preview-url-secret/toggle-preview-access-sharing'
import {setSecretSearchParams} from '@sanity/preview-url-secret/without-secret-search-params'
import * as stylex from '@stylexjs/stylex'
import {AnimatePresence, motion} from 'motion/react'
import {lazy, Suspense, useCallback, useEffect, useMemo, useState} from 'react'
import {useClient, useCurrentUser} from 'sanity'
import {useTranslation} from 'sanity/i18n'

import {StudioCard, useStudioToast} from '../../core/astryx'
import {TextWithTone} from '../../core/components/textWithTone/TextWithTone'
import {pauseWhileDocumentHidden} from '../../core/store/listenerGate/listenerGate'
import {Button} from '../../ui-components/button/Button'
import {Menu} from '../../ui-components/menu/Menu'
import {MenuDivider} from '../../ui-components/menu/MenuDivider'
import {MenuButton} from '../../ui-components/menuButton/MenuButton'
import {MenuItem} from '../../ui-components/menuItem/MenuItem'
import {Tooltip} from '../../ui-components/tooltip/Tooltip'
import {API_VERSION} from '../constants'
import {presentationLocaleNamespace} from '../i18n'
import {encodeStudioPerspective} from '../util/encodeStudioPerspective'
import {type PreviewProps} from './Preview'

const QRCodeSVG = lazy(() => import('./QRCodeSVG'))

export interface SharePreviewMenuProps {
  canToggleSharePreviewAccess: boolean
  canUseSharedPreviewAccess: boolean
  previewLocationRoute: string
  initialUrl: PreviewProps['initialUrl']
  perspective: ClientPerspective
  variant: string | undefined
}

// Keep in sync with the `height`/`width` of `styles.monogram`
const QrCodeLogoSize = 24
const QrCodeLogoPadding = 16
const QrSize = 224

const MotionMonogram = motion.create(SanityMonogram)

const styles = stylex.create({
  monogram: {
    height: 24,
    left: '50%',
    position: 'absolute',
    top: '50%',
    transform: 'translate(-50%, -50%)',
    width: 24,
  },
  qr: {
    alignItems: 'center',
    aspectRatio: '1 / 1',
    display: 'flex',
    justifyContent: 'center',
    position: 'relative',
  },
  placeholder: {
    maxWidth: 100,
    textAlign: 'center',
    textWrap: 'pretty',
  },
  switchRow: {
    paddingInline: 12,
    paddingTop: 12,
  },
})

function noop() {}

export function SharePreviewMenu(props: SharePreviewMenuProps): React.JSX.Element {
  const {
    canToggleSharePreviewAccess,
    canUseSharedPreviewAccess,
    initialUrl,
    previewLocationRoute,
    perspective,
    variant,
  } = props
  const {t} = useTranslation(presentationLocaleNamespace)
  const {push: pushToast} = useStudioToast()
  const client = useClient({apiVersion: API_VERSION})
  const currentUser = useCurrentUser()
  const [loading, setLoading] = useState(true)
  const [enabling, setEnabling] = useState(false)
  const [disabling, setDisabling] = useState(false)
  const [secret, setSecret] = useState<string | null>(null)
  const busy = enabling || disabling || loading
  const url = useMemo(
    () =>
      secret
        ? setSecretSearchParams(
            initialUrl,
            secret,
            previewLocationRoute,
            encodeStudioPerspective(perspective),
            variant,
          )
        : null,
    [initialUrl, perspective, previewLocationRoute, secret, variant],
  )

  const [error, setError] = useState<unknown>(null)
  if (error) {
    throw error
  }

  const handleUnableToToggle = useCallback(() => {
    pushToast({
      closable: true,
      status: 'warning',
      title: t('share-preview-menu.error_toggle-sharing', {context: 'toggle-sharing'}),
    })
  }, [pushToast, t])

  const handleDisableSharing = async () => {
    // Workaround for React Compiler not yet fully supporting try/catch/finally syntax
    const run = async () => {
      setDisabling(true)
      await disablePreviewAccessSharing(
        client,
        'sanity/presentation',
        typeof window === 'undefined' ? '' : location.href,
        currentUser?.id,
      )
      setSecret(null)
    }
    try {
      await run()
    } catch (error) {
      setError(error)
    }
    setDisabling(false)
  }
  const handleEnableSharing = async () => {
    // Workaround for React Compiler not yet fully supporting try/catch/finally syntax
    const run = async () => {
      setEnabling(true)

      const previewUrlSecret = await enablePreviewAccessSharing(
        client,
        'sanity/presentation',
        typeof window === 'undefined' ? '' : location.href,
        currentUser?.id,
      )
      setSecret(previewUrlSecret.secret)
    }
    try {
      await run()
    } catch (error) {
      setError(error)
    }
    setEnabling(false)
  }

  const handleCopyUrl = useCallback(async () => {
    // Workaround for React Compiler not yet fully supporting try/catch/finally syntax
    const run = async () => {
      if (!url) {
        throw new Error('No URL to copy')
      }
      await navigator.clipboard.writeText(url.toString())
      pushToast({
        closable: true,
        status: 'success',
        title: t('share-url.clipboard.status', {context: 'success'}),
      })
    }
    try {
      await run()
    } catch (error) {
      setError(error)
    }
  }, [pushToast, t, url])

  useEffect(() => {
    let controller = new AbortController()
    let usedTags: SyncTag[] = []
    async function fetchShareSecret(lastLiveEventId: string | null, signal: AbortSignal) {
      const {result, syncTags} = await client.fetch<string | null>(
        fetchSharedAccessQuery,
        {},
        {filterResponse: false, lastLiveEventId, tag: 'presentation.fetch-shared-access-secret'},
      )
      if (Array.isArray(syncTags)) {
        usedTags = syncTags
      }
      if (!signal.aborted) {
        setSecret(result)
      }
    }
    const subscription = client.live
      .events()
      .pipe(
        // Paused while the page is hidden, and read from scratch when it is shown again
        pauseWhileDocumentHidden({onResume: () => ({type: 'resume' as const})}),
      )
      .subscribe({
        next: (event) => {
          if (event.type === 'resume') {
            // Changes may have been missed while the page was hidden
            controller.abort()
            controller = new AbortController()
            void fetchShareSecret(null, controller.signal)
          }
          if (event.type === 'message') {
            controller.abort()
            controller = new AbortController()
            if (event.tags.some((tag) => usedTags.includes(tag))) {
              void fetchShareSecret(event.id, controller.signal)
            }
          }
        },
        error: setError,
      })

    void fetchShareSecret(null, controller.signal).finally(() => setLoading(false))

    return () => {
      subscription.unsubscribe()
      controller.abort()
    }
  }, [client])

  return (
    <MenuButton
      button={
        <Button
          aria-label={t('preview-frame.share-button.aria-label')}
          icon={ShareIcon}
          mode="bleed"
          tooltipProps={null}
        />
      }
      id="share-menu"
      menu={
        <Menu style={{maxWidth: 248}} padding={canUseSharedPreviewAccess ? undefined : 0}>
          {canUseSharedPreviewAccess ? (
            <>
              <div {...stylex.props(styles.switchRow)}>
                <Tooltip
                  animate
                  content={t('share-preview-menu.toggle-button.tooltip', {
                    context: url ? 'disable' : 'enable',
                  })}
                  fallbackPlacements={['bottom-start']}
                  placement="bottom"
                  portal
                >
                  <div>
                    <Switch
                      description={t('share-preview-menu.toggle-button.label', {
                        context: 'second-line',
                      })}
                      isLoading={busy}
                      label={t('share-preview-menu.toggle-button.label', {
                        context: 'first-line',
                      })}
                      onChange={
                        !canToggleSharePreviewAccess
                          ? handleUnableToToggle
                          : enabling || disabling
                            ? noop
                            : url
                              ? handleDisableSharing
                              : handleEnableSharing
                      }
                      value={enabling || (url !== null && !disabling)}
                    />
                  </div>
                </Tooltip>
              </div>
              <VStack padding={3} paddingBlockStart={2}>
                <VStack gap={3}>
                  <StudioCard tone={busy || !url ? 'transparent' : undefined} xstyle={styles.qr}>
                    <AnimatePresence>
                      {busy ? (
                        <motion.div
                          key="busy"
                          initial={{opacity: 0}}
                          animate={{opacity: 1}}
                          exit={{opacity: 0}}
                        >
                          <Spinner shade="subtle" />
                        </motion.div>
                      ) : url ? (
                        <>
                          <Suspense fallback={<Spinner />}>
                            <QRCodeSVG
                              title={t('share-preview-menu.qr-code.title', {url: url.toString()})}
                              value={url.toString()}
                              size={QrSize}
                              color="var(--card-fg-color)"
                              logoSize={QrCodeLogoSize + QrCodeLogoPadding}
                            />
                            <MotionMonogram
                              {...stylex.props(styles.monogram)}
                              initial={{opacity: -0.5}}
                              animate={{opacity: 1.5}}
                              exit={{opacity: 0}}
                            />
                          </Suspense>
                        </>
                      ) : (
                        <motion.div
                          key="placeholder"
                          {...stylex.props(styles.placeholder)}
                          initial={{opacity: 0}}
                          animate={{opacity: 1}}
                          exit={{opacity: 0}}
                        >
                          <TextWithTone tone="neutral" muted size={1} align="center">
                            {t('share-preview-menu.qr-code.placeholder')}
                          </TextWithTone>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </StudioCard>
                  <TextWithTone tone="neutral" muted size={1}>
                    {t('share-preview-menu.qr-code.instructions')}
                  </TextWithTone>
                </VStack>
              </VStack>
              <MenuDivider />
              <MenuItem
                disabled={!url || disabling}
                icon={CopyIcon}
                onClick={handleCopyUrl}
                text={t('share-preview-menu.copy-url.text')}
              />
            </>
          ) : (
            <StudioCard padding={2} tone="caution" radius={3}>
              <TextWithTone tone="caution" size={2} style={{textWrap: 'pretty'}}>
                {t('share-preview-menu.error', {context: 'missing-grants'})}
              </TextWithTone>
            </StudioCard>
          )}
        </Menu>
      }
      popover={{
        constrainSize: true,
        placement: 'bottom',
        portal: true,
      }}
    />
  )
}
