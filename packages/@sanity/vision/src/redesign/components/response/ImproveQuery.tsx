import {Button} from '@astryxdesign/core/Button'
import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {VStack} from '@astryxdesign/core/VStack'
import {type SanityClient} from '@sanity/client'
import {useCallback} from 'react'
import {type Schema, useSchema} from 'sanity'
import {useTranslation} from 'sanity/i18n'

import {useVisionTelemetry} from '../../../__telemetry__/useVisionTelemetry'
import {visionLocaleNamespace} from '../../../i18n'
import {VisionCard} from '../../../ui/VisionCard'
import {VisionText} from '../../../ui/VisionText'
import {useAiCredits} from '../../hooks/useAiCredits'
import {type QueryAgent} from '../../hooks/useQueryAgent'
import {type VisionTab} from '../../store/types'
import {improveQuery, MAX_GENERATE_ATTEMPTS} from '../../util/generateQuery'
import {summarizeSchema} from '../../util/schemaSummary'
import {AgentActionsTooltip} from '../AgentActionsTooltip'
import {AnimatedSparklesIcon} from '../request/AnimatedSparklesIcon'

export interface ImproveQueryProps {
  tab: VisionTab
  /** The tab's params, which the improvement starts from */
  params: Record<string, unknown> | undefined
  /** The explanation's summary, which History shows with the suggestions */
  summary: string
  /** The explanation's suggestions, the changes the improvement makes */
  suggestions: string[]
  /** The tab's client: attempts are checked with its dataset, API version and perspective */
  client: SanityClient
  /**
   * The request's state lives above this component: the Explain tab's content unmounts when
   * another tab opens or the panel collapses, and a request still running then has to finish and
   * load.
   */
  agent: QueryAgent
}

/**
 * "Improve query" under the explanation's suggestions: has Agent Actions make them to the tab's
 * query, as Edit makes a described change. The improved query replaces the tab's query and
 * params, and runs.
 */
export function ImproveQuery({
  tab,
  params,
  summary,
  suggestions,
  client,
  agent,
}: ImproveQueryProps) {
  const {t} = useTranslation(visionLocaleNamespace)
  const schema = useSchema() as Schema | undefined
  const credits = useAiCredits(client)
  const telemetry = useVisionTelemetry()
  const {status, run, openLastAttempt} = agent

  const improve = useCallback(() => {
    telemetry.agentAction('improve-query')
    void run(
      (request) =>
        improveQuery({
          ...request,
          query: tab.query,
          params: params ?? {},
          suggestions,
          schema: schema ? summarizeSchema(schema, `${suggestions.join('\n')}\n${tab.query}`) : '',
        }),
      {
        comment: false,
        keepParams: params === undefined,
        ai: {action: 'improve', summary, suggestions},
      },
    )
  }, [params, run, schema, summary, suggestions, tab.query, telemetry])

  const running = status.type === 'running'
  const shownCredits =
    status.type === 'failed' ? status.limit : status.type === 'idle' ? credits : undefined
  const atLimit = shownCredits?.granted === false

  return (
    <VStack data-testid="vision-improve-query-panel" gap={3}>
      <HStack align="center" wrap="wrap" gap={2}>
        <AgentActionsTooltip>
          <Button
            label={t('vision.explain.improve')}
            variant="primary"
            icon={<Icon icon={AnimatedSparklesIcon} />}
            size="sm"
            data-testid="vision-improve-query"
            isDisabled={running || atLimit}
            isLoading={running}
            onClick={improve}
          />
        </AgentActionsTooltip>
        {running && (
          <VisionText data-testid="vision-improve-query-progress" muted size={1} as="div">
            {status.attempt > 1
              ? t('vision.generate.progress-retry', {
                  attempt: status.attempt,
                  max: MAX_GENERATE_ATTEMPTS,
                })
              : t('vision.explain.improve.progress')}
          </VisionText>
        )}
      </HStack>
      {status.type === 'idle' && !atLimit && (
        <VisionText muted size={0} as="div">
          {t('vision.explain.improve.description')}
        </VisionText>
      )}
      {status.type === 'failed' && !atLimit && (
        <VisionCard data-testid="vision-improve-query-error" padding={3} radius={2} tone="critical">
          <VStack gap={3}>
            <VisionText size={1} weight="medium" as="div" tone="critical">
              {t('vision.explain.improve.failed')}
            </VisionText>
            <VisionText size={1} as="div" tone="critical">
              {status.message}
            </VisionText>
            {status.lastAttempt && (
              <HStack>
                <Button
                  label={t('vision.generate.open-anyway')}
                  variant="secondary"
                  size="sm"
                  data-testid="vision-improve-query-open-anyway"
                  onClick={openLastAttempt}
                />
              </HStack>
            )}
          </VStack>
        </VisionCard>
      )}
    </VStack>
  )
}
