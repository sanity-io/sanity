import {HStack} from '@astryxdesign/core/HStack'
import {semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {type PluginPayload} from '@sanity/media-library-types/plugin'
import {type Asset} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {type ReactNode, useCallback, useMemo} from 'react'

import {Button} from '../../../../../ui-components/button/Button'
import {StudioCard} from '../../../../astryx'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {useColorSchemeValue} from '../../../../studio/colorScheme'
import {useAuthType} from '../hooks/useAuthType'
import {usePluginFrameUrl} from '../hooks/usePluginFrameUrl'
import {usePluginPostMessage} from '../hooks/usePluginPostMessage'
import {useSanityMediaLibraryConfig} from '../hooks/useSanityMediaLibraryConfig'
import {type PluginPostMessage} from '../types'
import {AppDialog} from './Dialog'
import {Iframe} from './Iframe'

const styles = stylex.create({
  footer: {
    minHeight: '2dvh',
    position: 'relative',
  },
  frame: {
    borderTopWidth: 1,
    borderTopStyle: 'solid',
    borderTopColor: semantic['--sanity-color-surface-default-border'],
    display: 'flex',
    inset: 0,
    overflow: 'hidden',
    position: 'absolute',
  },
})

export interface OpenInSourceDialogProps {
  /** Opaque key for Media Library iframe picker state partitioning; usually precomputed in the asset source. */
  pickerPersistenceKey?: string
  asset: Asset
  dialogHeaderTitle: ReactNode
  selectNewAssetButtonLabel: string
  onClose: () => void
  onSelectNewAsset: () => void
}

/**
 * Dialog that opens an asset in the Media Library for viewing/editing
 */
export function OpenInSourceDialog(props: OpenInSourceDialogProps): ReactNode {
  const {
    asset,
    dialogHeaderTitle,
    onClose,
    onSelectNewAsset,
    selectNewAssetButtonLabel,
    pickerPersistenceKey,
  } = props
  const {t} = useTranslation()
  const dark = useColorSchemeValue() === 'dark'
  const mediaLibraryConfig = useSanityMediaLibraryConfig()
  const appHost = mediaLibraryConfig.__internal.hosts.app
  const authType = useAuthType()

  // Get the asset ID from the source property
  const sourceAssetId = asset.source?.id

  const params = useMemo<PluginPayload>(
    () => ({
      scheme: dark ? 'dark' : 'light',
      auth: authType,
      disableNavigation: true,
      selectAssetTypes: [],
      selectionType: 'single',
      pickerPersistenceKey,
    }),
    [dark, authType, pickerPersistenceKey],
  )

  const iframeUrl = usePluginFrameUrl(`/assets/${sourceAssetId}`, params)

  const handlePluginMessage = useCallback(
    (message: PluginPostMessage) => {
      // Close the dialog when the user navigates away from the asset page
      if (message.type === 'pageUnloaded') {
        onClose()
      }
    },
    [onClose],
  )

  const {setIframe} = usePluginPostMessage(appHost, handlePluginMessage)

  // sourceAssetId is required to construct a valid iframe URL
  if (!sourceAssetId) {
    console.warn('Cannot open asset in source: missing asset source id', {
      asset,
    })
    return null
  }

  return (
    <AppDialog
      header={dialogHeaderTitle}
      id="media-library-plugin-dialog-open-in-source"
      onClose={onClose}
      onClickOutside={onClose}
      open
      data-testid="media-library-plugin-dialog-open-in-source"
      width={3}
      footer={
        <StudioCard padding={3} shadow={1} xstyle={styles.footer}>
          <HStack align="center" gap={3} justify="between">
            <Button
              onClick={onSelectNewAsset}
              text={selectNewAssetButtonLabel}
              size="large"
              tone="neutral"
            />
            <HStack align="center" gap={2}>
              <Button
                mode="bleed"
                onClick={onClose}
                text={t('asset-source.dialog.button.cancel')}
                size="large"
              />
              <Button
                onClick={onClose}
                text={t('asset-sources.media-library.open-in-source-dialog.button.done')}
                size="large"
                tone="primary"
              />
            </HStack>
          </HStack>
        </StudioCard>
      }
    >
      <div {...stylex.props(styles.frame)}>
        <Iframe ref={setIframe} src={iframeUrl} />
      </div>
    </AppDialog>
  )
}
