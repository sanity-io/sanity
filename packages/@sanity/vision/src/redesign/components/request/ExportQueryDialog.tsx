import {Button} from '@astryxdesign/core/Button'
import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Tab, TabList} from '@astryxdesign/core/TabList'
import {VStack} from '@astryxdesign/core/VStack'
import {CheckmarkIcon} from '@sanity/icons/Checkmark'
import {CopyIcon} from '@sanity/icons/Copy'
import {useEffect, useMemo, useState} from 'react'
import {useTranslation} from 'sanity/i18n'

import {useVisionTelemetry} from '../../../__telemetry__/useVisionTelemetry'
import {createHighlightSpecs} from '../../../codemirror/useCodemirrorTheme'
import {visionLocaleNamespace} from '../../../i18n'
import {layoutStyles} from '../../../ui/layout'
import {VisionCard} from '../../../ui/VisionCard'
import {VisionText} from '../../../ui/VisionText'
import {encodedQuerySize, QUERY_URL_SIZE_LIMIT} from '../../../util/queryRequestMethod'
import {useCopyToClipboard} from '../../hooks/useCopyToClipboard'
import {type ResolvedRequest} from '../../hooks/useResolvedRequest'
import {type QueryRequest} from '../../store/types'
import {useVisionSelector} from '../../store/VisionActorContext'
import {selectProjectId} from '../../store/visionMachine'
import {cx} from '../../util/cx'
import {
  buildExportSnippets,
  effectivePerspectiveLabel,
  type ExportSnippetFile,
  type ExportSnippetId,
  exportSnippetText,
} from '../../util/exportSnippets'
import {highlightSnippet} from '../../util/highlightSnippet'
import {CopyButton} from '../CopyButton'
import * as overlays from '../overlays.module.css'
import * as styles from '../redesign.module.css'
import {VisionDialog} from '../VisionDialog'

const COPIED_FEEDBACK_MS = 1500

export interface ExportQueryDialogProps {
  request: QueryRequest
  resolved: ResolvedRequest
  onClose: () => void
}

/**
 * The code of a snippet file, colored like the editors, with the GROQ of its query highlighted as
 * GROQ rather than as one string. Display only: copying takes `file.code`.
 */
function HighlightedCode(props: {file: ExportSnippetFile}) {
  const {file} = props
  const specs = useMemo(() => createHighlightSpecs(), [])
  const spans = useMemo(() => highlightSnippet(file, specs), [file, specs])
  return (
    <pre className={styles.exportCodeBlock} data-language={file.language} style={CODE_FONT}>
      <code>
        {spans.map((span, index) => {
          const spec = span.style === undefined ? undefined : specs[span.style]
          return spec ? (
            <span
              // The spans of a file never reorder, they only change all at once
              // oxlint-disable-next-line react/no-array-index-key
              key={index}
              style={{
                color: spec.color as string | undefined,
                fontWeight: spec.fontWeight as string | number | undefined,
                fontStyle: spec.fontStyle as string | undefined,
              }}
            >
              {span.text}
            </span>
          ) : (
            span.text
          )
        })}
      </code>
    </pre>
  )
}

const CODE_FONT = {
  fontFamily: 'var(--sanity-font-family-mono)',
  fontSize: 'var(--sanity-font-code-1-font-size)',
  lineHeight: 'var(--sanity-font-code-1-line-height)',
}

function SnippetFile(props: {
  file: ExportSnippetFile
  index: number
  onCopy: (code: string) => Promise<boolean>
}) {
  const {file, index, onCopy} = props
  const {t} = useTranslation(visionLocaleNamespace)
  return (
    <VisionCard
      border
      data-testid="vision-export-file"
      overflow="hidden"
      radius={2}
      tone="transparent"
    >
      {file.path && (
        <HStack
          align="center"
          className={styles.exportFileHeader}
          gap={2}
          justify="between"
          paddingInlineStart={3}
          paddingInlineEnd={1}
          paddingBlock={1}
        >
          <VStack style={{minWidth: 0}} xstyle={layoutStyles.growOnly}>
            <VisionText muted size={1} truncate>
              <code data-testid="vision-export-file-path">{file.path}</code>
            </VisionText>
          </VStack>
          <CopyButton
            label={t('vision.export-query.copy-file')}
            onCopy={() => onCopy(file.code)}
            testId={`vision-export-file-copy-${index}`}
          />
        </HStack>
      )}
      <VStack className={cx(styles.codeBlock, styles.exportCode)} padding={3}>
        <HighlightedCode file={file} />
      </VStack>
    </VisionCard>
  )
}

export function ExportQueryDialog({request, resolved, onClose}: ExportQueryDialogProps) {
  const {t} = useTranslation(visionLocaleNamespace)
  const copyToClipboard = useCopyToClipboard()
  const telemetry = useVisionTelemetry()
  const projectId = useVisionSelector(selectProjectId)
  const {order, hidden} = useVisionSelector((snapshot) => snapshot.context.exportSnippets)
  const [activeId, setActiveId] = useState<ExportSnippetId | null>(null)
  // The snippet the copy button last copied, which it confirms with a checkmark for a moment. A
  // new object per copy restarts the moment when the same snippet is copied again.
  const [lastCopy, setLastCopy] = useState<{id: ExportSnippetId} | null>(null)

  useEffect(() => {
    if (lastCopy === null) return undefined
    const timeout = setTimeout(() => setLastCopy(null), COPIED_FEEDBACK_MS)
    return () => clearTimeout(timeout)
  }, [lastCopy])

  const input = useMemo(
    () => ({
      query: request.query,
      params: request.params,
      url: request.url,
      projectId,
      dataset: resolved.dataset,
      apiVersion: resolved.apiVersion,
      perspective: resolved.perspective,
      variant: resolved.variant,
      resultSourceMap: request.resultSourceMap,
      // What the user asked for: a perspective that keeps the request off the CDN in Vision does
      // the same in the snippets' clients, which should still say what the user chose
      useCdn: resolved.useCdn || resolved.isCdnBlockedByPerspective,
    }),
    [projectId, request, resolved],
  )
  const snippets = useMemo(
    () =>
      buildExportSnippets(
        input,
        order.filter((id) => !hidden.includes(id)),
      ),
    [hidden, input, order],
  )
  const active = snippets.find((snippet) => snippet.id === activeId) || snippets[0]
  const copied = lastCopy?.id === active.id

  const copyFile = async (code: string) => {
    const copiedFile = await copyToClipboard(code, t('vision.export-query.copied'))
    if (copiedFile) telemetry.snippetCopied(active.id)
    return copiedFile
  }

  const copyAll = async () => {
    const snippetId = active.id
    if (await copyToClipboard(exportSnippetText(active), t('vision.export-query.copied'))) {
      telemetry.snippetCopied(snippetId)
      setLastCopy({id: snippetId})
    }
  }

  return (
    <VisionDialog
      data-testid="vision-export-query-dialog"
      header={t('vision.export-query.title')}
      id="vision-export-query-dialog"
      onClickOutside={onClose}
      onClose={onClose}
      width={2}
    >
      <VStack padding={5}>
        <VStack gap={5}>
          <VisionText muted size={1} as="div">
            {t('vision.export-query.description')}
          </VisionText>
          <VStack className={styles.exportTabs}>
            <TabList
              role="tablist"
              onChange={(id) => setActiveId(id as ExportSnippetId)}
              size="sm"
              value={active.id}
            >
              {snippets.map((snippet) => (
                <Tab
                  id={`vision-export-${snippet.id}-tab`}
                  key={snippet.id}
                  label={snippet.title}
                  panelId={`vision-export-${snippet.id}-panel`}
                  value={snippet.id}
                />
              ))}
            </TabList>
          </VStack>
          <div aria-label={active.title} id={`vision-export-${active.id}-panel`} role="tabpanel">
            <VStack className={overlays.snippet} gap={3} key={active.id}>
              {active.files.map((file, index) => (
                <SnippetFile file={file} index={index} key={file.path ?? index} onCopy={copyFile} />
              ))}
            </VStack>
          </div>
          <HStack align="center" gap={3} justify="between">
            <VStack gap={3}>
              {active.usesToken && (
                <VisionText data-testid="vision-export-token-note" muted size={1} as="div">
                  {t('vision.export-query.token-env-note', {
                    perspective: effectivePerspectiveLabel(input),
                  })}
                </VisionText>
              )}
              {active.method === 'POST' && (
                <VisionText data-testid="vision-export-post-note" muted size={1} as="div">
                  {t('vision.export-query.post-body-note', {
                    size: encodedQuerySize(request.query, request.params),
                    limit: QUERY_URL_SIZE_LIMIT,
                  })}
                </VisionText>
              )}
            </VStack>
            <VStack xstyle={layoutStyles.noShrink}>
              <Button
                label={
                  active.files.length > 1
                    ? t('vision.export-query.copy-all')
                    : t('vision.export-query.copy')
                }
                variant="secondary"
                icon={<Icon icon={copied ? CheckmarkIcon : CopyIcon} />}
                size="sm"
                className={overlays.copyButton}
                data-copied={copied ? 'true' : undefined}
                data-testid="vision-export-query-copy"
                onClick={() => void copyAll()}
              />
            </VStack>
          </HStack>
        </VStack>
      </VStack>
    </VisionDialog>
  )
}
