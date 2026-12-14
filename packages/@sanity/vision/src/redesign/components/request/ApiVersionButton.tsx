import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import {Button} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'
import {useTranslation} from 'sanity/i18n'

import {visionLocaleNamespace} from '../../../i18n'
import {type ResolvedRequest} from '../../hooks/useResolvedRequest'
import {usePerspectiveNotSentMessage} from '../PerspectiveNotSentNotice'
import {VisionTooltip} from '../VisionTooltip'
import {usePerspectiveOptionName} from './OptionFields'

/** The fields of the Options panel the button can show */
export type RevealedOption = 'apiVersion' | 'cdnBlocked' | 'dataset' | 'perspective' | 'variant'

export interface ApiVersionButtonProps {
  resolved: Pick<
    ResolvedRequest,
    | 'apiVersion'
    | 'isValidApiVersion'
    | 'isApiVersionLocked'
    | 'useCdn'
    | 'isCdnBlockedByPerspective'
    | 'tabPerspective'
    | 'unsupportedPerspective'
  >
  /** Shows a field in the Options panel */
  onReveal: (option: RevealedOption) => void
}

/**
 * The API version the tab's requests go out with, and whether they go to the API CDN, next to
 * Fetch, so it is in view while the Options panel is collapsed or scrolled away. Pressing it
 * shows the field that changes it: while the perspective keeps the queries off the CDN, the notice that
 * says so, with its action in focus.
 */
export function ApiVersionButton({resolved, onReveal}: ApiVersionButtonProps) {
  const {t} = useTranslation(visionLocaleNamespace)
  const {apiVersion, isValidApiVersion, isApiVersionLocked, useCdn, isCdnBlockedByPerspective} =
    resolved
  const perspectiveName = usePerspectiveOptionName(resolved.tabPerspective)
  const cdnBlocked = isValidApiVersion && isCdnBlockedByPerspective
  const perspectiveNotSent = usePerspectiveNotSentMessage(resolved)
  const perspectiveSkipped = isValidApiVersion && perspectiveNotSent !== undefined
  let tooltip = useCdn
    ? t('vision.api-version.tooltip-cdn', {version: apiVersion})
    : t('vision.api-version.tooltip', {version: apiVersion})
  if (!isValidApiVersion) tooltip = t('vision.api-version.tooltip-invalid')
  else if (cdnBlocked) {
    tooltip = t('vision.api-version.tooltip-cdn-blocked', {
      version: apiVersion,
      perspective: perspectiveName,
    })
  } else if (perspectiveSkipped) {
    tooltip = t('vision.api-version.tooltip-perspective-not-sent', {
      version: apiVersion,
      perspective: perspectiveName,
    })
  } else if (isApiVersionLocked) {
    tooltip = t('vision.api-version.tooltip-locked', {version: apiVersion})
  }

  return (
    <VisionTooltip content={tooltip} placement="top">
      <Button
        data-cdn-blocked={cdnBlocked || undefined}
        data-perspective-not-sent={perspectiveSkipped || undefined}
        data-testid="vision-api-version-button"
        fontSize={1}
        icon={cdnBlocked || perspectiveSkipped ? WarningOutlineIcon : undefined}
        mode="bleed"
        onClick={() => {
          if (cdnBlocked) onReveal('cdnBlocked')
          else onReveal(perspectiveSkipped ? 'perspective' : 'apiVersion')
        }}
        padding={2}
        text={
          isValidApiVersion
            ? t(useCdn ? 'vision.api-version.button-cdn' : 'vision.api-version.button', {
                version: apiVersion,
              })
            : t('vision.api-version.button-invalid')
        }
        tone={isValidApiVersion && !cdnBlocked && !perspectiveSkipped ? 'default' : 'caution'}
      />
    </VisionTooltip>
  )
}
