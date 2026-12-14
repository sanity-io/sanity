import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import {
  Card,
  Flex,
  Icon,
  Text,
} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'
import {useTranslation} from 'sanity/i18n'

import {visionLocaleNamespace} from '../../i18n'
import {type ResolvedRequest} from '../hooks/useResolvedRequest'
import {usePerspectiveOptionName} from './request/OptionFields'

type PerspectiveNotSentRequest = Pick<
  ResolvedRequest,
  'apiVersion' | 'tabPerspective' | 'unsupportedPerspective'
>

/**
 * Says why the tab's perspective does not apply, or `undefined` while it does: the API version
 * is too old to take it, so the request goes out without it
 */
export function usePerspectiveNotSentMessage(
  resolved: PerspectiveNotSentRequest,
): string | undefined {
  const {t} = useTranslation(visionLocaleNamespace)
  const perspectiveName = usePerspectiveOptionName(resolved.tabPerspective)
  const {unsupportedPerspective} = resolved
  if (!unsupportedPerspective) return undefined

  return t(
    unsupportedPerspective.kind === 'release'
      ? 'vision.options.perspective.not-sent-release'
      : 'vision.options.perspective.not-sent',
    {
      perspective: perspectiveName,
      apiVersion: resolved.apiVersion,
      requiredApiVersion: unsupportedPerspective.requiredApiVersion,
    },
  )
}

export interface PerspectiveNotSentNoticeProps {
  testId: string
  message: string
}

/** Says that the tab's perspective is not sent, because the API version is too old for it */
export function PerspectiveNotSentNotice({testId, message}: PerspectiveNotSentNoticeProps) {
  return (
    <Card border data-testid={testId} padding={3} radius={2} tone="caution">
      <Flex gap={3}>
        <Icon
          size={1}
          icon={WarningOutlineIcon}
          muted
          style={{margin: '-0.375rem'}}
          tone="caution"
        />
        <Text size={1} as="div" trim={true} tone="caution">
          {message}
        </Text>
      </Flex>
    </Card>
  )
}
