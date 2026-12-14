import {Button} from '@astryxdesign/core/Button'
import {HStack} from '@astryxdesign/core/HStack'
import {VStack} from '@astryxdesign/core/VStack'
import {useCallback, useEffect, useRef, useState} from 'react'
import {type Schema, useSchema} from 'sanity'
import {useTranslation} from 'sanity/i18n'

import {useVisionTelemetry} from '../../../__telemetry__/useVisionTelemetry'
import {visionLocaleNamespace} from '../../../i18n'
import {VisionCard} from '../../../ui/VisionCard'
import {VisionText} from '../../../ui/VisionText'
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
import * as styles from '../redesign.module.css'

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
    <VisionCard
      className={overlays.promptBar}
      border
      data-testid="vision-mutate-generate-bar"
      padding={2}
      radius={2}
    >
      <VStack gap={2}>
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
          <VisionText className={overlays.promptStatus} muted size={0} as="div">
            {t('vision.mutate.generate.description')}
          </VisionText>
        )}
        {status.type === 'generating' && (
          <VisionText
            className={overlays.promptStatus}
            data-testid="vision-mutate-generate-progress"
            muted
            size={1}
            as="div"
          >
            {status.attempt > 1
              ? t('vision.mutate.generate.progress-retry', {
                  attempt: status.attempt,
                  max: MAX_GENERATE_ATTEMPTS,
                })
              : t('vision.mutate.generate.progress')}
          </VisionText>
        )}
        {status.type === 'failed' && !atLimit && (
          <VisionCard
            className={overlays.promptStatus}
            data-testid="vision-mutate-generate-error"
            padding={3}
            radius={2}
            tone="critical"
          >
            <VStack gap={3}>
              <VisionText size={1} weight="medium" as="div" tone="critical">
                {t('vision.mutate.generate.failed')}
              </VisionText>
              <VisionText size={1} as="div" tone="critical">
                {status.message}
              </VisionText>
              {lastAttempt && (
                <HStack>
                  <Button
                    label={t('vision.generate.open-anyway')}
                    variant="secondary"
                    size="sm"
                    data-testid="vision-mutate-generate-open-anyway"
                    onClick={() => onOpenAttempt(toText(lastAttempt))}
                  />
                </HStack>
              )}
            </VStack>
          </VisionCard>
        )}
        <AiCreditsStatus apiHost={client.config().apiHost} credits={shownCredits} size={0} />
      </VStack>
    </VisionCard>
  )
}
