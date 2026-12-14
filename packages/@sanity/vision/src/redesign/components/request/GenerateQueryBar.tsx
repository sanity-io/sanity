import {Button} from '@astryxdesign/core/Button'
import {HStack} from '@astryxdesign/core/HStack'
import {VStack} from '@astryxdesign/core/VStack'
import {type SanityClient} from '@sanity/client'
import {useCallback, useEffect, useState} from 'react'
import {type Schema, useSchema} from 'sanity'
import {useTranslation} from 'sanity/i18n'

import {useVisionTelemetry} from '../../../__telemetry__/useVisionTelemetry'
import {visionLocaleNamespace} from '../../../i18n'
import {VisionCard} from '../../../ui/VisionCard'
import {VisionText} from '../../../ui/VisionText'
import {useAiFeatures} from '../../aiFeatures'
import {useAiCredits} from '../../hooks/useAiCredits'
import {useQueryAgent} from '../../hooks/useQueryAgent'
import {type VisionTab} from '../../store/types'
import {describeDocumentListFields} from '../../util/documentListFields'
import {hasDatasetEmbeddings} from '../../util/embeddings'
import {editQuery, generateQuery, MAX_GENERATE_ATTEMPTS} from '../../util/generateQuery'
import {getRequestedDocumentTypes, summarizeSchema} from '../../util/schemaSummary'
import {AiCreditsStatus} from '../AiCreditsStatus'
import * as overlays from '../overlays.module.css'
import {PromptRow} from '../PromptRow'

/** What the bar asks for: a new query, or a change to the one in the editor */
export type QueryBarMode = 'generate' | 'edit'

const MODE_TEXT = {
  generate: {
    label: 'vision.generate.label',
    placeholder: 'vision.generate.placeholder',
    description: 'vision.generate.description',
    progress: 'vision.generate.progress',
    failed: 'vision.generate.failed',
    submit: 'vision.generate.submit',
  },
  edit: {
    label: 'vision.edit.label',
    placeholder: 'vision.edit.placeholder',
    description: 'vision.edit.description',
    progress: 'vision.edit.progress',
    failed: 'vision.edit.failed',
    submit: 'vision.edit.submit',
  },
} as const satisfies Record<QueryBarMode, Record<string, string>>

export interface GenerateQueryBarProps {
  mode: QueryBarMode
  tab: VisionTab
  /** The tab's params, which an edit starts from */
  params: Record<string, unknown> | undefined
  /** The tab's client: attempts are checked with its dataset, API version and perspective */
  client: SanityClient
  /** Formats the generated query for the query editor, as Prettify does */
  formatForEditor: (query: string) => Promise<string>
  onClose: () => void
}

/**
 * Writes a query from a description with Agent Actions, or changes the tab's query as described,
 * under the query's last line. The result replaces the tab's query and params, and runs.
 */
export function GenerateQueryBar(props: GenerateQueryBarProps) {
  const {mode, tab, params, client, formatForEditor, onClose} = props
  const {t} = useTranslation(visionLocaleNamespace)
  const schema = useSchema() as Schema | undefined
  const [request, setRequest] = useState('')
  const credits = useAiCredits(client)
  const features = useAiFeatures()
  const enabled = mode === 'edit' ? features.editQuery : features.generateQuery
  const copy = MODE_TEXT[mode]
  const {status, run, openLastAttempt} = useQueryAgent({
    tab,
    client,
    formatForEditor,
    onOpened: onClose,
  })

  // What the prompt teaches depends on whether the dataset has embeddings; reading that while the
  // request is typed keeps it off the time a generation takes
  useEffect(() => {
    if (enabled) void hasDatasetEmbeddings(client)
  }, [client, enabled])

  const telemetry = useVisionTelemetry()
  // A generated query opens with a comment naming the description; an edited one keeps whatever
  // comments the model left in it
  const generate = useCallback(() => {
    const description = request.trim()
    if (!description || !enabled) return
    telemetry.agentAction(mode === 'edit' ? 'edit-query' : 'generate-query')
    void run(
      (agent) =>
        mode === 'edit'
          ? editQuery({
              ...agent,
              request: description,
              query: tab.query,
              params: params ?? {},
              schema: schema ? summarizeSchema(schema, `${description}\n${tab.query}`) : '',
            })
          : generateQuery({
              ...agent,
              request: description,
              schema: schema ? summarizeSchema(schema, description) : '',
              listFields: schema
                ? describeDocumentListFields(schema, getRequestedDocumentTypes(schema, description))
                : undefined,
            }),
      {
        prompt: description,
        comment: mode === 'generate',
        ai: {action: mode, prompt: description},
        keepParams: mode === 'edit' && params === undefined,
      },
    )
  }, [enabled, mode, params, request, run, schema, tab.query, telemetry])

  const generating = status.type === 'running'
  const lastAttempt = status.type === 'failed' ? status.lastAttempt : undefined
  // The credits as the failed request reported them, or as last read while nothing is going on
  const shownCredits =
    status.type === 'failed' ? status.limit : status.type === 'idle' ? credits : undefined
  const atLimit = shownCredits?.granted === false

  return (
    <VisionCard
      border
      className={overlays.promptBar}
      data-testid={`vision-${mode}-bar`}
      padding={2}
      radius={2}
    >
      <VStack gap={2}>
        <PromptRow
          label={t(copy.label)}
          onChange={setRequest}
          onClose={onClose}
          onSubmit={generate}
          pending={generating}
          placeholder={t(copy.placeholder)}
          submitText={t(copy.submit)}
          testIdPrefix={`vision-${mode}`}
          value={request}
        />
        {status.type === 'idle' && !atLimit && (
          <VisionText className={overlays.promptStatus} muted size={0} as="div">
            {t(copy.description)}
          </VisionText>
        )}
        {status.type === 'running' && (
          <VisionText
            className={overlays.promptStatus}
            data-testid={`vision-${mode}-progress`}
            muted
            size={1}
            as="div"
          >
            {status.attempt > 1
              ? t('vision.generate.progress-retry', {
                  attempt: status.attempt,
                  max: MAX_GENERATE_ATTEMPTS,
                })
              : t(copy.progress)}
          </VisionText>
        )}
        {status.type === 'failed' && !atLimit && (
          <VisionCard
            className={overlays.promptStatus}
            data-testid={`vision-${mode}-error`}
            padding={3}
            radius={2}
            tone="critical"
          >
            <VStack gap={3}>
              <VisionText size={1} weight="medium" as="div" tone="critical">
                {t(copy.failed)}
              </VisionText>
              <VisionText size={1} as="div" tone="critical">
                {status.message}
              </VisionText>
              {lastAttempt && (
                <>
                  <VisionText code preserveWhitespace size={1}>
                    {lastAttempt.query}
                  </VisionText>
                  <HStack>
                    <Button
                      label={t('vision.generate.open-anyway')}
                      variant="secondary"
                      size="sm"
                      data-testid={`vision-${mode}-open-anyway`}
                      onClick={openLastAttempt}
                    />
                  </HStack>
                </>
              )}
            </VStack>
          </VisionCard>
        )}
        <AiCreditsStatus apiHost={client.config().apiHost} credits={shownCredits} size={0} />
      </VStack>
    </VisionCard>
  )
}
