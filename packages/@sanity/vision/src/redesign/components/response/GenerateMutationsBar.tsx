import {useCallback, useEffect, useRef, useState} from 'react'
import {type Schema, useSchema} from 'sanity'
import {
  Button,
  Card,
  Flex,
  Stack,
  Text,
} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'
import {useTranslation} from 'sanity/i18n'

import {useVisionTelemetry} from '../../../__telemetry__/useVisionTelemetry'
import {visionLocaleNamespace} from '../../../i18n'
import {useAiFeatures} from '../../aiFeatures'
import {reportAiCreditsGranted, reportAiCreditsLimit, useAiCredits} from '../../hooks/useAiCredits'
import {type AiCredits, type AiCreditsClient, readAiCreditsLimit} from '../../util/aiCredits'
import {
  type GenerateMutationsClient,
  generateMutations,
  GenerateMutationsError,
} from '../../util/generateMutations'
import {MAX_GENERATE_ATTEMPTS} from '../../util/generateQuery'
import {
  documentsInResult,
  type MutationBody,
  type MutationOptions,
  type MutationPreview,
  mutationRunKey,
} from '../../util/mutations'
import {summarizeSchema} from '../../util/schemaSummary'
import {AiCreditsStatus} from '../AiCreditsStatus'
import {useAiCreditsUpsell} from '../AiCreditsUpsellContext'
import * as overlays from '../overlays.module.css'
import {PromptRow} from '../PromptRow'

type GenerateStatus =
  | {type: 'idle'}
  | {type: 'generating'; attempt: number}
  | {
      type: 'failed'
      message: string
      lastAttempt: MutationBody[] | undefined
      /** The credits the request was turned down for, when that is what failed */
      limit: AiCredits | undefined
    }

export interface GenerateMutationsBarProps {
  /** The client of the dataset the mutations go to; it dry-runs each attempt */
  client: GenerateMutationsClient & AiCreditsClient
  dataset: string
  /** The result shown, whose documents the description can call "these documents" */
  result: unknown
  /** What the dry runs send along, as Apply would */
  mutationOptions: MutationOptions
  /** The mutations and the dry run that checked them, keyed by what it ran */
  onGenerated: (text: string, preview: {key: string; result: MutationPreview}) => void
  /** Puts mutations the dry run turned down in the editor, to fix by hand */
  onOpenAttempt: (text: string) => void
  onClose: () => void
}

function toText(mutations: MutationBody[]): string {
  return JSON.stringify(mutations, null, 2)
}

/**
 * Writes mutations from a description with Agent Actions, above the mutations editor. The
 * documents of the shown result are the ones the description can refer to, and every attempt is
 * dry-run, which writes nothing, so what it would change shows straight away.
 */
export function GenerateMutationsBar(props: GenerateMutationsBarProps) {
  const {client, dataset, result, mutationOptions, onGenerated, onOpenAttempt, onClose} = props
  const {t} = useTranslation(visionLocaleNamespace)
  const schema = useSchema() as Schema | undefined
  const [request, setRequest] = useState('')
  const [status, setStatus] = useState<GenerateStatus>({type: 'idle'})
  const controllerRef = useRef<AbortController | null>(null)
  const credits = useAiCredits(client)
  const upsell = useAiCreditsUpsell()
  const {generateMutations: enabled} = useAiFeatures()

  useEffect(() => () => controllerRef.current?.abort(), [])

  const telemetry = useVisionTelemetry()
  const generate = useCallback(async () => {
    const description = request.trim()
    if (!description || !enabled) return
    telemetry.agentAction('generate-mutations')
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller
    setStatus({type: 'generating', attempt: 1})
    // The types of the result's documents, besides the ones the description names
    const types = new Set(documentsInResult(result).flatMap((document) => document.type ?? []))
    try {
      const generated = await generateMutations({
        request: description,
        result,
        schema: schema ? summarizeSchema(schema, [description, ...types].join(' ')) : '',
        client,
        mutationOptions,
        signal: controller.signal,
        onAttempt: (attempt) => setStatus({type: 'generating', attempt}),
      })
      if (controller.signal.aborted) return
      reportAiCreditsGranted(client)
      onGenerated(toText(generated.mutations), {
        key: mutationRunKey(dataset, generated.mutations, mutationOptions),
        result: generated.preview,
      })
    } catch (error) {
      if (controller.signal.aborted) return
      const limit = readAiCreditsLimit(error)
      if (limit) {
        reportAiCreditsLimit(client, limit)
        upsell?.requestTurnedDown(limit)
      }
      setStatus({
        type: 'failed',
        message: error instanceof Error ? error.message : String(error),
        lastAttempt: error instanceof GenerateMutationsError ? error.lastAttempt : undefined,
        limit,
      })
    }
  }, [
    client,
    dataset,
    enabled,
    mutationOptions,
    onGenerated,
    request,
    result,
    schema,
    telemetry,
    upsell,
  ])

  const generating = status.type === 'generating'
  const lastAttempt = status.type === 'failed' ? status.lastAttempt : undefined
  // The credits as the failed request reported them, or as last read while nothing is going on
  const shownCredits =
    status.type === 'failed' ? status.limit : status.type === 'idle' ? credits : undefined
  const atLimit = shownCredits?.granted === false

  return (
    <Card
      className={overlays.promptBar}
      border
      data-testid="vision-mutate-generate-bar"
      padding={2}
      radius={2}
    >
      <Stack gap={2}>
        <PromptRow
          label={t('vision.mutate.generate.label')}
          onChange={setRequest}
          onClose={onClose}
          onSubmit={() => void generate()}
          pending={generating}
          placeholder={t('vision.mutate.generate.placeholder')}
          testIdPrefix="vision-mutate-generate"
          value={request}
        />
        {status.type === 'idle' && !atLimit && (
          <Text className={overlays.promptStatus} muted size={0} as="div" trim={true}>
            {t('vision.mutate.generate.description')}
          </Text>
        )}
        {status.type === 'generating' && (
          <Text
            className={overlays.promptStatus}
            data-testid="vision-mutate-generate-progress"
            muted
            size={1}
            as="div"
            trim={true}
          >
            {status.attempt > 1
              ? t('vision.mutate.generate.progress-retry', {
                  attempt: status.attempt,
                  max: MAX_GENERATE_ATTEMPTS,
                })
              : t('vision.mutate.generate.progress')}
          </Text>
        )}
        {status.type === 'failed' && !atLimit && (
          <Card
            className={overlays.promptStatus}
            data-testid="vision-mutate-generate-error"
            padding={3}
            radius={2}
            tone="critical"
          >
            <Stack gap={3}>
              <Text size={1} weight="medium" as="div" trim={true} tone="critical">
                {t('vision.mutate.generate.failed')}
              </Text>
              <Text size={1} as="div" trim={true} tone="critical">
                {status.message}
              </Text>
              {lastAttempt && (
                <Flex>
                  <Button
                    padding={2}
                    data-testid="vision-mutate-generate-open-anyway"
                    // oxlint-disable-next-line @sanity/i18n/no-attribute-string-literals -- button level, not user-facing copy
                    level="secondary"
                    onClick={() => onOpenAttempt(toText(lastAttempt))}
                    text={t('vision.generate.open-anyway')}
                  />
                </Flex>
              )}
            </Stack>
          </Card>
        )}
        <AiCreditsStatus apiHost={client.config().apiHost} credits={shownCredits} size={0} />
      </Stack>
    </Card>
  )
}
