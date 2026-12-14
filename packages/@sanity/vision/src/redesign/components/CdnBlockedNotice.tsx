import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import {
  Button,
  Card,
  Flex,
  Icon,
  Stack,
  Text,
} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'
import {useTranslation} from 'sanity/i18n'

import {visionLocaleNamespace} from '../../i18n'

export interface CdnBlockedNoticeProps {
  testId: string
  /** The tab's perspective as the perspective select names it */
  perspectiveName: string
  /** Switches the tab to the published perspective, which the API CDN serves */
  onUsePublished?: () => void
}

/** Says that the API CDN is asked for but not used, because of the tab's perspective */
export function CdnBlockedNotice({testId, perspectiveName, onUsePublished}: CdnBlockedNoticeProps) {
  const {t} = useTranslation(visionLocaleNamespace)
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
        <Stack flex={1} gap={3}>
          <Text size={1} weight="medium" as="div" trim={true} tone="caution">
            {t('vision.options.use-cdn.blocked.title')}
          </Text>
          <Text size={1} as="div" trim={true} tone="caution">
            {t('vision.options.use-cdn.blocked', {perspective: perspectiveName})}
          </Text>
          {onUsePublished && (
            <Flex>
              <Button
                padding={2}
                data-testid={`${testId}-use-published`}
                // oxlint-disable-next-line @sanity/i18n/no-attribute-string-literals -- button level, not user-facing copy
                level="secondary"
                onClick={onUsePublished}
                text={t('vision.options.use-cdn.use-published')}
              />
            </Flex>
          )}
        </Stack>
      </Flex>
    </Card>
  )
}
