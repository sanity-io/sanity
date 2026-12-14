import {Button} from '@astryxdesign/core/Button'
import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {VStack} from '@astryxdesign/core/VStack'
import {type SanityClient} from '@sanity/client'
import {BoltIcon} from '@sanity/icons/Bolt'
import {CheckmarkCircleIcon} from '@sanity/icons/CheckmarkCircle'
import {ChevronRightIcon} from '@sanity/icons/ChevronRight'
import {InfoOutlineIcon} from '@sanity/icons/InfoOutline'
import {type ComponentType, useId, useMemo, useState} from 'react'
import {useTranslation, type TFunction} from 'sanity/i18n'

import {visionLocaleNamespace} from '../../../i18n'
import {layoutStyles} from '../../../ui/layout'
import {VisionCard, type VisionCardTone} from '../../../ui/VisionCard'
import {VisionLabel} from '../../../ui/VisionLabel'
import {VisionText} from '../../../ui/VisionText'
import {useAiFeatures} from '../../aiFeatures'
import {useAiCredits} from '../../hooks/useAiCredits'
import {type QueryAgent} from '../../hooks/useQueryAgent'
import {type ExplainStep} from '../../hooks/useQueryExplain'
import {type VisionTab} from '../../store/types'
import {type AiCredits} from '../../util/aiCredits'
import {cx} from '../../util/cx'
import {type QueryExplanation, type QueryVerdict} from '../../util/explainQuery'
import {
  HIGH_PERFORMANCE_GROQ_URL,
  type PlanInsight,
  presentPlanInsights,
  readPlanInsights,
} from '../../util/planInsights'
import {type RequestBlocker} from '../../util/requestBlocker'
import {AgentActionsTooltip} from '../AgentActionsTooltip'
import {AiCreditsStatus} from '../AiCreditsStatus'
import {AnimatedSparklesIcon} from '../request/AnimatedSparklesIcon'
import {ImproveQuery, type ImproveQueryProps} from './ImproveQuery'
import * as motion from './responseTabs.module.css'
import {RichText} from './RichText'

const VERDICTS = {
  'performant': {
    tone: 'positive',
    icon: CheckmarkCircleIcon,
    title: 'vision.explain.verdict.performant',
  },
  'cannot-improve': {
    tone: 'neutral',
    icon: InfoOutlineIcon,
    title: 'vision.explain.verdict.cannot-improve',
  },
  'improvable': {
    tone: 'caution',
    icon: BoltIcon,
    title: 'vision.explain.verdict.improvable',
  },
} as const satisfies Record<
  QueryVerdict,
  {tone: VisionCardTone; icon: ComponentType; title: `vision.explain.verdict.${QueryVerdict}`}
>

const BLOCKER_MESSAGES = {
  query: 'vision.explain.empty',
  params: 'vision.explain.invalid-params',
  options: 'vision.explain.invalid-options',
} as const satisfies Record<RequestBlocker, string>

function Paragraphs({text, muted}: {text: string; muted?: boolean}) {
  return text
    .split(/\n+/)
    .filter((paragraph) => paragraph.trim())
    .map((paragraph, index) => (
      <VisionText key={index} muted={muted} size={1} as="div">
        <RichText text={paragraph.trim()} />
      </VisionText>
    ))
}

interface ExplanationProps {
  explanation: QueryExplanation
  /** Makes the suggestions to the query; undefined while editing queries with AI is off */
  improve: Omit<ImproveQueryProps, 'summary' | 'suggestions'> | undefined
}

/**
 * The explanation, for someone new to Sanity: what the query does in plain words, whether it
 * runs well, what would make it faster, and only then how the plan runs it
 */
function Explanation({explanation, improve}: ExplanationProps) {
  const {t} = useTranslation(visionLocaleNamespace)
  const [detailsOpen, setDetailsOpen] = useState(false)
  const detailsId = useId()
  const {summary, verdict, verdictReason, suggestions, details} = explanation
  const verdictCopy = VERDICTS[verdict]
  const VerdictIcon = verdictCopy.icon

  return (
    <VisionCard
      border
      className={motion.reveal}
      data-testid="vision-explanation"
      padding={3}
      radius={2}
      tone="transparent"
    >
      <VStack gap={5}>
        <VStack data-testid="vision-explanation-summary" gap={3}>
          <Paragraphs text={summary} />
        </VStack>
        <VisionCard
          data-testid="vision-explain-verdict"
          data-verdict={verdict}
          padding={3}
          radius={2}
          tone={verdictCopy.tone}
        >
          <HStack gap={3}>
            <VisionText size={1} as="div">
              <VerdictIcon />
            </VisionText>
            <VStack gap={2} xstyle={layoutStyles.grow}>
              <VisionText size={1} weight="semibold" as="div">
                {t(verdictCopy.title)}
              </VisionText>
              {verdictReason && (
                <VisionText size={1} as="div">
                  <RichText text={verdictReason} />
                </VisionText>
              )}
            </VStack>
          </HStack>
        </VisionCard>
        {suggestions.length > 0 && (
          <VStack data-testid="vision-explain-suggestions" gap={3}>
            <VisionText size={1} weight="semibold" as="div">
              {t('vision.explain.suggestions.title')}
            </VisionText>
            <VStack as="ol" gap={3} style={{margin: 0, padding: 0, listStyle: 'none'}}>
              {suggestions.map((suggestion, index) => (
                <HStack as="li" data-testid="vision-explain-suggestion" gap={2} key={index}>
                  <VisionText muted size={1} as="span">
                    {index + 1}.
                  </VisionText>
                  <VisionText size={1} as="div">
                    <RichText text={suggestion} />
                  </VisionText>
                </HStack>
              ))}
            </VStack>
            {improve && <ImproveQuery {...improve} summary={summary} suggestions={suggestions} />}
          </VStack>
        )}
        {details && (
          <VStack gap={3}>
            <HStack>
              <Button
                label={t('vision.explain.details')}
                variant="ghost"
                icon={
                  <span className={motion.chevron}>
                    <Icon icon={ChevronRightIcon} />
                  </span>
                }
                size="sm"
                aria-controls={detailsId}
                aria-expanded={detailsOpen}
                data-testid="vision-explanation-details-toggle"
                onClick={() => setDetailsOpen((open) => !open)}
              />
            </HStack>
            {detailsOpen && (
              <VStack
                className={motion.reveal}
                data-testid="vision-explanation-details"
                gap={3}
                id={detailsId}
              >
                <Paragraphs muted text={details} />
              </VStack>
            )}
          </VStack>
        )}
      </VStack>
    </VisionCard>
  )
}

/** What a plan insight means, as the Explain panel and the WebMCP explain tool say it */
export function describeInsight(insight: PlanInsight, t: TFunction<'vision'>): string {
  switch (insight.kind) {
    case 'filter-in-memory':
      return t('vision.explain.insight.filter-in-memory')
    case 'sort-in-memory':
      return t('vision.explain.insight.sort-in-memory')
    case 'slice-in-memory':
      return t('vision.explain.insight.slice-in-memory')
    case 'index-sort-limit':
      return t('vision.explain.insight.index-sort-limit')
    case 'batched-subquery':
      return t('vision.explain.insight.batched-subquery')
    case 'aggregate':
      return t('vision.explain.insight.aggregate')
    default: {
      const unhandled: never = insight
      return String(unhandled)
    }
  }
}

export interface ExplainTabProps {
  tab: VisionTab
  /** The tab's params, which Improve query starts from; undefined while they do not parse */
  params: Record<string, unknown> | undefined
  /**
   * The tab's client, whose project the AI credits are read through, and which checks the
   * attempts of Improve query
   */
  client: SanityClient
  plan: ExplainStep
  explanation: ExplainStep<QueryExplanation>
  /** Improve query's request, kept above the tab so it outlives the panel's content */
  improveAgent: QueryAgent
  /** Why there is no valid request to explain; `undefined` while there is one */
  blocker: RequestBlocker | undefined
  onShowPlan: () => void
  onExplain: () => void
}

/** The AI credits under the explain button, read when it mounts */
function ExplainCredits({client, limit}: {client: SanityClient; limit: AiCredits | undefined}) {
  const credits = useAiCredits(client)
  return <AiCreditsStatus apiHost={client.config().apiHost} credits={limit ?? credits} />
}

/**
 * How the Content Lake runs the tab's query: its query plan (the query endpoint's `explain`),
 * and on request an explanation of the query and the plan written by Agent Actions, unless the
 * `explainQuery` AI feature is off
 */
export function ExplainTab(props: ExplainTabProps) {
  const {tab, params, client, plan, explanation, improveAgent, blocker, onShowPlan, onExplain} =
    props
  const canExplain = blocker === undefined
  const {t} = useTranslation(visionLocaleNamespace)
  const {explainQuery: aiExplain, editQuery: aiEdit} = useAiFeatures()
  const explaining = explanation.status === 'loading'
  const planText = plan.status === 'done' ? plan.result : undefined
  const verdict = explanation.status === 'done' ? explanation.result.verdict : undefined
  const insights = useMemo(() => (planText ? readPlanInsights(planText) : []), [planText])
  // A verdict must not sit beside a card that calls the same query slow
  const presented = useMemo(() => presentPlanInsights(insights, verdict), [insights, verdict])
  // The credits as the failed request reported them, or as last read
  const limit =
    explanation.status === 'failed'
      ? explanation.limit
      : improveAgent.status.type === 'failed'
        ? improveAgent.status.limit
        : undefined

  return (
    <VStack data-testid="vision-explain" padding={3}>
      <VStack gap={5}>
        <VisionText muted size={1} as="div">
          {aiExplain ? t('vision.explain.description') : t('vision.explain.description-plan')}
        </VisionText>
        <HStack wrap="wrap" gap={2}>
          {aiExplain && (
            <AgentActionsTooltip>
              <Button
                label={t('vision.explain.explain')}
                variant="primary"
                icon={<Icon icon={AnimatedSparklesIcon} />}
                size="sm"
                data-testid="vision-explain-button"
                isDisabled={!canExplain || explaining}
                isLoading={explaining}
                onClick={onExplain}
              />
            </AgentActionsTooltip>
          )}
          <Button
            label={t('vision.explain.plan')}
            variant="secondary"
            size="sm"
            data-testid="vision-explain-plan-button"
            isDisabled={!canExplain || plan.status === 'loading'}
            isLoading={plan.status === 'loading' && !explaining}
            onClick={onShowPlan}
          />
        </HStack>
        {aiExplain && <ExplainCredits client={client} limit={limit} />}
        {blocker && (
          <VisionText data-testid="vision-explain-blocker" muted size={1} as="div">
            {t(BLOCKER_MESSAGES[blocker])}
          </VisionText>
        )}
        {explanation.status === 'done' && (
          <Explanation
            explanation={explanation.result}
            improve={aiEdit ? {tab, params, client, agent: improveAgent} : undefined}
            key={explanation.url}
          />
        )}
        {explanation.status === 'failed' && !limit && (
          <VisionText data-testid="vision-explain-error" size={1} as="div">
            {t('vision.explain.failed', {message: explanation.message})}
          </VisionText>
        )}
        {plan.status === 'failed' && (
          <VisionText data-testid="vision-explain-error" size={1} as="div">
            {t('vision.explain.plan-failed', {message: plan.message})}
          </VisionText>
        )}
        {plan.status === 'done' && presented.insights.length > 0 && (
          <VStack className={motion.reveal} data-testid="vision-plan-insights" gap={2}>
            <VisionLabel muted size={0}>
              {t('vision.explain.insights.title')}
            </VisionLabel>
            {presented.insights.map((insight, index) => (
              <VisionCard
                border
                data-testid="vision-plan-insight"
                key={`${insight.kind}:${index}`}
                padding={3}
                radius={2}
                tone={insight.tone}
              >
                <VStack gap={3}>
                  <VisionText size={1} as="div" tone={insight.tone}>
                    {t(insight.message)}
                  </VisionText>
                  {insight.expression && (
                    <VisionText code preserveWhitespace size={1}>
                      {insight.expression}
                    </VisionText>
                  )}
                </VStack>
              </VisionCard>
            ))}
            {presented.showGuide && (
              <VisionText muted size={1} as="div">
                <a href={HIGH_PERFORMANCE_GROQ_URL} rel="noreferrer" target="_blank">
                  {t('vision.explain.insights.guide')}
                </a>
              </VisionText>
            )}
          </VStack>
        )}
        {plan.status === 'done' && (
          <VStack
            className={cx(motion.reveal, presented.insights.length > 0 && motion.revealSecond)}
            data-testid="vision-query-plan"
            gap={2}
          >
            <VisionLabel muted size={0}>
              {t('vision.explain.plan-title')}
            </VisionLabel>
            <VisionText code preserveWhitespace size={1}>
              {plan.result}
            </VisionText>
          </VStack>
        )}
      </VStack>
    </VStack>
  )
}
