import {CodeIcon} from '@sanity/icons/Code'
import {EllipsisHorizontalIcon} from '@sanity/icons/EllipsisHorizontal'
import {UnpublishIcon} from '@sanity/icons/Unpublish'
import {UsersIcon} from '@sanity/icons/Users'
import {Button} from '@sanity/ui'
import {useCallback, useState} from 'react'
import {useTranslation} from 'sanity/i18n'
import {Box, Flex, IconButton, Text, Button as Ui5Button} from 'ui5'

import {useVisionTelemetry} from '../../../__telemetry__/useVisionTelemetry'
import {visionLocaleNamespace} from '../../../i18n'
import {type QueryRequestBuilder} from '../../hooks/useQueryRequestBuilder'
import {type ResolvedRequest} from '../../hooks/useResolvedRequest'
import {useShareTab} from '../../hooks/useShareTab'
import {type QueryRequest, type VisionTab} from '../../store/types'
import {usePendingEdits} from '../../store/VisionActorContext'
import * as themeStyles from '../themeTokens.module.css'
import {VisionDialog} from '../VisionDialog'
import {VisionMenu, VisionMenuButton, VisionMenuItem} from '../VisionMenu'
import {ExportQueryDialog} from './ExportQueryDialog'

export interface QueryActionsMenuProps {
  tab: VisionTab
  request: QueryRequest | null
  buildRequest: QueryRequestBuilder['buildRequest']
  resolved: ResolvedRequest
}

/** The "More actions" menu in the query pane's toolbar, next to Copy: export the query or share the tab */
export function QueryActionsMenu(props: QueryActionsMenuProps) {
  const {tab, request, buildRequest, resolved} = props
  const {t} = useTranslation(visionLocaleNamespace)
  const pendingEdits = usePendingEdits()
  const telemetry = useVisionTelemetry()
  const [exportOpen, setExportOpen] = useState(false)
  const moreActions = t('vision.actions.more')
  const shareTab = useShareTab(tab, {request, buildRequest, resolved})

  const openExport = useCallback(() => {
    // Params typed within the debounce window belong to the exported request; committing them
    // re-renders the dialog with the request built from them
    pendingEdits.commit()
    telemetry.dialogOpened('export-query')
    setExportOpen(true)
  }, [pendingEdits, telemetry])

  return (
    <>
      <VisionMenuButton
        button={
          <IconButton
            aria-label={t('vision.query.actions')}
            data-testid="vision-query-menu-button"
            icon={EllipsisHorizontalIcon}
            // oxlint-disable-next-line @sanity/i18n/no-attribute-string-literals -- button level, not user-facing copy
            level="tertiary"
          />
        }
        menu={
          <VisionMenu data-testid="vision-query-menu">
            <VisionMenuItem
              data-testid="vision-export-query"
              disabled={!request}
              icon={CodeIcon}
              onClick={openExport}
              text={t('vision.query.export')}
            />
            {shareTab.canShare && (
              <VisionMenuItem
                data-testid="vision-share-tab"
                disabled={!shareTab.shareEnabled}
                icon={UsersIcon}
                onClick={shareTab.share}
                text={t('vision.tabs.share')}
              />
            )}
            {shareTab.sharedQuery && (
              <VisionMenuItem
                data-testid="vision-unshare-tab"
                icon={UnpublishIcon}
                onClick={() => void shareTab.unshare()}
                text={t('vision.tabs.unshare')}
              />
            )}
          </VisionMenu>
        }
        onOpen={() => {
          // Params typed within the debounce window decide whether the tab changed since it
          // was shared, and so whether the menu offers to share it again
          pendingEdits.commit()
        }}
        tooltip={moreActions}
      />
      {exportOpen && request && (
        <ExportQueryDialog
          onClose={() => setExportOpen(false)}
          request={request}
          resolved={resolved}
        />
      )}
      {shareTab.confirming && (
        <VisionDialog
          animate
          data-testid="vision-share-tab-dialog"
          footer={
            <Flex gap={2} justifyContent="flex-end" padding={3}>
              <Ui5Button
                // oxlint-disable-next-line @sanity/i18n/no-attribute-string-literals -- button level, not user-facing copy
                level="tertiary"
                onClick={shareTab.cancelShare}
                text={t('action.query-cancel')}
              />
              <Button
                data-testid="vision-share-tab-confirm"
                onClick={() => void shareTab.confirmShare()}
                text={t('label.share')}
                tone="primary"
              />
            </Flex>
          }
          header={t('vision.tabs.share')}
          id="vision-share-tab-dialog"
          onClose={shareTab.cancelShare}
          width={0}
        >
          <Box className={themeStyles.themeTokens} padding={4}>
            <Text size={1} as="div" trim={true}>
              {t('save-query.share-warning')}
            </Text>
          </Box>
        </VisionDialog>
      )}
    </>
  )
}
