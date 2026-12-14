import {Button} from '@astryxdesign/core/Button'
import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {VStack} from '@astryxdesign/core/VStack'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import {useTranslation} from 'sanity/i18n'

import {visionLocaleNamespace} from '../../i18n'
import {layoutStyles} from '../../ui/layout'
import {VisionCard} from '../../ui/VisionCard'
import {VisionText} from '../../ui/VisionText'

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
    <VisionCard border data-testid={testId} padding={3} radius={2} tone="caution">
      <HStack gap={3}>
        <Icon color="warning" icon={WarningOutlineIcon} size="sm" style={{margin: '-0.375rem'}} />
        <VStack gap={3} xstyle={layoutStyles.grow}>
          <VisionText size={1} weight="medium" as="div" tone="caution">
            {t('vision.options.use-cdn.blocked.title')}
          </VisionText>
          <VisionText size={1} as="div" tone="caution">
            {t('vision.options.use-cdn.blocked', {perspective: perspectiveName})}
          </VisionText>
          {onUsePublished && (
            <HStack>
              <Button
                label={t('vision.options.use-cdn.use-published')}
                variant="secondary"
                size="sm"
                data-testid={`${testId}-use-published`}
                onClick={onUsePublished}
              />
            </HStack>
          )}
        </VStack>
      </HStack>
    </VisionCard>
  )
}
