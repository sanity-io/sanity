import {Button} from '@astryxdesign/core/Button'
import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Link} from '@astryxdesign/core/Link'
import {VStack} from '@astryxdesign/core/VStack'
import {LaunchIcon} from '@sanity/icons/Launch'
import {Suspense, use, useCallback, useMemo} from 'react'
import {useObservable} from 'react-rx'
import {useNumberFormat} from 'sanity'
import {useProjectStore} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'
import {useTranslation} from 'sanity/i18n'

import {visionLocaleNamespace} from '../../i18n'
import {VisionCard} from '../../ui/VisionCard'
import {VisionText} from '../../ui/VisionText'
import {
  AI_CREDITS_DOCS_URL,
  type AiCredits,
  aiSpendingLimitUrl,
  aiUsageUrl,
  canUpsellAiCredits,
} from '../util/aiCredits'
import {type AiCreditsUpsellContextValue, useAiCreditsUpsell} from './AiCreditsUpsellContext'

export interface AiCreditsStatusProps {
  /** The credits as last read, or as the response that turned a request down reported them */
  credits: AiCredits | undefined
  /** The project's API host, which says which Sanity website Manage is on */
  apiHost: string | undefined
  /** Text size of the note; the card has its own */
  size?: 0 | 1
}

/** The ID of the organization the project belongs to, for links to its pages in Manage */
function useOrganizationId(): string | null {
  const projectStore = useProjectStore()
  const organizationId$ = useMemo(() => projectStore.getOrganizationId(), [projectStore])
  return useObservable(organizationId$, null)
}

interface AiCreditsNoteProps {
  used: number
  quota: number | undefined
  apiHost: string | undefined
  size: 0 | 1
}

/** How many credits are left this month, with a link to the organization's AI usage in Manage */
function AiCreditsNote({used, quota, apiHost, size}: AiCreditsNoteProps) {
  const {t} = useTranslation(visionLocaleNamespace)
  const numberFormat = useNumberFormat()
  const organizationId = useOrganizationId()
  const format = (value: number) => numberFormat.format(value)

  let note: string
  if (quota === undefined) {
    note = t('vision.ai-credits.used', {used: format(used)})
  } else if (used > quota) {
    note = t('vision.ai-credits.deficit', {
      used: format(used),
      deficit: format(used - quota),
      quota: format(quota),
    })
  } else {
    note = t('vision.ai-credits.balance', {balance: format(quota - used), quota: format(quota)})
  }

  return (
    <VisionText data-testid="vision-ai-credits" muted size={size} as="div">
      {note}{' '}
      <Link href={aiUsageUrl(apiHost, organizationId)} isExternalLink type="inherit">
        {t('vision.ai-credits.usage')}
      </Link>
    </VisionText>
  )
}

interface AiCreditsLimitCardProps {
  credits: AiCredits
  apiHost: string | undefined
}

/**
 * The organization is out of AI credits: what that means, and the way to more of them. Agent
 * Actions turn every request down until then, so this stands where their result would. Where a
 * bigger plan comes with more credits and the upsell content has arrived, the way is the upsell
 * dialog; otherwise, and while the content is on its way, it is the spending limit in Manage.
 */
function AiCreditsLimitCard({credits, apiHost}: AiCreditsLimitCardProps) {
  const upsell = useAiCreditsUpsell()
  const manageCard = <AiCreditsLimitCardContent apiHost={apiHost} credits={credits} />
  if (!upsell || !canUpsellAiCredits(credits)) return manageCard
  return (
    <Suspense fallback={manageCard}>
      <UpsellableAiCreditsLimitCard apiHost={apiHost} credits={credits} upsell={upsell} />
    </Suspense>
  )
}

interface UpsellableAiCreditsLimitCardProps extends AiCreditsLimitCardProps {
  upsell: AiCreditsUpsellContextValue
}

/** The card once the upsell content is settled: with the Upgrade button when the content came */
function UpsellableAiCreditsLimitCard({
  credits,
  apiHost,
  upsell,
}: UpsellableAiCreditsLimitCardProps) {
  const {upsellData} = use(upsell.upsellDataPromise)
  const handleUpgrade = useCallback(() => upsell.openDialog('ai_credits_card'), [upsell])
  return (
    <AiCreditsLimitCardContent
      apiHost={apiHost}
      credits={credits}
      onUpgrade={upsellData ? handleUpgrade : undefined}
    />
  )
}

interface AiCreditsLimitCardContentProps extends AiCreditsLimitCardProps {
  /** Opens the upsell dialog; without it, the primary action leads to the spending limit in Manage */
  onUpgrade?: () => void
}

function AiCreditsLimitCardContent({credits, apiHost, onUpgrade}: AiCreditsLimitCardContentProps) {
  const {t} = useTranslation(visionLocaleNamespace)
  const numberFormat = useNumberFormat()
  const organizationId = useOrganizationId()
  const {used, quota} = credits

  let description: string
  if (used === undefined || quota === undefined) {
    description = t(
      onUpgrade
        ? 'vision.ai-credits.limit.description-upgrade-unknown'
        : 'vision.ai-credits.limit.description-unknown',
    )
  } else {
    description = t(
      onUpgrade
        ? 'vision.ai-credits.limit.description-upgrade'
        : 'vision.ai-credits.limit.description',
      {used: numberFormat.format(used), quota: numberFormat.format(quota)},
    )
  }

  return (
    <VisionCard border data-testid="vision-ai-credits-limit" padding={3} radius={2}>
      <VStack gap={3}>
        <VisionText size={1} weight="medium" as="div">
          {t('vision.ai-credits.limit.title')}
        </VisionText>
        <VisionText muted size={1} as="div">
          {description}
        </VisionText>
        <HStack gap={2} justify="end">
          <Button
            label={t('vision.ai-credits.limit.learn-more')}
            variant="ghost"
            endContent={<Icon icon={LaunchIcon} />}
            size="sm"
            as="a"
            href={AI_CREDITS_DOCS_URL}
            rel="noreferrer"
            target="_blank"
          />
          {onUpgrade ? (
            <Button
              label={t('vision.ai-credits.limit.upgrade')}
              variant="primary"
              size="sm"
              data-testid="vision-ai-credits-upgrade"
              onClick={onUpgrade}
            />
          ) : (
            <Button
              label={t('vision.ai-credits.limit.manage')}
              variant="primary"
              size="sm"
              as="a"
              data-testid="vision-ai-credits-manage"
              href={aiSpendingLimitUrl(apiHost, organizationId)}
              rel="noreferrer"
              target="_blank"
            />
          )}
        </HStack>
      </VStack>
    </VisionCard>
  )
}

/**
 * What the organization's AI credits mean for the Agent Actions control this stands under:
 * nothing while they are unknown, how many are left while requests go through, and the way to
 * more of them once the spending limit is reached
 */
export function AiCreditsStatus({credits, apiHost, size = 1}: AiCreditsStatusProps) {
  if (!credits) return null
  if (!credits.granted) return <AiCreditsLimitCard apiHost={apiHost} credits={credits} />
  if (credits.used === undefined) return null
  return <AiCreditsNote apiHost={apiHost} quota={credits.quota} size={size} used={credits.used} />
}
