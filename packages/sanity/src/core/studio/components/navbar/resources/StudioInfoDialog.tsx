import {Badge} from '@astryxdesign/core/Badge'
import {Grid} from '@astryxdesign/core/Grid'
import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Link} from '@astryxdesign/core/Link'
import {Spinner} from '@astryxdesign/core/Spinner'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {CogIcon} from '@sanity/icons/Cog'
import {GithubIcon} from '@sanity/icons/Github'
import {LaunchIcon} from '@sanity/icons/Launch'
import {RefreshIcon} from '@sanity/icons/Refresh'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import {SanityMonogram} from '@sanity/logos'
import * as stylex from '@stylexjs/stylex'
import {useEffect, useId} from 'react'
import semver, {type SemVer} from 'semver'

import {Button} from '../../../../../ui-components/button/Button'
import {Dialog} from '../../../../../ui-components/dialog/Dialog'
import {Tooltip} from '../../../../../ui-components/tooltip/Tooltip'
import {StudioCard} from '../../../../astryx'
import {TextWithTone} from '../../../../components/textWithTone/TextWithTone'
import {isProd} from '../../../../environment'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {Translate} from '../../../../i18n/Translate'
import {useEnvAwareSanityWebsiteUrl} from '../../../hooks/useEnvAwareSanityWebsiteUrl'
import {usePackageVersionStatus} from '../../../packageVersionStatus/usePackageVersionStatus'
import {reloadStudio} from '../../../reloadStudio'
import {useWorkspace} from '../../../workspace'
import {layoutStyles} from '../layoutStyles'

interface StudioInfoDialogProps {
  onClose: () => void
}

const MONOGRAM_SIZE = 75

type VersionTone = 'neutral' | 'caution' | 'suggest' | 'primary'

const BADGE_VARIANTS = {
  neutral: 'neutral',
  caution: 'warning',
  suggest: 'purple',
  primary: 'info',
} as const

const styles = stylex.create({
  monogram: {
    height: `${MONOGRAM_SIZE}px`,
    width: `${MONOGRAM_SIZE}px`,
  },
  spinner: {
    margin: primitives['--sanity-space-2'],
    padding: primitives['--sanity-space-2'],
    position: 'absolute',
    right: 0,
  },
  columns: {
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  },
  version: {
    minWidth: 0,
  },
  banner: {
    marginInline: primitives['--sanity-space-2'],
  },
})

function getVersionType(ver: SemVer): 'development' | 'prerelease' | 'default' {
  if (ver.prerelease.length === 0) {
    return 'default'
  }
  if (ver.prerelease.length === 1 && ver.prerelease[0] === 'dev') {
    return 'development'
  }
  return 'prerelease'
}

const HEX_ONLY = /^[0-9a-fA-F]+$/i
function resolveGithubURLFromVersion(ver: SemVer) {
  const preids = ver.prerelease
  if (preids.length === 0) {
    return `https://github.com/sanity-io/sanity/releases/tag/v${ver.version}`
  }
  const isPR = preids[0] === 'pr' && typeof preids[1] === 'number'
  if (isPR) {
    return `https://github.com/sanity-io/sanity/pull/${preids[1]}`
  }
  const isNextWithCommitHash =
    preids[0] === 'next' && ver.build.length === 1 && HEX_ONLY.test(ver.build[0])
  if (isNextWithCommitHash) {
    return `https://github.com/sanity-io/sanity/tree/${ver.build[0]}`
  }
  const isGitBranch = ver.prerelease[0] === 'git'
  const hasBuildInfo = ver.build.length > 0 && HEX_ONLY.test(ver.build[0])

  // note: slugified branch names in semver preids cannot be mapped back to their original branch name on github
  // due to the limited set of chars that's valid for preids
  if (isGitBranch && hasBuildInfo) {
    return `https://github.com/sanity-io/sanity/commit/${ver.build[0]}`
  }
  return undefined
}
export function StudioInfoDialog(props: StudioInfoDialogProps) {
  const {t} = useTranslation()
  const {onClose} = props
  const dialogId = useId()
  const {projectId} = useWorkspace()

  const {
    isAutoUpdating,
    autoUpdatingVersion,
    currentVersion,
    importMapInfo,
    latestTaggedVersion,
    versionCheckStatus,
    checkForUpdates,
    versionDeprecation,
  } = usePackageVersionStatus()

  const isUpToDate =
    latestTaggedVersion &&
    currentVersion &&
    // let prereleases that's higher than latest count as up-to-date
    currentVersion.compareMain(latestTaggedVersion) >= 0

  const currentVersionType = getVersionType(currentVersion)

  const newAutoUpdateVersionAvailable =
    currentVersion && autoUpdatingVersion ? semver.neq(currentVersion, autoUpdatingVersion) : false

  useEffect(() => {
    checkForUpdates()
    // check for updates every 10s while dialog is open
    const interval = setInterval(checkForUpdates, 10_000)
    return () => clearInterval(interval)
  }, [checkForUpdates])

  const githubUrl = resolveGithubURLFromVersion(currentVersion)
  const sanityWebsiteUrl = useEnvAwareSanityWebsiteUrl()

  const importMapWarning =
    importMapInfo?.valid && !importMapInfo.appId ? (
      <StudioCard padding={4} tone="caution">
        <HStack align="start" gap={3} xstyle={layoutStyles.shrinkable}>
          <Icon color="inherit" icon={WarningOutlineIcon} size="sm" />
          <VStack gap={5} xstyle={layoutStyles.shrinkable}>
            <TextWithTone size={1} tone="caution" weight="medium">
              {t('about-dialog.configuration-issue.header')}
            </TextWithTone>
            <TextWithTone size={1} tone="caution">
              <Translate t={t} i18nKey="about-dialog.configuration-issue.missing-appid" />
            </TextWithTone>
            <Text as="div" color="inherit" hasCapsize type="supporting">
              <Link
                color="inherit"
                hasUnderline
                href="https://www.sanity.io/docs/studio/latest-version-of-sanity"
                rel="noopener noreferrer"
                target="_blank"
                type="inherit"
              >
                {t('about-dialog.configuration-issue.missing-appid.view-documentation')} &rarr;
              </Link>
            </Text>
          </VStack>
        </HStack>
        <VStack gap={2} />
      </StudioCard>
    ) : null

  const deprecationWarning = versionDeprecation ? (
    <StudioCard padding={4} tone="caution" data-testid="studio-version-deprecation-warning">
      <HStack align="start" gap={3} xstyle={layoutStyles.shrinkable}>
        <Icon color="inherit" icon={WarningOutlineIcon} size="sm" />
        <VStack gap={5} xstyle={layoutStyles.shrinkable}>
          <TextWithTone size={1} tone="caution" weight="medium">
            {t('about-dialog.version-info.deprecated.header')}
          </TextWithTone>
          <TextWithTone size={1} tone="caution">
            {t('about-dialog.version-info.deprecated.current', {
              version: versionDeprecation.version.version,
            })}
          </TextWithTone>
          {versionDeprecation.reason ? (
            <TextWithTone size={1} tone="caution">
              {t('about-dialog.version-info.deprecated.reason', {
                reason: versionDeprecation.reason,
              })}
            </TextWithTone>
          ) : null}
          <TextWithTone size={1} tone="caution">
            {versionDeprecation.isPinned
              ? // the "Manage version" button below the card leads to the pin settings
                t('about-dialog.version-info.deprecated.next-step.pinned')
              : t('about-dialog.version-info.deprecated.next-step.upgrade')}
          </TextWithTone>
          {versionDeprecation.isPinned ? null : (
            <Text as="div" color="inherit" hasCapsize type="supporting">
              <Link
                color="inherit"
                href="https://www.sanity.io/docs/studio/upgrade"
                rel="noopener noreferrer"
                target="_blank"
                type="inherit"
              >
                {t('about-dialog.version-info.deprecated.next-step.upgrade.learn-how')} &rarr;
              </Link>
            </Text>
          )}
        </VStack>
      </HStack>
    </StudioCard>
  ) : null

  const currentVersionDeprecated =
    versionDeprecation !== undefined && semver.eq(versionDeprecation.version, currentVersion)
  const autoUpdatingVersionDeprecated =
    versionDeprecation !== undefined &&
    autoUpdatingVersion !== undefined &&
    semver.eq(versionDeprecation.version, autoUpdatingVersion)

  const versionBadgeTone: VersionTone = currentVersionDeprecated
    ? 'caution'
    : currentVersionType === 'development'
      ? 'caution'
      : currentVersionType === 'prerelease'
        ? 'suggest'
        : 'neutral'
  return (
    <Dialog width={0} onClickOutside={onClose} id={dialogId} padding={false}>
      {versionCheckStatus?.checking ? (
        <HStack xstyle={[layoutStyles.shrinkable, styles.spinner]}>
          <Spinner size="sm" />
        </HStack>
      ) : null}

      <VStack gap={3} paddingBlock={3} xstyle={layoutStyles.shrinkable}>
        <HStack align="center" justify="center" paddingBlock={5} xstyle={layoutStyles.shrinkable}>
          <StudioCard overflow="hidden" radius={4} xstyle={styles.monogram}>
            <SanityMonogram height={MONOGRAM_SIZE} width={MONOGRAM_SIZE} />
          </StudioCard>
        </HStack>
        <Grid gap={2} xstyle={[layoutStyles.shrinkable, styles.columns]}>
          <HStack align="center" justify="end" xstyle={layoutStyles.shrinkable}>
            <Text as="h2" hasCapsize type="label" weight="semibold">
              Sanity Studio
            </Text>
          </HStack>
          <Tooltip
            placement="bottom"
            content={
              <HStack gap={1} wrap="wrap">
                <Badge
                  label={ensureVersionPrefix(currentVersion.version)}
                  variant={BADGE_VARIANTS[versionBadgeTone]}
                />
                <Badge
                  label={
                    currentVersionDeprecated
                      ? t('about-dialog.version-info.tooltip.deprecated')
                      : currentVersionType === 'development'
                        ? t('about-dialog.version-info.tooltip.development')
                        : currentVersionType === 'prerelease'
                          ? t('about-dialog.version-info.tooltip.prerelease')
                          : t('about-dialog.version-info.tooltip.up-to-date')
                  }
                />
              </HStack>
            }
          >
            <HStack
              align="center"
              gap={2}
              paddingInlineEnd={2}
              xstyle={[layoutStyles.shrinkable, styles.version]}
            >
              <Badge
                label={currentVersion ? ensureVersionPrefix(currentVersion.version) : 'unknown'}
                variant={BADGE_VARIANTS[versionBadgeTone]}
              />
              {githubUrl && (
                <Button
                  as="a"
                  target="_blank"
                  rel="noopener noreferrer"
                  icon={GithubIcon}
                  mode="bleed"
                  tooltipProps={{content: t('about-dialog.version-info.view-on-github')}}
                  href={githubUrl}
                />
              )}
            </HStack>
          </Tooltip>

          {isAutoUpdating && newAutoUpdateVersionAvailable ? (
            <>
              <HStack align="center" justify="end" xstyle={layoutStyles.shrinkable}>
                <Text as="div" hasCapsize type="label" weight="semibold">
                  {/* Note that this is not necessary a *higher* version than current, it's the new version made available for auto updates,
                   which in some cases could even be a downgrade compared to current */}
                  {t('about-dialog.version-info.new-version.text')}
                </Text>
              </HStack>
              <HStack align="center" gap={2} justify="start" xstyle={layoutStyles.shrinkable}>
                <Badge
                  label={autoUpdatingVersion && ensureVersionPrefix(autoUpdatingVersion?.version)}
                  variant={autoUpdatingVersionDeprecated ? 'warning' : 'info'}
                />
                <Button
                  onClick={reloadStudio}
                  mode="bleed"
                  tone="primary"
                  text={
                    // save some space by not showing text on button if prerelease
                    autoUpdatingVersion && getVersionType(autoUpdatingVersion) === 'prerelease'
                      ? undefined
                      : t('about-dialog.version-info.update-button.text')
                  }
                  tooltipProps={{content: t('about-dialog.version-info.reload-to-update')}}
                  icon={RefreshIcon}
                />
              </HStack>
            </>
          ) : isUpToDate ? null : (
            <>
              <HStack align="center" justify="end" xstyle={layoutStyles.shrinkable}>
                <Text as="div" hasCapsize type="label" weight="semibold">
                  {t('about-dialog.version-info.latest-version.header')}
                </Text>
              </HStack>
              <HStack align="center" gap={2} justify="start" xstyle={layoutStyles.shrinkable}>
                <Badge
                  label={
                    latestTaggedVersion
                      ? ensureVersionPrefix(latestTaggedVersion.version)
                      : 'unknown'
                  }
                  variant="info"
                />

                {
                  // this row only renders when a reload won't deliver the latest version, so
                  // link to how to upgrade manually (hidden on dev/prerelease builds to save space)
                  currentVersionType !== 'default' ? null : (
                    <Button
                      as="a"
                      href="https://www.sanity.io/docs/upgrade"
                      target="_blank"
                      rel="noopener noreferrer"
                      mode="bleed"
                      tooltipProps={{content: t('about-dialog.version-info.update-button.tooltip')}}
                      text={t('about-dialog.version-info.update-button.text')}
                      iconRight={LaunchIcon}
                    />
                  )
                }
              </HStack>
            </>
          )}
        </Grid>
        <VStack gap={2} paddingBlock={3} xstyle={layoutStyles.shrinkable}>
          {isAutoUpdating ? (
            <StudioCard tone="transparent" padding={2} radius={3} xstyle={styles.banner}>
              <HStack align="center" gap={2} justify="evenly" xstyle={layoutStyles.shrinkable}>
                <Text as="div" color="secondary" hasCapsize type="supporting">
                  {t('about-dialog.version-info.auto-updates.enabled')}
                </Text>
                <Button
                  as="a"
                  href={`${sanityWebsiteUrl}/manage/project/${projectId}/studios?host=${document.location.hostname}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  mode="ghost"
                  text={t('about-dialog.version-info.auto-updates.manage-version')}
                  icon={CogIcon}
                />
              </HStack>
            </StudioCard>
          ) : isProd ? (
            // note: in dev we currently can't tell if auto updates is enabled or not,
            // so instead of showing misleading info, we just don't show anything
            <StudioCard tone="transparent" padding={2} radius={3} xstyle={styles.banner}>
              <HStack align="center" gap={2} justify="evenly" xstyle={layoutStyles.shrinkable}>
                <Text as="div" color="secondary" hasCapsize type="supporting">
                  {t('about-dialog.version-info.auto-updates.disabled')}
                </Text>
                <Button
                  as="a"
                  href="https://www.sanity.io/docs/auto-updating-studios"
                  target="_blank"
                  rel="noopener noreferrer"
                  mode="ghost"
                  text={t('about-dialog.version-info.auto-updates.how-to-enable')}
                  iconRight={LaunchIcon}
                />
              </HStack>
            </StudioCard>
          ) : null}
          {deprecationWarning}
          {importMapWarning}
        </VStack>
        <VStack paddingInline={3} xstyle={layoutStyles.shrinkable}>
          <Button tone="primary" text="OK" paddingY={3} onClick={onClose} />
        </VStack>
      </VStack>
    </Dialog>
  )
}

function ensureVersionPrefix(str: string) {
  return str.startsWith('v') ? str : `v${str}`
}
