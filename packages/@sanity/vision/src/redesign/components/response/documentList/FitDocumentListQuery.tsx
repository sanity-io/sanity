import {Button} from '@astryxdesign/core/Button'
import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {VStack} from '@astryxdesign/core/VStack'
import {type SanityClient} from '@sanity/client'
import {useCallback} from 'react'
import {type Schema, useSchema} from 'sanity'
import {useTranslation} from 'sanity/i18n'

import {useVisionTelemetry} from '../../../../__telemetry__/useVisionTelemetry'
import {visionLocaleNamespace} from '../../../../i18n'
import {VisionCard} from '../../../../ui/VisionCard'
import {VisionText} from '../../../../ui/VisionText'
import {useAiCredits} from '../../../hooks/useAiCredits'
import {type QueryAgent} from '../../../hooks/useQueryAgent'
import {type VisionTab} from '../../../store/types'
import {describeDocumentListFields} from '../../../util/documentListFields'
import {
  describeDocumentListResult,
  getMissingRowFields,
  getRowTypes,
  type ParsedDocumentList,
} from '../../../util/documentListResult'
import {getDocumentTypeNames} from '../../../util/documentTypes'
import {fitQueryToDocumentList, MAX_GENERATE_ATTEMPTS} from '../../../util/generateQuery'
import {getRequestedDocumentTypes, summarizeSchema} from '../../../util/schemaSummary'
import {AgentActionsTooltip} from '../../AgentActionsTooltip'
import {AnimatedSparklesIcon} from '../../request/AnimatedSparklesIcon'

/** As many types as the schema summary details */
const MAX_LISTED_TYPES = 6

export interface FitDocumentListQueryProps {
  tab: VisionTab
  /** The tab's params, which the change starts from */
  params: Record<string, unknown> | undefined
  /** The result the Documents view shows, which the query returned */
  result: unknown
  parsed: ParsedDocumentList
  /** The tab's client: attempts are checked with its dataset, API version and perspective */
  client: SanityClient
  /**
   * The request's state lives above this component, which unmounts with the Documents view while
   * the changed query runs, and a request still running then has to finish and load
   */
  agent: QueryAgent
}

/**
 * The document types whose previews say what a row shows: the types the rows name, then the
 * ones the query mentions (a result without `_type` still has a filter that names them)
 */
function getListedTypes(schema: Schema, query: string, parsed: ParsedDocumentList): string[] {
  const documentTypes = new Set(getDocumentTypeNames(schema))
  const names = new Set([...getRowTypes(parsed), ...getRequestedDocumentTypes(schema, query)])
  return [...names].filter((name) => documentTypes.has(name)).slice(0, MAX_LISTED_TYPES)
}

/**
 * "Update query with AI" in the Documents view: has Agent Actions change the tab's query so that
 * its result lists documents with `_id`, `_type`, `title`, `subtitle` and `media`, as Edit makes
 * a described change. The changed query replaces the tab's query and params, and runs.
 */
export function FitDocumentListQuery({
  tab,
  params,
  result,
  parsed,
  client,
  agent,
}: FitDocumentListQueryProps) {
  const {t} = useTranslation(visionLocaleNamespace)
  const schema = useSchema() as Schema | undefined
  const credits = useAiCredits(client)
  const telemetry = useVisionTelemetry()
  const {status, run, openLastAttempt} = agent

  const fit = useCallback(() => {
    telemetry.agentAction('fit-document-list')
    const types = schema ? getListedTypes(schema, tab.query, parsed) : []
    void run(
      (request) =>
        fitQueryToDocumentList({
          ...request,
          query: tab.query,
          params: params ?? {},
          result: describeDocumentListResult(result, parsed),
          listFields: schema ? describeDocumentListFields(schema, types) : undefined,
          schema: schema ? summarizeSchema(schema, `${tab.query}\n${types.join(' ')}`) : '',
        }),
      {comment: false, keepParams: params === undefined, ai: {action: 'fit-document-list'}},
    )
  }, [params, parsed, result, run, schema, tab.query, telemetry])

  const running = status.type === 'running'
  const shownCredits =
    status.type === 'failed' ? status.limit : status.type === 'idle' ? credits : undefined
  const atLimit = shownCredits?.granted === false

  return (
    <VStack data-testid="vision-fit-document-list" gap={3}>
      <HStack align="center" gap={3}>
        <AgentActionsTooltip>
          <Button
            label={t('vision.result.documents.fit')}
            variant="primary"
            icon={<Icon icon={AnimatedSparklesIcon} />}
            size="sm"
            data-testid="vision-fit-document-list-button"
            isDisabled={running || atLimit}
            isLoading={running}
            onClick={fit}
          />
        </AgentActionsTooltip>
        {running ? (
          <VisionText data-testid="vision-fit-document-list-progress" muted size={1} as="div">
            {status.attempt > 1
              ? t('vision.generate.progress-retry', {
                  attempt: status.attempt,
                  max: MAX_GENERATE_ATTEMPTS,
                })
              : t('vision.result.documents.fit.progress')}
          </VisionText>
        ) : (
          status.type === 'idle' &&
          !atLimit && (
            <VisionText muted size={1} as="div">
              {parsed.ok
                ? t('vision.result.documents.fit.description', {
                    fields: getMissingRowFields(parsed.documents).join(', '),
                  })
                : t('vision.result.documents.fit.description-invalid')}
            </VisionText>
          )
        )}
      </HStack>
      {status.type === 'failed' && !atLimit && (
        <VisionCard
          data-testid="vision-fit-document-list-error"
          padding={3}
          radius={2}
          tone="critical"
        >
          <VStack gap={3}>
            <VisionText size={1} weight="medium" as="div" tone="critical">
              {t('vision.result.documents.fit.failed')}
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
                  data-testid="vision-fit-document-list-open-anyway"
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
