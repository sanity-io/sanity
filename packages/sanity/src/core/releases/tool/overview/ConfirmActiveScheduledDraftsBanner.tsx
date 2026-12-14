import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {type ReleaseDocument} from '@sanity/client'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import * as stylex from '@stylexjs/stylex'
import {useCallback, useMemo, useState} from 'react'

import {Button} from '../../../../ui-components/button/Button'
import {StudioCard} from '../../../astryx'
import {TextWithTone} from '../../../components/textWithTone/TextWithTone'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {Translate} from '../../../i18n/Translate'
import {isCardinalityOneRelease} from '../../../util/releaseUtils'
import {releasesLocaleNamespace} from '../../i18n'
import {ConfirmScheduledDraftsDialog} from './ConfirmScheduledDraftsDialog'
import {type Mode} from './queryParamUtils'

const layout = stylex.create({
  boxLayout: {padding: 4, marginBottom: 20, flexBasis: 'auto', flexGrow: 0, flexShrink: 0},
  flexBasis0FlexGrow1: {flexBasis: '0%', flexGrow: 1},
  flexLayout: {flexBasis: 'auto', flexGrow: 0, flexShrink: 0},
})

interface ConfirmActiveScheduledDraftsBannerProps {
  releases: ReleaseDocument[]
  releaseGroupMode: Mode
  hasDateFilter: boolean
  onNavigateToPaused: () => void
}

/**
 * Active drafts are those with state='active' and cardinality='one'
 */
export function ConfirmActiveScheduledDraftsBanner({
  releases,
  releaseGroupMode,
  hasDateFilter,
  onNavigateToPaused,
}: ConfirmActiveScheduledDraftsBannerProps) {
  const {t} = useTranslation(releasesLocaleNamespace)
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const activeScheduledDrafts = useMemo(
    () =>
      releases.filter((release) => release.state === 'active' && isCardinalityOneRelease(release)),
    [releases],
  )

  const shouldOpenDialog = releaseGroupMode === 'paused' && !hasDateFilter

  const handleCloseDialog = useCallback(() => {
    setIsDialogOpen(false)
  }, [])

  const handleClick = useCallback(
    () => (shouldOpenDialog ? setIsDialogOpen(true) : onNavigateToPaused()),
    [shouldOpenDialog, onNavigateToPaused],
  )

  if (activeScheduledDrafts.length === 0) {
    return null
  }

  const buttonText = shouldOpenDialog
    ? t('banner.confirm-active-scheduled-drafts.button-paused')
    : t('banner.confirm-active-scheduled-drafts.button')

  return (
    <>
      <div {...stylex.props(layout.boxLayout)}>
        <StudioCard paddingX={2} paddingY={2} radius={3} tone="caution">
          <HStack align="center" gap={3} paddingInline={2}>
            <Icon
              icon={WarningOutlineIcon}
              size="sm"
              color="warning"
              style={{margin: '-0.3125rem'}}
            />
            <HStack align="center" gap={2} paddingBlock={2} xstyle={layout.flexBasis0FlexGrow1}>
              <TextWithTone tone="caution" size={1} weight="medium">
                <Translate
                  t={t}
                  i18nKey="banner.confirm-active-scheduled-drafts"
                  values={{count: activeScheduledDrafts.length}}
                />
              </TextWithTone>
            </HStack>
            <HStack xstyle={layout.flexLayout}>
              <Button text={buttonText} mode="bleed" tone="caution" onClick={handleClick} />
            </HStack>
          </HStack>
        </StudioCard>
      </div>

      {isDialogOpen && (
        <ConfirmScheduledDraftsDialog
          activeScheduledDrafts={activeScheduledDrafts}
          onClose={handleCloseDialog}
        />
      )}
    </>
  )
}
