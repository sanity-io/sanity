import {HelpCircleIcon} from '@sanity/icons/HelpCircle'
import * as stylex from '@stylexjs/stylex'
import {lazy, Suspense, useCallback, useState} from 'react'
import semver from 'semver'

import {Menu} from '../../../../../ui-components/menu/Menu'
import {MenuDivider} from '../../../../../ui-components/menu/MenuDivider'
import {MenuButton} from '../../../../../ui-components/menuButton/MenuButton'
import {StatusButton} from '../../../../components/StatusButton'
import {STUDIO_DSN} from '../../../../error/sentry/sentryErrorReporter'
import {useFeedbackAvailable} from '../../../../feedback/hooks/useFeedbackAvailable'
import {useFeedbackTelemetry} from '../../../../feedback/hooks/useFeedbackTelemetry'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {useRenderingContext} from '../../../../store/renderingContext/useRenderingContext'
import {useLiveUserApplication} from '../../../liveUserApplication/useLiveUserApplication'
import {usePackageVersionStatus} from '../../../packageVersionStatus/usePackageVersionStatus'
import {DiagnosticsMenuItem} from './DiagnosticsMenuItem'
import {FeedbackMenuItem} from './FeedbackMenuItem'
import {useHelpResourcesPromise} from './helper-functions/hooks'
import {ResourcesMenuItems} from './ResourcesMenuItems'

// The dialogs behind the help menu are only needed after a click, so they load on demand
// instead of shipping with the navbar. Opening the menu starts the fetch, so the chunks are
// normally there by the time an item is clicked and the dialog opens without a wait.
const importDiagnosticsDialog = () => import('./DiagnosticsDialog.lazy')
const importStudioFeedbackDialog = () =>
  import('../../../../feedback/components/StudioFeedbackDialog.lazy')
const importStudioInfoDialog = () => import('./StudioInfoDialog.lazy')

const DiagnosticsDialog = lazy(importDiagnosticsDialog)
const StudioFeedbackDialog = lazy(importStudioFeedbackDialog)
const StudioInfoDialog = lazy(importStudioInfoDialog)

function preloadResourcesDialogs() {
  Promise.all([
    importDiagnosticsDialog(),
    importStudioFeedbackDialog(),
    importStudioInfoDialog(),
  ]).catch(() => {
    // Ignored: rendering the lazy dialog surfaces load failures through the error boundary.
  })
}

const styles = stylex.create({
  menu: {
    maxWidth: '300px',
    minWidth: '200px',
  },
})

export function ResourcesButton() {
  const {t} = useTranslation()
  const renderingContext = useRenderingContext()
  const isInDashboard =
    renderingContext?.name === 'coreUi' || renderingContext?.name === 'messageBus'
  const feedbackAvailable = useFeedbackAvailable({dsn: STUDIO_DSN, skip: isInDashboard})
  const {userApplication, isLoading: isLoadingUserApplication} = useLiveUserApplication()

  const resourcesPromise = useHelpResourcesPromise()

  const {
    autoUpdatingVersion: autoUpdatingVersionStr,
    currentVersion: currentVersionStr,
    latestTaggedVersion: latestTaggedVersionStr,
    versionDeprecation,
  } = usePackageVersionStatus()

  const currentVersion = semver.parse(currentVersionStr)!
  const autoUpdatingVersion = semver.parse(autoUpdatingVersionStr) || undefined
  const latestTaggedVersion = semver.parse(latestTaggedVersionStr) || undefined

  const newAutoUpdateVersionAvailable =
    currentVersion && autoUpdatingVersion ? semver.neq(currentVersion, autoUpdatingVersion) : false

  const getButtonTone = () => {
    // a deprecated version that a reload won't fix is a warning
    if (versionDeprecation) return 'caution'
    if (newAutoUpdateVersionAvailable) return 'primary'
    if (!isLoadingUserApplication && !userApplication) return 'caution'
    return undefined
  }

  const [studioInfoDialogOpen, setStudioInfoDialogOpen] = useState(false)
  const handleStudioInfoDialogClose = useCallback(() => {
    setStudioInfoDialogOpen(false)
  }, [])

  const handleOpenVersionDialog = useCallback(() => {
    setStudioInfoDialogOpen(true)
  }, [])

  const [feedbackDialogOpen, setFeedbackDialogOpen] = useState(false)
  const {feedbackDialogOpened} = useFeedbackTelemetry()
  const handleOpenFeedback = useCallback(() => {
    feedbackDialogOpened()
    setFeedbackDialogOpen(true)
  }, [feedbackDialogOpened])
  const handleCloseFeedback = useCallback(() => setFeedbackDialogOpen(false), [])

  const [diagnosticsDialogOpen, setDiagnosticsDialogOpen] = useState(false)
  const handleOpenDiagnostics = useCallback(() => setDiagnosticsDialogOpen(true), [])
  const handleCloseDiagnostics = useCallback(() => setDiagnosticsDialogOpen(false), [])

  return (
    <>
      <Suspense fallback={null}>
        {studioInfoDialogOpen && <StudioInfoDialog onClose={handleStudioInfoDialogClose} />}
        {diagnosticsDialogOpen && <DiagnosticsDialog onClose={handleCloseDiagnostics} />}
        {feedbackDialogOpen && (
          <StudioFeedbackDialog
            dsn={STUDIO_DSN}
            feedbackVersion="1"
            source="studio-help-menu"
            onClose={handleCloseFeedback}
          />
        )}
      </Suspense>
      <MenuButton
        button={
          <StatusButton
            tone={getButtonTone()}
            aria-label={t('help-resources.title')}
            icon={HelpCircleIcon}
            data-testid="button-resources-menu"
            mode="bleed"
            tooltipProps={{content: t('help-resources.title')}}
          />
        }
        id="menu-button-resources"
        onOpen={preloadResourcesDialogs}
        menu={
          <Menu data-testid="menu-button-resources" {...stylex.props(styles.menu)}>
            {!isInDashboard && feedbackAvailable && (
              <FeedbackMenuItem onClick={handleOpenFeedback} />
            )}
            <DiagnosticsMenuItem onClick={handleOpenDiagnostics} />
            <MenuDivider />
            <ResourcesMenuItems
              currentVersion={currentVersion}
              latestTaggedVersion={latestTaggedVersion}
              newAutoUpdateVersion={newAutoUpdateVersionAvailable ? autoUpdatingVersion : undefined}
              deprecatedVersion={versionDeprecation?.version}
              resourcesPromise={resourcesPromise}
              onOpenStudioVersionDialog={handleOpenVersionDialog}
            />
          </Menu>
        }
        popover={{constrainSize: true, tone: 'default'}}
      />
    </>
  )
}
