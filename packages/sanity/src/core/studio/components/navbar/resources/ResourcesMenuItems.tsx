// The design of the Studio version menu item doesn't align with the limitations of the
// 'ui-components/menuItem/MenuItem.tsx' since we want both a subtitle and a top right aligned version badge.
import {Badge} from '@astryxdesign/core/Badge'
import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {LaunchIcon} from '@sanity/icons/Launch'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import * as stylex from '@stylexjs/stylex'
import {Fragment, Suspense, use, useCallback} from 'react'
import {type ObservablePromise} from 'react-rx'
import {type SemVer} from 'semver'

import {MenuDivider} from '../../../../../ui-components/menu/MenuDivider'
import {MenuItem} from '../../../../../ui-components/menuItem/MenuItem'
import {StudioCard} from '../../../../astryx'
import {LoadingBlock} from '../../../../components/loadingBlock/LoadingBlock'
import {TextWithTone} from '../../../../components/textWithTone/TextWithTone'
import {isDev} from '../../../../environment'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {useEnvAwareSanityWebsiteUrl} from '../../../hooks/useEnvAwareSanityWebsiteUrl'
import {useLiveUserApplication} from '../../../liveUserApplication/useLiveUserApplication'
import {reloadStudio} from '../../../reloadStudio'
import {StudioAnnouncementsMenuItem} from '../../../studioAnnouncements/StudioAnnouncementsMenuItem'
import {useWorkspaces} from '../../../workspaces/useWorkspaces'
import {layoutStyles} from '../layoutStyles'
import {type ResourcesResponse, type Section} from './helper-functions/types'
import {useCanDeployStudio} from './useCanDeployStudio'

const styles = stylex.create({
  title: {
    color: 'var(--card-fg-color)',
  },
  subtitle: {
    color: 'var(--card-muted-fg-color)',
  },
  texts: {
    flexBasis: '0%',
    flexGrow: 1,
  },
})

type VersionTone = 'positive' | 'caution'

interface ResourcesMenuItemProps {
  /** The `/help` response, settled as `undefined` when the request failed */
  resourcesPromise: ObservablePromise<ResourcesResponse | undefined>
  currentVersion: SemVer
  newAutoUpdateVersion?: SemVer
  latestTaggedVersion?: SemVer
  /** A deprecated version the user should be warned about (running, or pinned to) */
  deprecatedVersion?: SemVer
  onOpenStudioVersionDialog: () => void
}

export function ResourcesMenuItems({
  resourcesPromise,
  latestTaggedVersion,
  currentVersion,
  onOpenStudioVersionDialog,
  newAutoUpdateVersion,
  deprecatedVersion,
}: ResourcesMenuItemProps) {
  return (
    <>
      {/* Studio version information */}
      <StudioVersion
        currentVersion={currentVersion}
        newAutoUpdateVersion={newAutoUpdateVersion}
        latestTaggedVersion={latestTaggedVersion}
        deprecatedVersion={deprecatedVersion}
        onOpenStudioVersionDialog={onOpenStudioVersionDialog}
      />

      <StudioRegistration />
      <MenuDivider />

      <Suspense fallback={<LoadingBlock showText />}>
        <HelpSections resourcesPromise={resourcesPromise} />
      </Suspense>
    </>
  )
}

function HelpSections({
  resourcesPromise,
}: {
  resourcesPromise: ObservablePromise<ResourcesResponse | undefined>
}) {
  const value = use(resourcesPromise)
  const sections = value?.resources?.sectionArray
  const {t} = useTranslation()

  const fallbackLinks = (
    <>
      <MenuItem<'a'>
        as="a"
        text={t('help-resources.action.join-our-community')}
        href="https://www.sanity.io/exchange/community"
        target="_blank"
      />
      <MenuItem<'a'>
        as="a"
        text={t('help-resources.action.help-and-support')}
        href="https://www.sanity.io/contact/support"
        target="_blank"
      />
      <MenuItem<'a'>
        as="a"
        text={t('help-resources.action.contact-sales')}
        href="https://www.sanity.io/contact/sales?ref=studio"
        target="_blank"
      />
    </>
  )

  return (
    <>
      {sections?.map((subSection, i) => {
        if (!subSection) return null
        return (
          <Fragment key={subSection._key}>
            <SubSection subSection={subSection} />
            {i < sections.length - 1 && <MenuDivider />}
          </Fragment>
        )
      })}

      {/* Display fallback values on error / no response */}
      {value === undefined && <div>{fallbackLinks}</div>}
    </>
  )
}

function StudioVersion({
  currentVersion,
  newAutoUpdateVersion,
  latestTaggedVersion,
  deprecatedVersion,
  onOpenStudioVersionDialog,
}: {
  currentVersion: SemVer
  newAutoUpdateVersion?: SemVer
  latestTaggedVersion?: SemVer
  deprecatedVersion?: SemVer
  onOpenStudioVersionDialog: () => void
}) {
  const {t} = useTranslation()

  const isOutdated = latestTaggedVersion
    ? (currentVersion?.compareMain?.(latestTaggedVersion) ?? 0) < 0
    : false

  let versionTone: VersionTone = 'positive'
  let subtitle = t('help-resources.up-to-date')
  let action = onOpenStudioVersionDialog
  let testId = 'menu-item-studio-version'

  if (deprecatedVersion) {
    // a reload won't fix this (not auto-updating, or pinned to the deprecated version), so send
    // the user to the dialog which explains what to do
    subtitle = t('help-resources.studio-version-deprecated', {version: deprecatedVersion.version})
    versionTone = 'caution'
    testId = 'menu-item-studio-version-deprecated'
  } else if (newAutoUpdateVersion) {
    subtitle = t('help-resources.studio-auto-update-now', {
      newVersion: newAutoUpdateVersion.version,
    })
    versionTone = 'caution'
    action = reloadStudio
    testId = 'menu-item-update-studio-now'
  } else if (isOutdated) {
    subtitle = t('help-resources.latest-sanity-version', {
      latestVersion: latestTaggedVersion?.version,
    })
    versionTone = 'caution'
  }

  const menuItem = (
    <MenuItem
      data-testid={testId}
      onClick={action}
      padding={2}
      renderMenuItem={() => (
        <HStack align="start" xstyle={layoutStyles.shrinkable}>
          <VStack gap={2} padding={1} xstyle={[layoutStyles.shrinkable, styles.texts]}>
            <Text as="div" hasCapsize type="label" xstyle={styles.title}>
              {t('help-resources.studio')}
            </Text>
            {deprecatedVersion ? (
              <HStack align="center" gap={2} xstyle={layoutStyles.shrinkable}>
                <Icon color="inherit" icon={WarningOutlineIcon} size="sm" />
                <TextWithTone size={1} tone="caution">
                  {subtitle}
                </TextWithTone>
              </HStack>
            ) : (
              <Text as="div" hasCapsize type="supporting" xstyle={styles.subtitle}>
                {subtitle}
              </Text>
            )}
          </VStack>

          <Badge
            label={t('help-resources.version', {version: currentVersion.version})}
            variant={versionTone === 'positive' ? 'success' : 'warning'}
          />
        </HStack>
      )}
    />
  )

  // same caution treatment as the "Register studio" item below
  return deprecatedVersion ? (
    <StudioCard tone="caution" radius={4}>
      {menuItem}
    </StudioCard>
  ) : (
    menuItem
  )
}

function StudioRegistration() {
  const {t} = useTranslation()
  const {userApplication} = useLiveUserApplication()
  const sanityWebsiteUrl = useEnvAwareSanityWebsiteUrl()
  const workspaces = useWorkspaces()
  const projectId = workspaces[0]?.projectId
  const canDeployStudio = useCanDeployStudio(!userApplication && !isDev)

  const handleRegisterStudio = useCallback(() => {
    if (!projectId || !canDeployStudio) return
    const url = new URL(`${sanityWebsiteUrl}/manage/project/${projectId}/studios`)
    url.searchParams.set('studio', 'add')
    url.searchParams.set('origin', window.location.origin)
    window.open(url, '_blank', 'noopener,noreferrer')
  }, [projectId, sanityWebsiteUrl, canDeployStudio])

  if (userApplication || isDev) {
    return null
  }

  return (
    <StudioCard tone="caution" radius={4}>
      <MenuItem
        text={t('help-resources.register-studio')}
        iconRight={<LaunchIcon />}
        onClick={handleRegisterStudio}
        tone="caution"
        disabled={!canDeployStudio}
      />
    </StudioCard>
  )
}

function SubSection({subSection}: {subSection: Section}) {
  return (
    <>
      {subSection?.items?.map((item) => {
        if (!item || !item.title) return null
        switch (item._type) {
          case 'externalLink':
            if (!item.url) return null
            return (
              <MenuItem<'a'>
                key={item._key}
                as="a"
                tone="default"
                text={item.title}
                href={item.url}
                target="_blank"
              />
            )
          case 'internalAction': // TODO: Add support for internal actions (MVI-2)
            if (!item.type) return null
            if (item.type === 'studio-announcements-modal')
              return <StudioAnnouncementsMenuItem key={item._key} text={item.title} />
            return (
              item.type === 'show-welcome-modal' && <MenuItem key={item._key} text={item.title} />
            )

          default:
            return null
        }
      })}
    </>
  )
}
